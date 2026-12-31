(() => {
  "use strict";

  const DATA_URL = "data/tasks.json";
  const PLATFORMS_URL = "data/plataformas.json";
  const PROMPT_URL = "data/prompt-maestro.json";
  const ESTADO_KEY = "socpublic-registro:estado:v1";
  const CHECKLIST_KEY = "socpublic-registro:checklist:v1";
  const EVIDENCE_DB_NAME = "socpublic-registro:evidencias:v1";
  const EVIDENCE_STORE = "capturas";
  const MAX_EVIDENCE_BYTES = 12 * 1024 * 1024;

  const STATUS = Object.freeze({
    SELECTED: "seleccionada",
    DONE: "hecha",
  });
  const DISCARDED_PREFIX = "descartada";
  const STATUS_LABEL = Object.freeze({
    seleccionada: "Seleccionada",
    hecha: "Hecha",
  });
  const FIELD_KINDS = Object.freeze({
    captura: { label: "Captura", icon: "camera" },
    url: { label: "URL", icon: "link" },
    respuesta: { label: "Respuesta", icon: "message" },
  });
  const SORT_COPY = Object.freeze({
    posicion: "por posición",
    "pago-desc": "de mayor a menor monto",
    "pago-asc": "de menor a mayor monto",
  });
  const FILTER_VALUES = ["todas", "pagada", "en_revision", "descartada"];
  const TYPE_ALL = "todos";
  const PLATFORM_ALL = "todas";
  const PLATFORM_FALLBACK = Object.freeze({
    socpublic: { nombre: "SocPublic", sigla: "SP" },
    aviso: { nombre: "Aviso", sigla: "AV" },
  });

  // Dimensiones de las capturas para reservar su espacio antes de que carguen.
  const IMAGE_SIZES = Object.freeze({
    "3147549": [1483, 1384],
    "3203236": [655, 533],
  });

  const ICONS = {
    check:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 6.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    undo:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 7 5 11l4 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11h8.5a5 5 0 0 1 5 5v1" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    external:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.5 16.5 16.5 7.5M9 7.5h7.5V15" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    expand:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 4.5H4.5V9M15 4.5h4.5V9M9 19.5H4.5V15M15 19.5h4.5V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    list:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.5 7h10M8.5 12h10M8.5 17h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="5" cy="7" r="1.1" fill="currentColor"/><circle cx="5" cy="12" r="1.1" fill="currentColor"/><circle cx="5" cy="17" r="1.1" fill="currentColor"/></svg>',
    report:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5.5" y="4.5" width="13" height="16" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M9 9.5h6M9 13h6M9 16.5h3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    camera:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 8.5h3l1.4-2h6.2l1.4 2h3a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5V10a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12.5" cy="13.5" r="3.2" stroke="currentColor" stroke-width="1.7"/></svg>',
    link:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.5-2.5a4 4 0 0 0-5.7-5.7l-1.2 1.2M13.8 10.2a4 4 0 0 0-5.7 0l-2.5 2.5a4 4 0 0 0 5.7 5.7l1.2-1.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    message:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 6.5h13A1.5 1.5 0 0 1 20 8v7a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3v-3h-1A1.5 1.5 0 0 1 4 15V8a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.2 10.3h7.6M8.2 13.2h4.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    upload:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15.5V5m0 0L8 9m4-4 4 4M5 15.5v2A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5v-2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    image:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2.5" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="10" r="1.4" fill="currentColor"/><path d="m5.5 17 4.4-4.1 3 2.7 2.2-2 3.4 3.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    checkCircle:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="m8.3 12.2 2.5 2.5 4.9-5.3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevron:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 9.5 5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v8A2.5 2.5 0 0 0 6.5 17H8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    plus:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 7.8v4.5l3 1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    slash:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/><path d="m7.5 16.5 9-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    steam:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="15" cy="9.5" r="3.5" stroke="currentColor" stroke-width="1.8"/><circle cx="15" cy="9.5" r="1.1" fill="currentColor"/><circle cx="8" cy="15.5" r="2.6" stroke="currentColor" stroke-width="1.8"/><path d="m10 14 2.4-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    telegram:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 5.5 4.2 11.4c-.7.26-.68 1.25.03 1.48l4.1 1.32 1.65 4.45c.24.65 1.1.77 1.52.22l2.3-3 3.9 2.72c.56.39 1.34.09 1.49-.58L21 6.55c.14-.72-.35-1.3-1-1.05Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="3.5" stroke="currentColor" stroke-width="1.8"/><path d="m10.5 9.5 4.5 2.5-4.5 2.5v-5Z" fill="currentColor"/></svg>',
    kick:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="3.5" stroke="currentColor" stroke-width="1.8"/><path d="M9.2 8.2v7.6M9.5 12l5.2-3.8M11.6 10.6l3.4 5.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    instagram:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="15" rx="4.2" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.4" stroke="currentColor" stroke-width="1.8"/><circle cx="16.3" cy="7.7" r="1" fill="currentColor"/></svg>',
    max:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 6.5h13A1.5 1.5 0 0 1 20 8v7.5a1.5 1.5 0 0 1-1.5 1.5H10l-4 3v-3h-.5A1.5 1.5 0 0 1 4 15.5V8a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 13.5v-3.8l3.5 2.7 3.5-2.7v3.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    globe:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M3.8 12h16.4M12 3.5c2.4 2.5 3.6 5.4 3.6 8.5S14.4 18 12 20.5C9.6 18 8.4 15.1 8.4 12S9.6 6 12 3.5Z" stroke="currentColor" stroke-width="1.6"/></svg>',
    tag:
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 11.2V5.5a1 1 0 0 1 1-1h5.7a1 1 0 0 1 .7.3l7.3 7.3a1.5 1.5 0 0 1 0 2.1l-4.9 4.9a1.5 1.5 0 0 1-2.1 0l-7.4-7.2a1 1 0 0 1-.3-.7Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8.6" cy="8.6" r="1.2" fill="currentColor"/></svg>',
  };

  const dom = {
    grid: document.getElementById("task-grid"),
    loading: document.getElementById("loading-state"),
    loadError: document.getElementById("load-error"),
    retryLoad: document.getElementById("retry-load"),
    empty: document.getElementById("empty-state"),
    emptyTitle: document.getElementById("empty-title"),
    emptyCopy: document.getElementById("empty-copy"),
    emptyAction: document.getElementById("empty-action"),
    results: document.getElementById("results-summary"),
    resetView: document.getElementById("reset-view"),
    filterButtons: Array.from(document.querySelectorAll(".filter-button")),
    platformFilterGroup: document.getElementById("platform-filter-group"),
    platformBar: document.getElementById("platform-bar"),
    platformTotal: document.getElementById("platform-total"),
    platformTotalSub: document.getElementById("platform-total-sub"),
    platformCards: document.getElementById("platform-cards"),
    sortOrder: document.getElementById("sort-order"),
    typeFilter: document.getElementById("type-filter"),
    tandaSummaryBar: document.getElementById("tanda-summary-bar"),
    tandaBarRange: document.getElementById("tanda-bar-range"),
    tandaBarFraction: document.getElementById("tanda-bar-fraction"),
    kpiDone: document.getElementById("kpi-done"),
    kpiPaid: document.getElementById("kpi-paid"),
    kpiReview: document.getElementById("kpi-review"),
    tandaChips: document.getElementById("tanda-chips"),
    tabPaidSum: document.getElementById("tab-paid-sum"),
    runbook: document.getElementById("checklist"),
    checklistIntro: document.getElementById("checklist-intro"),
    runbookList: document.getElementById("runbook-list"),
    runbookConsole: document.querySelector(".runbook-console"),
    nextRun: document.getElementById("next-run"),
    nextRunKicker: document.getElementById("next-run-kicker"),
    nextRunTitle: document.getElementById("next-run-title"),
    nextRunMeta: document.getElementById("next-run-meta"),
    runbookDone: document.getElementById("runbook-done-count"),
    runbookTotal: document.getElementById("runbook-total-count"),
    runbookMeter: document.getElementById("runbook-meter"),
    runbookMeterFill: document.getElementById("runbook-meter-fill"),
    runbookNote: document.getElementById("runbook-note"),
    promptText: document.getElementById("prompt-text"),
    promptCopy: document.getElementById("copy-prompt"),
    promptCopyStatus: document.getElementById("prompt-copy-status"),
    dialog: document.getElementById("shot-dialog"),
    dialogEyebrow: document.getElementById("shot-eyebrow"),
    dialogTitle: document.getElementById("shot-dialog-title"),
    dialogImage: document.getElementById("shot-image"),
    dialogMeta: document.getElementById("shot-meta"),
    dialogLink: document.getElementById("shot-link"),
    dialogClose: document.getElementById("shot-close"),
    dialogScroll: document.querySelector(".shot-scroll"),
    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toast-message"),
    toastAction: document.getElementById("toast-action"),
    toastClose: document.getElementById("toast-close"),
  };

  const state = {
    tasks: [],
    platforms: new Map(),
    statuses: new Map(),
    checklists: new Map(),
    evidence: new Map(),
    filter: "todas",
    platformFilter: PLATFORM_ALL,
    typeFilter: TYPE_ALL,
    sort: "posicion",
    expandedTandas: new Set(),
    loaded: false,
    loading: false,
    emptyAction: null,
    toastTimer: null,
    undo: null,
    lightboxTrigger: null,
    prompt: null,
    promptTimer: null,
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rubFormatter = new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sizeFormatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 1 });

  function createElement(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);

    for (const [name, value] of Object.entries(attributes)) {
      if (value === null || value === undefined || value === false) continue;
      if (name === "class") node.className = value;
      else if (name === "dataset") Object.assign(node.dataset, value);
      else if (value === true) node.setAttribute(name, "");
      else node.setAttribute(name, String(value));
    }

    appendChildren(node, children);
    return node;
  }

  function appendChildren(node, children) {
    for (const child of children.flat(Infinity)) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
  }

  function createIcon(name) {
    const template = document.createElement("template");
    template.innerHTML = ICONS[name];
    return template.content.firstElementChild;
  }

  function replaceButtonIcon(button, iconName) {
    if (button.dataset.icon === iconName) return;
    const oldIcon = button.querySelector("svg");
    if (oldIcon) oldIcon.replaceWith(createIcon(iconName));
    else button.prepend(createIcon(iconName));
    button.dataset.icon = iconName;
  }

  function parseRub(value) {
    let clean = String(value).replace(/\s/g, "").replace(/[^\d,.-]/g, "");
    if (clean.includes(",") && clean.includes(".")) {
      clean = clean.replace(/\./g, "").replace(",", ".");
    } else if (clean.includes(",")) {
      clean = clean.replace(",", ".");
    }
    const amount = Number.parseFloat(clean);
    return Number.isFinite(amount) ? amount : 0;
  }

  function formatRub(amount) {
    const safe = Number.isFinite(amount) ? amount : 0;
    return `${safe.toFixed(2)} ₽`;
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes)) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${sizeFormatter.format(bytes / (1024 * 1024))} MB`;
  }

  function safeHttpUrl(value) {
    if (typeof value !== "string" || value.trim() === "") return null;
    try {
      const url = new URL(value.trim(), window.location.href);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function normalizeUserUrl(value) {
    let candidate = String(value).trim();
    if (!candidate) return null;
    if (!/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(candidate)) candidate = `https://${candidate}`;
    try {
      const url = new URL(candidate);
      if (url.protocol !== "http:" && url.protocol !== "https:") return null;
      if (!url.hostname.includes(".")) return null;
      return url.href;
    } catch {
      return null;
    }
  }

  function normalizeStatus(value) {
    return value === STATUS.DONE ? STATUS.DONE : STATUS.SELECTED;
  }

  function isDiscardStatus(value) {
    return typeof value === "string" && value.trim().toLowerCase().startsWith(DISCARDED_PREFIX);
  }

  function discardStatusLabel(value) {
    const reason = String(value)
      .trim()
      .replace(/^descartada(?:[_-]|$)/i, "")
      .replace(/[_-]+/g, " ")
      .trim();
    if (!reason) return "Descartada";
    return `Descartada · ${reason.charAt(0).toUpperCase()}${reason.slice(1)}`;
  }

  function sanitizeId(value) {
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "-");
  }

  function evidenceKey(taskId, fieldId) {
    return `${taskId}::${fieldId}`;
  }

  function fieldInputId(task, field) {
    return `check-${sanitizeId(task.id)}-${sanitizeId(field.id)}`;
  }

  function fieldHelpId(task, field) {
    return `help-${sanitizeId(task.id)}-${sanitizeId(field.id)}`;
  }

  function fieldErrorId(task, field) {
    return `error-${sanitizeId(task.id)}-${sanitizeId(field.id)}`;
  }

  function normalizeTasks(payload) {
    if (!Array.isArray(payload)) {
      throw new TypeError("El archivo de tareas debe contener un array.");
    }

    const seenIds = new Set();
    const requiredFields = [
      "id",
      "titulo",
      "pago",
      "estado",
      "tiempo_informe",
      "repeticion",
      "enlace",
      "pasos",
      "informe",
    ];
    const emptyTextFields = [
      "titulo",
      "pago",
      "tiempo_informe",
      "repeticion",
      "enlace",
      "informe",
      "imagen",
      "tipo",
      "tipo_etiqueta",
      "nota_estado",
      "estado_pago",
      "monto",
      "anunciante",
      "plataforma",
    ];

    return payload.map((raw, index) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        throw new TypeError(`La tarea en la posición ${index + 1} no es un objeto válido.`);
      }

      const rawPriority = Number(raw.prioridad);
      const prioridad = Number.isInteger(rawPriority) && rawPriority > 0 ? rawPriority : index + 1;
      const rawTanda = Number(raw.tanda);
      const tanda = Number.isInteger(rawTanda) && rawTanda > 0 ? rawTanda : Math.ceil(prioridad / 5);
      const id = raw.id === null || raw.id === undefined ? "" : String(raw.id).trim();
      const rawEstadoText = raw.estado === null || raw.estado === undefined ? "" : String(raw.estado).trim();
      const rawEstado = rawEstadoText === "pendiente"
        ? "pendiente"
        : isDiscardStatus(rawEstadoText)
          ? rawEstadoText.toLowerCase()
          : normalizeStatus(rawEstadoText);

      if (rawEstado === "pendiente") {
        const filledText = emptyTextFields.some(
          (field) => raw[field] !== null && raw[field] !== undefined && String(raw[field]).trim() !== "",
        );
        const filledSteps = Array.isArray(raw.pasos) && raw.pasos.length > 0;
        const filledChecks = Array.isArray(raw.comprobaciones) && raw.comprobaciones.length > 0;
        if (id || filledText || filledSteps || filledChecks) {
          throw new TypeError(
            `El espacio pendiente en la posición ${index + 1} debe estar vacío y sin id. Para convertirlo en tarea, añade su id y cambia estado a "seleccionada".`,
          );
        }
        return {
          key: `slot-${prioridad}-${index}`,
          id: "",
          plataforma: "",
          titulo: "",
          pago: "",
          estado: "pendiente",
          estadoPago: "",
          monto: null,
          anunciante: "",
          prioridad,
          tanda,
          tiempoInforme: "",
          repeticion: "",
          enlace: "",
          tipo: "",
          tipoEtiqueta: "",
          notaEstado: "",
          pasos: [],
          informe: "",
          imagen: "",
          comprobaciones: [],
          pagoNumerico: 0,
          orden: index,
          isPlaceholder: true,
          isDiscarded: false,
        };
      }

      if (!id) throw new TypeError(`La tarea en la posición ${index + 1} no tiene id.`);
      if (seenIds.has(id)) throw new TypeError(`El id ${id} está repetido en data/tasks.json.`);
      seenIds.add(id);

      const missing = requiredFields.filter((field) => raw[field] === null || raw[field] === undefined);
      if (missing.length > 0) {
        throw new TypeError(`La tarea ${id} no tiene los campos: ${missing.join(", ")}.`);
      }
      if (!Array.isArray(raw.pasos)) {
        throw new TypeError(`El campo "pasos" de la tarea ${id} debe ser una lista.`);
      }

      const rawChecks = raw.comprobaciones === null || raw.comprobaciones === undefined ? [] : raw.comprobaciones;
      if (!Array.isArray(rawChecks)) {
        throw new TypeError(`El campo "comprobaciones" de la tarea ${id} debe ser una lista.`);
      }

      const checkIds = new Set();
      const comprobaciones = rawChecks.map((check, checkIndex) => {
        if (!check || typeof check !== "object" || Array.isArray(check)) {
          throw new TypeError(`La comprobación ${checkIndex + 1} de la tarea ${id} no es válida.`);
        }
        const checkId = check.id === null || check.id === undefined ? "" : String(check.id).trim();
        if (!checkId) throw new TypeError(`La comprobación ${checkIndex + 1} de la tarea ${id} no tiene id.`);
        if (checkIds.has(checkId)) {
          throw new TypeError(`La comprobación ${checkId} está repetida en la tarea ${id}.`);
        }
        checkIds.add(checkId);
        if (!Object.hasOwn(FIELD_KINDS, check.tipo)) {
          throw new TypeError(`La comprobación ${checkId} de la tarea ${id} tiene un tipo no admitido.`);
        }
        return {
          id: checkId,
          tipo: check.tipo,
          etiqueta: check.etiqueta ? String(check.etiqueta) : "Comprobación",
          ayuda: check.ayuda ? String(check.ayuda) : "",
          marcador: check.marcador ? String(check.marcador) : "",
          requerido: Boolean(check.requerido),
        };
      });

      const tipo = raw.tipo === null || raw.tipo === undefined ? "" : String(raw.tipo).trim();
      if (tipo && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tipo)) {
        throw new TypeError(`El tipo "${tipo}" de la tarea ${id} debe ser una clave corta en minúsculas con guiones.`);
      }
      const tipoEtiqueta = raw.tipo_etiqueta === null || raw.tipo_etiqueta === undefined ? "" : String(raw.tipo_etiqueta).trim();
      const notaEstado = raw.nota_estado === null || raw.nota_estado === undefined ? "" : String(raw.nota_estado).trim();
      const anunciante = raw.anunciante === null || raw.anunciante === undefined ? "" : String(raw.anunciante).trim();
      const plataforma = raw.plataforma === null || raw.plataforma === undefined ? "" : String(raw.plataforma).trim().toLowerCase();
      const rawEstadoPago = raw.estado_pago === null || raw.estado_pago === undefined ? "" : String(raw.estado_pago).trim().toLowerCase();
      const estadoPago = rawEstadoPago === "pagada" || rawEstadoPago === "en_revision" ? rawEstadoPago : "";
      const monto = typeof raw.monto === "number" && Number.isFinite(raw.monto) ? raw.monto : null;
      const pagoNumerico = monto !== null
        ? monto
        : estadoPago === "en_revision"
          ? 0
          : parseRub(raw.pago);

      return {
        key: id,
        id,
        plataforma,
        titulo: String(raw.titulo),
        pago: String(raw.pago),
        monto,
        estado: rawEstado,
        estadoPago,
        anunciante,
        prioridad,
        tanda: isDiscardStatus(rawEstado)
          ? (Number.isInteger(rawTanda) && rawTanda > 0 ? rawTanda : null)
          : tanda,
        tiempoInforme: String(raw.tiempo_informe),
        repeticion: String(raw.repeticion),
        enlace: String(raw.enlace),
        tipo,
        tipoEtiqueta: tipoEtiqueta || tipo,
        notaEstado,
        pasos: raw.pasos.map(String),
        informe: String(raw.informe),
        imagen: raw.imagen === null || raw.imagen === undefined ? "" : String(raw.imagen).trim(),
        comprobaciones,
        pagoNumerico,
        orden: index,
        isPlaceholder: false,
        isDiscarded: isDiscardStatus(rawEstado),
      };
    });
  }

  function normalizeStoredStatuses(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const clean = {};
    for (const [id, entry] of Object.entries(value)) {
      if (entry === STATUS.DONE || entry === STATUS.SELECTED) {
        clean[String(id)] = { estado: entry, base: null };
      } else if (
        entry &&
        typeof entry === "object" &&
        !Array.isArray(entry) &&
        (entry.estado === STATUS.DONE || entry.estado === STATUS.SELECTED)
      ) {
        const base = entry.base === STATUS.DONE || entry.base === STATUS.SELECTED ? entry.base : null;
        clean[String(id)] = { estado: entry.estado, base };
      }
    }
    return clean;
  }

  function resolveTaskStatus(task, storedStatuses) {
    const stored = storedStatuses[task.id];
    if (!stored) return task.estado;
    if (stored.base !== null) {
      return stored.base === task.estado ? stored.estado : task.estado;
    }
    if (task.estado === STATUS.DONE) return STATUS.DONE;
    return stored.estado;
  }

  function readStoredJson(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (error) {
      console.warn(`No se pudo leer ${key}.`, error);
      return null;
    }
  }

  function readStoredStatuses() {
    return normalizeStoredStatuses(readStoredJson(ESTADO_KEY));
  }

  function persistStatuses() {
    try {
      const overrides = {};
      for (const task of getActiveTasks()) {
        const current = state.statuses.get(task.id) ?? task.estado;
        if (current !== task.estado) {
          overrides[task.id] = { estado: current, base: task.estado };
        }
      }
      window.localStorage.setItem(ESTADO_KEY, JSON.stringify(overrides));
      return true;
    } catch (error) {
      console.warn("No se pudo guardar el avance en localStorage.", error);
      return false;
    }
  }

  function emptyChecklist(task) {
    return {
      pasos: task.pasos.map(() => false),
      campos: {},
    };
  }

  function normalizeStoredChecklists(value, tasks) {
    const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    const result = new Map();

    for (const task of tasks) {
      if (task.isPlaceholder || task.isDiscarded) continue;
      const saved = source[task.id] && typeof source[task.id] === "object" ? source[task.id] : {};
      const savedSteps = Array.isArray(saved.pasos) ? saved.pasos : [];
      const savedFields = saved.campos && typeof saved.campos === "object" ? saved.campos : {};
      const campos = {};

      for (const field of task.comprobaciones) {
        if (field.tipo !== "captura" && typeof savedFields[field.id] === "string") {
          campos[field.id] = savedFields[field.id];
        }
      }

      result.set(task.id, {
        pasos: task.pasos.map((_, index) => Boolean(savedSteps[index])),
        campos,
      });
    }

    return result;
  }

  function readStoredChecklists(tasks) {
    return normalizeStoredChecklists(readStoredJson(CHECKLIST_KEY), tasks);
  }

  function persistChecklists() {
    try {
      const snapshot = {};
      for (const task of state.tasks) {
        if (task.isPlaceholder || task.isDiscarded) continue;
        const checklist = state.checklists.get(task.id) || emptyChecklist(task);
        snapshot[task.id] = {
          pasos: checklist.pasos,
          campos: { ...checklist.campos },
        };
      }
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(snapshot));
      return true;
    } catch (error) {
      console.warn("No se pudo guardar el checklist en localStorage.", error);
      return false;
    }
  }

  // Capturas de evidencia: IndexedDB (los archivos no caben bien en localStorage).
  let evidenceDbPromise = null;

  function openEvidenceDb() {
    if (!("indexedDB" in window)) return Promise.resolve(null);
    if (!evidenceDbPromise) {
      evidenceDbPromise = new Promise((resolve) => {
        try {
          const request = window.indexedDB.open(EVIDENCE_DB_NAME, 1);
          request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(EVIDENCE_STORE)) {
              db.createObjectStore(EVIDENCE_STORE, { keyPath: "key" });
            }
          };
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => {
            console.warn("No se pudo abrir IndexedDB para las capturas.", request.error);
            resolve(null);
          };
          request.onblocked = () => resolve(null);
        } catch (error) {
          console.warn("IndexedDB no está disponible.", error);
          resolve(null);
        }
      });
    }
    return evidenceDbPromise;
  }

  async function loadEvidence() {
    const db = await openEvidenceDb();
    if (!db) return new Map();
    try {
      const records = await new Promise((resolve, reject) => {
        const transaction = db.transaction(EVIDENCE_STORE, "readonly");
        const request = transaction.objectStore(EVIDENCE_STORE).getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      return new Map(records.filter((record) => record && record.key).map((record) => [record.key, record]));
    } catch (error) {
      console.warn("No se pudieron leer las capturas guardadas.", error);
      return new Map();
    }
  }

  async function putEvidence(record) {
    const db = await openEvidenceDb();
    if (!db) return false;
    try {
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(EVIDENCE_STORE, "readwrite");
        transaction.objectStore(EVIDENCE_STORE).put(record);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });
      return true;
    } catch (error) {
      console.warn("No se pudo guardar la captura en IndexedDB.", error);
      return false;
    }
  }

  async function deleteEvidence(key) {
    const db = await openEvidenceDb();
    if (!db) return false;
    try {
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(EVIDENCE_STORE, "readwrite");
        transaction.objectStore(EVIDENCE_STORE).delete(key);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      });
      return true;
    } catch (error) {
      console.warn("No se pudo eliminar la captura de IndexedDB.", error);
      return false;
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error || new Error("No se pudo leer el archivo."));
      reader.readAsDataURL(file);
    });
  }

  // Prompt Maestro: se carga desde JSON y se copia tal cual, sin recortes ni formato.
  function resetPromptCopyState() {
    window.clearTimeout(state.promptTimer);
    state.promptTimer = null;
    dom.promptCopy.classList.remove("is-copied", "is-error");
    dom.promptCopyStatus.classList.remove("is-error");
    dom.promptCopyStatus.textContent = "";
    replaceButtonIcon(dom.promptCopy, "copy");
  }

  async function loadPrompt() {
    resetPromptCopyState();
    dom.promptCopy.disabled = true;
    try {
      const response = await fetch(PROMPT_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`El servidor respondió con HTTP ${response.status}.`);
      const data = await response.json();
      if (!data || typeof data.texto !== "string" || data.texto.trim() === "") {
        throw new Error("El prompt no contiene texto válido.");
      }
      state.prompt = data;
      dom.promptText.textContent = data.texto;
      dom.promptCopy.disabled = false;
    } catch (error) {
      console.error("No se pudo cargar el Prompt Maestro.", error);
      state.prompt = null;
      dom.promptText.textContent =
        "No se pudo cargar el prompt maestro. Recarga la página para intentarlo de nuevo.";
      dom.promptCopyStatus.textContent = "Prompt no disponible.";
      dom.promptCopyStatus.classList.add("is-error");
      dom.promptCopy.disabled = true;
    }
  }

  function copyWithCopyEvent(text) {
    let textarea = null;
    let copied = false;
    const handleCopy = (event) => {
      if (!event.clipboardData) return;
      event.clipboardData.setData("text/plain", text);
      event.preventDefault();
      copied = true;
    };

    try {
      document.addEventListener("copy", handleCopy);
      textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.setAttribute("aria-hidden", "true");
      textarea.tabIndex = -1;
      textarea.style.position = "fixed";
      textarea.style.top = "0";
      textarea.style.left = "-9999px";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const executed = document.execCommand("copy");
      return executed && copied;
    } catch (error) {
      console.warn("No se pudo copiar el prompt con el evento copy.", error);
      return false;
    } finally {
      document.removeEventListener("copy", handleCopy);
      if (textarea) textarea.remove();
    }
  }

  async function copyTextToClipboard(text) {
    // El evento copy con text/plain conserva el texto literal, incluidos los saltos LF,
    // también en Windows. La API moderna queda como alternativa si execCommand falla.
    if (copyWithCopyEvent(text)) return true;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        console.warn("La API del portapapeles también falló.", error);
      }
    }
    return false;
  }

  function selectPromptText() {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(dom.promptText);
    selection.removeAllRanges();
    selection.addRange(range);
    dom.promptText.focus({ preventScroll: true });
    dom.promptText.scrollIntoView({
      block: "nearest",
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  }

  async function handleCopyPrompt() {
    const text = state.prompt?.texto;
    if (typeof text !== "string" || text.length === 0) return;

    const copied = await copyTextToClipboard(text);
    window.clearTimeout(state.promptTimer);
    state.promptTimer = null;
    dom.promptCopy.classList.remove("is-copied", "is-error");
    dom.promptCopyStatus.classList.remove("is-error");

    if (copied) {
      dom.promptCopy.classList.add("is-copied");
      dom.promptCopyStatus.textContent = "Prompt copiado al portapapeles.";
      replaceButtonIcon(dom.promptCopy, "check");
      dom.promptCopy.focus({ preventScroll: true });
      state.promptTimer = window.setTimeout(() => {
        dom.promptCopy.classList.remove("is-copied");
        dom.promptCopyStatus.textContent = "";
        replaceButtonIcon(dom.promptCopy, "copy");
        state.promptTimer = null;
      }, 2800);
    } else {
      dom.promptCopy.classList.add("is-error");
      dom.promptCopyStatus.classList.add("is-error");
      dom.promptCopyStatus.textContent =
        "No se pudo copiar automáticamente. Selecciona el texto y pulsa Ctrl+C.";
      replaceButtonIcon(dom.promptCopy, "copy");
      selectPromptText();
    }
  }

  function getTask(id) {
    return state.tasks.find((task) => task.id === id) || null;
  }

  function getActiveTasks() {
    return state.tasks.filter((task) => !task.isPlaceholder && !task.isDiscarded);
  }

  function getPendingSlots() {
    return state.tasks.filter((task) => task.isPlaceholder);
  }

  function getBoardSlots() {
    return state.tasks.filter((task) => !task.isDiscarded);
  }

  function getDiscardedTasks() {
    return state.tasks.filter((task) => task.isDiscarded);
  }

  function getBoardStatus(task) {
    if (task.isPlaceholder) return "pendiente";
    if (task.isDiscarded) return "descartada";
    return state.statuses.get(task.id) === STATUS.DONE ? STATUS.DONE : STATUS.SELECTED;
  }

  function getRunTasks() {
    return [...getActiveTasks()].sort((a, b) => a.prioridad - b.prioridad || a.orden - b.orden);
  }

  function getNextTask() {
    return getRunTasks().find((task) => state.statuses.get(task.id) !== STATUS.DONE) || null;
  }

  function getChecklist(taskId) {
    let checklist = state.checklists.get(taskId);
    if (!checklist) {
      const task = getTask(taskId);
      checklist = task ? emptyChecklist(task) : { pasos: [], campos: {} };
      state.checklists.set(taskId, checklist);
    }
    return checklist;
  }

  function getFieldValue(taskId, fieldId) {
    return (getChecklist(taskId).campos[fieldId] ?? "").toString();
  }

  function setFieldValue(taskId, fieldId, value) {
    getChecklist(taskId).campos[fieldId] = value;
  }

  function getFieldStatus(task, field) {
    if (field.tipo === "captura") {
      const present = state.evidence.has(evidenceKey(task.id, field.id));
      return { complete: present, invalid: false };
    }

    const value = getFieldValue(task.id, field.id).trim();
    if (!value) return { complete: false, invalid: false };

    if (field.tipo === "url") {
      const valid = Boolean(normalizeUserUrl(value));
      return { complete: valid, invalid: !valid };
    }

    return { complete: true, invalid: false };
  }

  function getTaskProgress(task) {
    const checklist = getChecklist(task.id);
    const stepsTotal = task.pasos.length;
    const stepsDone = checklist.pasos.filter(Boolean).length;
    const requiredFields = task.comprobaciones.filter((field) => field.requerido);
    const requiredDone = requiredFields.filter((field) => getFieldStatus(task, field).complete).length;
    const anyFieldProgress = task.comprobaciones.some((field) => {
      if (field.tipo === "captura") return state.evidence.has(evidenceKey(task.id, field.id));
      return getFieldValue(task.id, field.id).trim() !== "";
    });

    return {
      stepsTotal,
      stepsDone,
      requiredTotal: requiredFields.length,
      requiredDone,
      complete: stepsDone === stepsTotal && requiredDone === requiredFields.length,
      anyProgress: stepsDone > 0 || anyFieldProgress,
    };
  }

  function getDerivedRunState(task) {
    const progress = getTaskProgress(task);
    const isDone = state.statuses.get(task.id) === STATUS.DONE;
    const isNext = getNextTask()?.id === task.id;

    let status = "pending";
    let label = "Pendiente";
    if (isDone) {
      status = "done";
      label = "Hecha";
    } else if (progress.complete) {
      status = "ready";
      label = "Lista para cerrar";
    } else if (progress.anyProgress) {
      status = "in-progress";
      label = "En curso";
    } else if (isNext) {
      status = "next";
      label = "Siguiente";
    }

    return { status, label, progress };
  }

  function getPayStatus(task) {
    if (task.isPlaceholder) return "pendiente";
    if (task.isDiscarded) return "descartada";
    if (task.estadoPago === "pagada") return "pagada";
    if (task.estadoPago === "en_revision") return "en_revision";
    if (task.monto !== null && task.monto > 0 && state.statuses.get(task.id) === STATUS.DONE) return "pagada";
    return "en_revision";
  }

  function getPlatformIconName(tipo) {
    if (!tipo) return "tag";
    if (tipo.startsWith("steam")) return "steam";
    if (tipo.startsWith("tg-")) return "telegram";
    if (tipo.startsWith("yt-")) return "youtube";
    if (tipo.startsWith("kick")) return "kick";
    if (tipo.startsWith("ig-")) return "instagram";
    if (tipo.startsWith("max")) return "max";
    if (tipo.startsWith("web")) return "globe";
    return "tag";
  }

  function getPlatformInfo(key) {
    const clean = String(key || "").trim().toLowerCase();
    if (!clean) return { key: "", nombre: "Plataforma", sigla: "MT" };
    const loaded = state.platforms.get(clean);
    if (loaded) return loaded;
    const fallback = PLATFORM_FALLBACK[clean];
    if (fallback) return { key: clean, ...fallback };
    const sigla = clean.slice(0, 2).toUpperCase();
    const nombre = clean.charAt(0).toUpperCase() + clean.slice(1);
    return { key: clean, nombre, sigla };
  }

  function normalizePlatforms(payload) {
    const result = new Map();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return result;
    for (const [rawKey, entry] of Object.entries(payload)) {
      if (!entry || typeof entry !== "object") continue;
      const key = String(rawKey).trim().toLowerCase();
      if (!key) continue;
      const fallback = PLATFORM_FALLBACK[key] || {
        nombre: key.charAt(0).toUpperCase() + key.slice(1),
        sigla: key.slice(0, 2).toUpperCase(),
      };
      result.set(key, {
        key,
        nombre: entry.nombre ? String(entry.nombre).trim() : fallback.nombre,
        sigla: entry.sigla ? String(entry.sigla).trim().toUpperCase() : fallback.sigla,
        apodo: entry.apodo ? String(entry.apodo).trim() : "",
        idCuenta: entry.id ? String(entry.id).trim() : "",
        saldoTotal: Number.isFinite(Number(entry.saldo_total)) ? Number(entry.saldo_total) : 0,
        pagadoTareas: Number.isFinite(Number(entry.pagado_tareas)) ? Number(entry.pagado_tareas) : null,
        extraVisitas: Number.isFinite(Number(entry.extra_visitas)) ? Number(entry.extra_visitas) : null,
        xp: entry.xp ? String(entry.xp).trim() : "",
        nivel: entry.nivel ? String(entry.nivel).trim() : "",
        estado: entry.estado ? String(entry.estado).trim() : "",
        puntos: Number.isFinite(Number(entry.puntos)) ? Number(entry.puntos) : null,
      });
    }
    return result;
  }

  function matchesPlatformFilter(task) {
    return state.platformFilter === PLATFORM_ALL || task.plataforma === state.platformFilter;
  }

  function getCounts() {
    const counts = { todas: 0, pagada: 0, en_revision: 0, descartada: 0 };
    for (const task of state.tasks) {
      if (!matchesPlatformFilter(task)) continue;
      if (task.isDiscarded) {
        counts.descartada += 1;
        continue;
      }
      counts.todas += 1;
      const payStatus = getPayStatus(task);
      if (payStatus === "pagada") counts.pagada += 1;
      else if (payStatus === "en_revision") counts.en_revision += 1;
    }
    return counts;
  }

  function matchesTypeFilter(task) {
    return state.typeFilter === TYPE_ALL || task.tipo === state.typeFilter;
  }

  function sortBoardTasks(list) {
    if (state.sort === "posicion") {
      return [...list].sort((a, b) => a.prioridad - b.prioridad || a.orden - b.orden);
    }
    const direction = state.sort === "pago-asc" ? 1 : -1;
    return [...list].sort(
      (a, b) => direction * (a.pagoNumerico - b.pagoNumerico) || a.prioridad - b.prioridad || a.orden - b.orden,
    );
  }

  function getVisibleTasks() {
    if (state.filter === "descartada") {
      return getDiscardedTasks().filter((task) => matchesPlatformFilter(task) && matchesTypeFilter(task)).sort((a, b) => a.orden - b.orden);
    }
    const visible = getBoardSlots().filter((task) => {
      if (!matchesPlatformFilter(task) || !matchesTypeFilter(task)) return false;
      if (state.filter === "todas") return true;
      return getPayStatus(task) === state.filter;
    });
    const active = visible.filter((task) => !task.isPlaceholder);
    const pending = visible.filter((task) => task.isPlaceholder);
    return [
      ...sortBoardTasks(active),
      ...pending.sort((a, b) => a.prioridad - b.prioridad || a.orden - b.orden),
    ];
  }

  function syncControls() {
    for (const button of dom.filterButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
    }
    if (dom.platformFilterGroup) {
      for (const button of dom.platformFilterGroup.querySelectorAll("[data-platform-filter]")) {
        button.setAttribute("aria-pressed", String(button.dataset.platformFilter === state.platformFilter));
      }
    }
    if (dom.platformCards) {
      for (const card of dom.platformCards.querySelectorAll("[data-platform-card]")) {
        const active = card.dataset.platformCard === state.platformFilter;
        card.classList.toggle("is-active", active);
        card.setAttribute("aria-pressed", String(active));
      }
    }
    dom.sortOrder.value = state.sort;
    dom.typeFilter.value = state.typeFilter;
  }

  function getPlatformList() {
    const keys = new Set(state.platforms.keys());
    for (const task of state.tasks) {
      if (task.plataforma) keys.add(task.plataforma);
    }
    return [...keys].map((key) => getPlatformInfo(key));
  }

  function renderPlatformControls() {
    const platforms = getPlatformList();
    if (dom.platformFilterGroup) {
      const buttons = [
        createElement(
          "button",
          {
            class: "platform-filter-btn",
            type: "button",
            "data-platform-filter": PLATFORM_ALL,
            "aria-pressed": String(state.platformFilter === PLATFORM_ALL),
          },
          "Todas",
        ),
        ...platforms.map((platform) =>
          createElement(
            "button",
            {
              class: "platform-filter-btn",
              type: "button",
              "data-platform-filter": platform.key,
              "aria-pressed": String(state.platformFilter === platform.key),
            },
            createElement("span", { class: "plat-badge plat-badge-mini", "data-platform": platform.key }, platform.sigla),
            platform.nombre,
          ),
        ),
      ];
      dom.platformFilterGroup.replaceChildren(...buttons);
    }

    if (dom.platformCards && dom.platformTotal) {
      const totalCombined = [...state.platforms.values()].reduce((sum, p) => sum + p.saldoTotal, 0);
      dom.platformTotal.textContent = formatRub(totalCombined);
      if (dom.platformTotalSub) {
        const count = state.platforms.size;
        dom.platformTotalSub.textContent = `${count} ${count === 1 ? "plataforma activa" : "plataformas activas"}`;
      }

      const cards = [...state.platforms.values()].map((platform) => {
        const metaParts = [];
        if (platform.pagadoTareas !== null && platform.extraVisitas !== null) {
          metaParts.push(`${platform.pagadoTareas.toFixed(2)} tareas + ${platform.extraVisitas.toFixed(2)} visitas`);
        }
        if (platform.xp) metaParts.push(platform.xp);
        if (platform.nivel) metaParts.push(platform.nivel);
        if (platform.idCuenta) metaParts.push(`ID ${platform.idCuenta}`);
        if (platform.estado) metaParts.push(platform.estado);
        if (platform.puntos !== null) metaParts.push(`${platform.puntos} pts`);

        return createElement(
          "button",
          {
            class: `platform-card${state.platformFilter === platform.key ? " is-active" : ""}`,
            type: "button",
            "data-platform-card": platform.key,
            "aria-pressed": String(state.platformFilter === platform.key),
            title: `Filtrar tareas de ${platform.nombre}`,
          },
          createElement(
            "span",
            { class: "platform-card-top" },
            createElement("span", { class: "plat-badge", "data-platform": platform.key }, platform.sigla),
            createElement("span", { class: "platform-card-name" }, platform.nombre),
            createElement("strong", { class: "platform-card-amount" }, formatRub(platform.saldoTotal)),
          ),
          metaParts.length > 0
            ? createElement("span", { class: "platform-card-meta" }, metaParts.join(" · "))
            : null,
        );
      });
      dom.platformCards.replaceChildren(...cards);
    }
  }

  function getTypeOptions() {
    const options = new Map();
    for (const task of state.tasks) {
      if (task.isPlaceholder || !task.tipo || options.has(task.tipo)) continue;
      options.set(task.tipo, task.tipoEtiqueta || task.tipo);
    }
    return [...options.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, "es"));
  }

  function syncTypeFilterOptions() {
    const options = getTypeOptions();
    dom.typeFilter.replaceChildren(
      createElement("option", { value: TYPE_ALL }, "Todos los tipos"),
      ...options.map((option) => createElement("option", { value: option.value }, option.label)),
    );
    if (!options.some((option) => option.value === state.typeFilter)) state.typeFilter = TYPE_ALL;
    dom.typeFilter.value = state.typeFilter;
    dom.typeFilter.disabled = options.length === 0;
  }

  function updateFilterCounts() {
    const counts = getCounts();
    for (const node of document.querySelectorAll("[data-count]")) {
      node.textContent = String(counts[node.dataset.count] ?? 0);
    }
  }

  function formatPosRange(count) {
    if (!Number.isInteger(count) || count <= 0) return "";
    if (count === 1) return "01";
    return `01–${String(count).padStart(2, "0")}`;
  }

  function formatTandaSummary(count) {
    if (!Number.isInteger(count) || count <= 0) return "";
    const full = Math.floor(count / 5);
    const rem = count % 5;
    if (full === 0) return `1 tanda (${rem}/5)`;
    if (rem === 0) return `${full} ${full === 1 ? "tanda" : "tandas"} (5/5)`;
    return `${full} ${full === 1 ? "tanda completa" : "tandas completas"} + ${rem}/5`;
  }

  function groupTasksIntoTandas(tasks, size = 5) {
    const groups = [];
    for (let offset = 0; offset < tasks.length; offset += size) {
      const tanda = Math.floor(offset / size) + 1;
      const items = tasks.slice(offset, offset + size);
      groups.push({
        tanda,
        tone: ((tanda - 1) % 4) + 1,
        start: offset + 1,
        end: offset + size,
        items,
      });
    }
    return groups;
  }

  function updateSummary() {
    const boardSlots = getBoardSlots().filter(matchesPlatformFilter);
    const activeTasks = boardSlots.filter((task) => !task.isPlaceholder);
    const discardedTasks = getDiscardedTasks().filter(matchesPlatformFilter);
    const doneCount = activeTasks.filter((task) => state.statuses.get(task.id) === STATUS.DONE).length;
    const paidTasks = activeTasks.filter((task) => getPayStatus(task) === "pagada");
    const reviewTasks = activeTasks.filter((task) => getPayStatus(task) === "en_revision");
    const paidTotal = paidTasks.reduce((sum, task) => sum + task.pagoNumerico, 0);
    const reviewTandaSummary = formatTandaSummary(reviewTasks.length);

    let rangeLabel = "Sin posiciones registradas";
    if (state.filter === "pagada") {
      rangeLabel = paidTasks.length > 0 ? `Pagadas · ${formatPosRange(paidTasks.length)}` : "Pagadas · sin tareas";
    } else if (state.filter === "en_revision") {
      rangeLabel = reviewTasks.length > 0
        ? `En revisión · ${formatPosRange(reviewTasks.length)}`
        : "En revisión · sin tareas";
    } else if (state.filter === "descartada") {
      rangeLabel = `${discardedTasks.length} ${discardedTasks.length === 1 ? "descartada" : "descartadas"}`;
    } else {
      const parts = [];
      if (paidTasks.length > 0) parts.push(`Pagadas ${formatPosRange(paidTasks.length)}`);
      if (reviewTasks.length > 0) parts.push(`En revisión ${formatPosRange(reviewTasks.length)}`);
      if (parts.length > 0) rangeLabel = parts.join(" · ");
    }

    const platformPrefix = state.platformFilter === PLATFORM_ALL
      ? ""
      : `${getPlatformInfo(state.platformFilter).nombre} · `;

    if (dom.tandaBarRange) dom.tandaBarRange.textContent = `${platformPrefix}${rangeLabel}`;
    if (dom.tandaBarFraction) dom.tandaBarFraction.textContent = `(${doneCount} hechas)`;
    if (dom.kpiDone) {
      const textNode = dom.kpiDone.querySelector("span");
      if (textNode) textNode.textContent = `${doneCount} hechas`;
    }
    if (dom.kpiPaid) {
      const textNode = dom.kpiPaid.querySelector("span:last-child");
      if (textNode) textNode.textContent = `${paidTasks.length} pagadas (${formatRub(paidTotal)})`;
    }
    if (dom.kpiReview) {
      const textNode = dom.kpiReview.querySelector("span");
      if (textNode) {
        textNode.textContent = reviewTandaSummary
          ? `${reviewTasks.length} en revisión · ${reviewTandaSummary}`
          : `${reviewTasks.length} en revisión`;
      }
    }
    if (dom.tabPaidSum) dom.tabPaidSum.textContent = formatRub(paidTotal);

    if (dom.tandaChips) {
      let chipTasks = [];
      let chipScope = "";
      if (state.filter === "pagada") {
        chipTasks = paidTasks;
        chipScope = "Pagadas";
      } else if (state.filter === "en_revision") {
        chipTasks = reviewTasks;
        chipScope = "En revisión";
      } else if (state.filter === "todas") {
        if (reviewTasks.length > 0) {
          chipTasks = reviewTasks;
          chipScope = "En revisión";
        } else if (paidTasks.length > 0) {
          chipTasks = paidTasks;
          chipScope = "Pagadas";
        }
      }

      const groups = groupTasksIntoTandas(chipTasks, 5);
      const chips = groups.map(({ tanda, tone, start, end, items }) => {
        const count = items.filter((t) => !t.isPlaceholder).length;
        const startLabel = String(start).padStart(2, "0");
        const endLabel = String(end).padStart(2, "0");
        const pct = Math.min(100, Math.round((count / 5) * 100));
        return createElement(
          "div",
          { class: "tanda-chip", "data-tanda-tone": String(tone) },
          createElement(
            "div",
            { class: "tanda-chip-head" },
            createElement("span", { class: "tanda-chip-dot", "aria-hidden": "true" }),
            createElement("strong", {}, `Tanda ${tanda}`),
            createElement("span", { class: "tanda-chip-range" }, `${startLabel}–${endLabel}`),
            chipScope ? createElement("span", { class: "tanda-chip-scope" }, chipScope) : null,
            createElement("span", { class: "tanda-chip-count" }, `${count}/5`),
          ),
          createElement(
            "div",
            { class: "tanda-chip-meter", "aria-hidden": "true" },
            createElement("span", { style: `width: ${pct}%` }),
          ),
        );
      });
      dom.tandaChips.replaceChildren(...chips);
      dom.tandaChips.hidden = chips.length === 0;
    }
  }

  function updateEmptyState(visibleCount) {
    const counts = getCounts();
    const isEmpty = visibleCount === 0;
    dom.empty.hidden = !isEmpty;
    if (!isEmpty) return;

    let title = "No hay tareas para mostrar.";
    let copy = "Prueba con otro filtro o vuelve a ver todas las posiciones.";
    let actionLabel = "Ver todas";
    let action = "filter-todas";

    if (state.platformFilter !== PLATFORM_ALL && counts.todas === 0 && counts.descartada === 0) {
      const platform = getPlatformInfo(state.platformFilter);
      title = `Sin tareas en ${platform.nombre} todavía.`;
      copy = "Cuando registres tareas de esta plataforma aparecerán aquí.";
      actionLabel = "Ver todas las plataformas";
      action = "platform-todas";
    } else if (state.filter === "descartada" && counts.descartada === 0) {
      title = "No hay tareas descartadas.";
      copy = "Las tareas descartadas se guardan aquí fuera de las tandas activas.";
    } else if (counts.todas === 0) {
      title = "La bitácora está vacía.";
      copy = "Añade tareas en data/tasks.json para empezar.";
      actionLabel = "Recargar";
      action = "reload";
    } else if (state.typeFilter !== TYPE_ALL) {
      title = "Sin tareas de este tipo aquí.";
      copy = "Prueba otro estado o muestra todos los tipos.";
      actionLabel = "Ver todos los tipos";
      action = "type-todos";
    } else if (state.filter === "pagada") {
      title = "Aún no hay tareas pagadas.";
      copy = "Las tareas aprobadas con monto confirmado aparecerán aquí.";
    } else if (state.filter === "en_revision") {
      title = "Sin tareas en revisión.";
      copy = "No quedan tareas esperando aprobación.";
    }

    dom.emptyTitle.textContent = title;
    dom.emptyCopy.textContent = copy;
    dom.emptyAction.textContent = actionLabel;
    state.emptyAction = action;
  }

  function updateResults(visibleCount) {
    const counts = getCounts();
    const showingDiscards = state.filter === "descartada";
    const total = showingDiscards ? counts.descartada : counts.todas;
    const noun = showingDiscards
      ? total === 1
        ? "descartada"
        : "descartadas"
      : total === 1
        ? "posición"
        : "posiciones";
    let suffix = showingDiscards ? "archivo de descartes" : SORT_COPY[state.sort];
    if (state.platformFilter !== PLATFORM_ALL) {
      suffix += ` · ${getPlatformInfo(state.platformFilter).nombre}`;
    }
    if (state.typeFilter !== TYPE_ALL) {
      const typeLabel = getTypeOptions().find((option) => option.value === state.typeFilter)?.label ?? state.typeFilter;
      suffix += ` · ${typeLabel}`;
    }
    dom.results.textContent = `${visibleCount} de ${total} ${noun} · ${suffix}`;
    dom.resetView.hidden =
      state.filter === "todas" &&
      state.platformFilter === PLATFORM_ALL &&
      state.typeFilter === TYPE_ALL &&
      state.sort === "posicion";
  }

  function createSlotCard(task, index, { displayPos = null } = {}) {
    const safeId = sanitizeId(task.key);
    const titleId = `slot-title-${safeId}`;
    const effectivePos = Number.isInteger(displayPos) && displayPos > 0 ? displayPos : task.prioridad;
    const card = createElement(
      "article",
      {
        class: "slot-card",
        "data-id": task.key,
        "data-status": "pendiente",
        "aria-labelledby": titleId,
      },
      createElement(
        "span",
        { class: "slot-index", "aria-hidden": "true" },
        String(effectivePos).padStart(2, "0"),
      ),
      createElement(
        "div",
        { class: "slot-body" },
        createElement(
          "p",
          { class: "slot-kicker" },
          createElement("span", { class: "slot-dot", "aria-hidden": "true" }),
          "Espacio pendiente",
        ),
        createElement("h3", { class: "slot-title", id: titleId }, "Sin tarea seleccionada"),
        createElement("p", { class: "slot-copy" }, "Aquí se colocará la próxima tarea cuando elijas el siguiente lote."),
      ),
      createElement("span", { class: "slot-mark", "aria-hidden": "true" }, createIcon("plus")),
    );
    card.style.setProperty("--i", String(index));
    return card;
  }

  function createTaskCard(task, index) {
    const isDiscarded = task.isDiscarded;
    const status = isDiscarded
      ? "descartada"
      : state.statuses.get(task.id) === STATUS.DONE
        ? STATUS.DONE
        : STATUS.SELECTED;
    const isDone = status === STATUS.DONE;
    const safeId = sanitizeId(task.id);
    const titleId = `task-title-${safeId}`;
    const stepsHeadingId = `task-steps-${safeId}`;
    const reportHeadingId = `task-report-${safeId}`;
    const hasImage = task.imagen !== "";

    const stamp = createElement(
      "span",
      { class: "done-stamp", "aria-hidden": "true", hidden: !isDone },
      createIcon("check"),
      "Hecha",
    );

    let media;
    if (hasImage) {
      const [width, height] = IMAGE_SIZES[task.id] || [1200, 1200];
      const filename = task.imagen.split("/").pop() || `${task.id}.png`;

      const image = createElement("img", {
        src: task.imagen,
        alt: `Captura de la tarea ${task.id}: ${task.titulo}`,
        width: String(width),
        height: String(height),
        loading: index < 2 ? "eager" : "lazy",
        decoding: "async",
      });

      const zoomHint = createElement(
        "span",
        { class: "zoom-hint", "aria-hidden": "true" },
        createIcon("expand"),
        "Ampliar",
      );

      const shotButton = createElement(
        "button",
        {
          class: "shot-button",
          type: "button",
          "data-shot": task.id,
          "aria-label": `Ampliar captura de la tarea ${task.id}: ${task.titulo}`,
          "aria-haspopup": "dialog",
        },
        image,
        zoomHint,
      );

      media = createElement(
        "div",
        { class: "task-media" },
        createElement(
          "div",
          { class: "media-head" },
          createElement("p", { class: "media-label" }, "Captura adjunta"),
          createElement("span", { class: "media-file" }, filename),
        ),
        createElement("div", { class: "media-visual" }, shotButton, stamp),
      );
    } else {
      stamp.classList.add("done-stamp-inline");
      const typeCard = createElement(
        "div",
        { class: "type-card" },
        createElement("p", { class: "type-card-name" }, task.tipoEtiqueta || "Sin captura de referencia"),
        createElement(
          "span",
          { class: "type-card-id" },
          "N.º ",
          createElement("strong", {}, task.id),
        ),
        stamp,
      );

      media = createElement(
        "div",
        { class: "task-media" },
        createElement(
          "div",
          { class: "media-head" },
          createElement("p", { class: "media-label" }, task.tipo ? "Tipo de tarea" : "Ficha de tarea"),
          task.tipo ? createElement("span", { class: "media-file" }, task.tipo) : null,
        ),
        createElement("div", { class: "media-visual" }, typeCard),
      );
    }

    const statusBadge = createElement(
      "span",
      {
        class: "status-badge",
        "data-status": status,
        title: isDiscarded ? task.estado : null,
      },
      isDone ? createIcon("check") : createElement("span", { class: "status-dot", "aria-hidden": "true" }),
      createElement(
        "span",
        { class: "status-text" },
        isDiscarded ? discardStatusLabel(task.estado) : STATUS_LABEL[status],
      ),
    );

    const taskId = createElement(
      "span",
      { class: "task-id" },
      "N.º ",
      createElement("strong", {}, task.id),
    );

    const payment = createElement(
      "p",
      { class: "task-pay" },
      createElement("span", {}, "Pago"),
      createElement("strong", {}, task.pago),
    );

    const title = createElement(
      "h3",
      { class: "task-title", id: titleId },
      task.titulo,
    );

    const facts = createElement(
      "dl",
      { class: "task-facts" },
      createElement(
        "div",
        {},
        createElement("dt", {}, "Tiempo de informe"),
        createElement("dd", {}, task.tiempoInforme),
      ),
      createElement(
        "div",
        {},
        createElement("dt", {}, "Repetición"),
        createElement("dd", {}, task.repeticion),
      ),
    );

    const stepsHeading = createElement(
      "h4",
      { class: "detail-title", id: stepsHeadingId },
      createIcon("list"),
      "Plan de trabajo",
    );
    const stepsList = createElement(
      "ol",
      { class: "step-list" },
      ...task.pasos.map((step) => createElement("li", {}, step)),
    );
    const steps = createElement(
      "div",
      { class: "task-steps" },
      stepsHeading,
      stepsList,
    );

    const reportHeading = createElement(
      "h4",
      { class: "detail-title", id: reportHeadingId },
      createIcon("report"),
      "Qué incluir en el informe",
    );
    const report = createElement(
      "div",
      { class: "task-report" },
      reportHeading,
      createElement("p", {}, task.informe),
      task.notaEstado
        ? createElement(
            "p",
            { class: "task-note" },
            createIcon("checkCircle"),
            createElement("span", {}, task.notaEstado),
          )
        : null,
    );

    const details = createElement("div", { class: "task-details" }, steps, report);

    let footer;
    if (isDiscarded) {
      footer = createElement(
        "div",
        { class: "task-footer task-footer-discarded" },
        createElement(
          "p",
          { class: "discard-note" },
          `${discardStatusLabel(task.estado)} · fuera de las tandas activas.`,
        ),
        createElement("code", { class: "discard-code", title: "Estado en data/tasks.json" }, task.estado),
      );
    } else {
      const href = safeHttpUrl(task.enlace);
      const sourceLink = href
        ? createElement(
            "a",
            {
              class: "source-link",
              href,
              target: "_blank",
              rel: "noopener noreferrer",
              title: "Abrir enlace en una pestaña nueva",
            },
            "Abrir recurso",
            createIcon("external"),
          )
        : createElement("span", { class: "source-link" }, "Enlace no disponible");

      const checklistButton = createElement(
        "button",
        {
          class: "checklist-link",
          type: "button",
          "data-open-checklist": task.id,
          "aria-label": `Abrir checklist de la tarea ${task.id}: ${task.titulo}`,
        },
        createIcon("list"),
        createElement("span", {}, isDone ? "Revisar checklist" : "Abrir checklist"),
      );

      footer = createElement(
        "div",
        { class: "task-footer" },
        sourceLink,
        checklistButton,
      );
    }

    const body = createElement(
      "div",
      { class: "task-body" },
      createElement(
        "div",
        { class: "task-top" },
        createElement(
          "div",
          { class: "task-top-left" },
          statusBadge,
          taskId,
          hasImage && task.tipo
            ? createElement("span", { class: "task-type", title: `Tipo: ${task.tipo}` }, task.tipoEtiqueta)
            : null,
        ),
        payment,
      ),
      title,
      facts,
      details,
      footer,
    );

    const card = createElement(
      "article",
      {
        class: "task-card",
        "data-id": task.id,
        "data-status": status,
        "data-estado": task.estado,
        "data-tipo": task.tipo || null,
        "aria-labelledby": titleId,
      },
      media,
      body,
    );
    card.style.setProperty("--i", String(index));
    return card;
  }

  function createPositionCard(task, index, { displayPos = null, tanda = null } = {}) {
    const payStatus = getPayStatus(task);
    const isDiscarded = task.isDiscarded;
    const effectivePos = Number.isInteger(displayPos) && displayPos > 0 ? displayPos : task.prioridad;
    const posText = isDiscarded ? "×" : String(effectivePos).padStart(2, "0");
    const platformIcon = getPlatformIconName(task.tipo);
    const typeLabel = task.tipoEtiqueta || task.titulo;
    const platform = task.plataforma ? getPlatformInfo(task.plataforma) : null;
    const effectiveTanda = isDiscarded
      ? null
      : Number.isInteger(tanda) && tanda > 0
        ? tanda
        : Math.ceil(effectivePos / 5);
    const tandaTone = effectiveTanda ? ((effectiveTanda - 1) % 4) + 1 : null;

    let badgeIcon = "clock";
    let badgeText = "En revisión";
    if (payStatus === "pagada") {
      badgeIcon = "check";
      badgeText = "Pagada";
    } else if (isDiscarded) {
      badgeIcon = "slash";
      badgeText = discardStatusLabel(task.estado);
    }

    let amountText = "—";
    let amountClass = "pos-amount is-muted";
    if (payStatus === "pagada") {
      amountText = task.monto !== null ? formatRub(task.monto) : task.pago;
      amountClass = "pos-amount is-paid";
    } else if (payStatus === "en_revision" && task.monto !== null) {
      amountText = formatRub(task.monto);
      amountClass = "pos-amount is-review";
    } else if (isDiscarded && task.pago) {
      amountText = task.pago;
      amountClass = "pos-amount is-discarded";
    }

    const summary = createElement(
      "summary",
      { class: "pos-card-summary" },
      createElement("span", { class: "pos-num", "aria-label": isDiscarded ? "Descartada" : `Posición ${posText}` }, posText),
      createElement(
        "span",
        { class: "pos-main" },
        createElement(
          "span",
          { class: "pos-type-row" },
          createElement("span", { class: "pos-platform-icon", "aria-hidden": "true" }, createIcon(platformIcon)),
          createElement("span", { class: "pos-type-label" }, typeLabel),
        ),
        createElement(
          "span",
          { class: "pos-sub-row" },
          platform
            ? createElement(
                "span",
                { class: "plat-badge plat-badge-mini", "data-platform": platform.key, title: platform.nombre },
                platform.sigla,
              )
            : null,
          createElement("span", { class: "pos-id" }, `#${task.id}`),
          task.anunciante ? createElement("span", { class: "pos-advertiser" }, task.anunciante) : null,
          task.notaEstado ? createElement("span", { class: "pos-hint-dot", "aria-hidden": "true" }) : null,
        ),
      ),
      createElement(
        "span",
        { class: "pos-right" },
        createElement(
          "span",
          { class: "pay-badge", "data-pay-status": payStatus },
          createIcon(badgeIcon),
          createElement("span", {}, badgeText),
        ),
        createElement("span", { class: amountClass }, amountText),
        createElement("span", { class: "pos-chevron", "aria-hidden": "true" }, createIcon("chevron")),
      ),
    );

    const metaChips = [
      platform ? { label: "Plataforma", value: platform.nombre } : null,
      task.anunciante ? { label: "Anunciante", value: task.anunciante } : null,
      task.tiempoInforme && task.tiempoInforme !== "No indicado" ? { label: "Plazo", value: task.tiempoInforme } : null,
      task.repeticion && task.repeticion !== "No indicada" ? { label: "Frecuencia", value: task.repeticion } : null,
      task.tipo ? { label: "Clave", value: task.tipo, mono: true } : null,
    ].filter(Boolean);

    const href = safeHttpUrl(task.enlace);
    const actions = createElement(
      "div",
      { class: "pos-actions" },
      href
        ? createElement(
            "a",
            {
              class: "pos-action-link",
              href,
              target: "_blank",
              rel: "noopener noreferrer",
            },
            "Abrir enlace",
            createIcon("external"),
          )
        : null,
      task.imagen
        ? createElement(
            "button",
            {
              class: "pos-action-button",
              type: "button",
              "data-shot": task.id,
              "aria-haspopup": "dialog",
            },
            createIcon("image"),
            "Ver captura",
          )
        : null,
      !isDiscarded
        ? createElement(
            "button",
            {
              class: "pos-action-button",
              type: "button",
              "data-open-checklist": task.id,
            },
            createIcon("list"),
            "Checklist",
          )
        : null,
    );

    const body = createElement(
      "div",
      { class: "pos-card-body" },
      createElement("p", { class: "pos-full-title" }, task.titulo),
      task.notaEstado
        ? createElement(
            "p",
            { class: "pos-note" },
            createIcon(payStatus === "pagada" ? "checkCircle" : "clock"),
            createElement("span", {}, task.notaEstado),
          )
        : null,
      metaChips.length > 0
        ? createElement(
            "dl",
            { class: "pos-meta-grid" },
            ...metaChips.map((chip) =>
              createElement(
                "div",
                { class: "pos-meta-chip" },
                createElement("dt", {}, chip.label),
                createElement("dd", { class: chip.mono ? "is-mono" : null }, chip.value),
              ),
            ),
          )
        : null,
      task.informe ? createElement("p", { class: "pos-report" }, task.informe) : null,
      task.pasos.length > 0
        ? createElement(
            "ol",
            { class: "pos-steps" },
            ...task.pasos.map((step) => createElement("li", {}, step)),
          )
        : null,
      actions,
    );

    const card = createElement(
      "details",
      {
        class: "pos-card",
        "data-id": task.id,
        "data-pay-status": payStatus,
        "data-plataforma": task.plataforma || null,
        "data-tanda-tone": tandaTone ? String(tandaTone) : null,
        "data-tipo": task.tipo || null,
      },
      summary,
      body,
    );
    card.style.setProperty("--i", String(index));
    return card;
  }

  function createPaySection(kind, tasks, sectionIndex) {
    const isPaid = kind === "pagada";
    const isReview = kind === "en_revision";
    const headingId = `pay-section-${kind}`;
    const totalAmount = tasks.reduce((sum, task) => sum + task.pagoNumerico, 0);
    const reviewTandaBadge = isReview && tasks.length > 0 ? formatTandaSummary(tasks.length) : "";

    let title = "Descartadas";
    let rightChip = createElement("span", { class: "pay-section-meta" }, `${tasks.length} archivadas`);
    if (isPaid) {
      title = "Pagadas";
      rightChip = createElement(
        "span",
        { class: "pay-section-total" },
        createElement("span", { class: "pay-section-total-label" }, "Total"),
        createElement("strong", {}, formatRub(totalAmount)),
      );
    } else if (isReview) {
      title = "En revisión";
      rightChip = createElement(
        "span",
        { class: "pay-section-meta" },
        totalAmount > 0 ? `${tasks.length} esperando · ${formatRub(totalAmount)} est.` : `${tasks.length} esperando pago`,
      );
    }

    const head = createElement(
      "header",
      { class: "pay-section-head" },
      createElement(
        "div",
        { class: "pay-section-title-wrap" },
        createElement("span", { class: "pay-section-dot", "aria-hidden": "true" }),
        createElement("h2", { class: "pay-section-title", id: headingId }, title),
        createElement("span", { class: "pay-section-count" }, String(tasks.length)),
        reviewTandaBadge
          ? createElement("span", { class: "pay-section-tandas" }, reviewTandaBadge)
          : null,
      ),
      rightChip,
    );

    let listContent;
    if (kind === "descartada") {
      listContent = createElement(
        "div",
        { class: "pos-list" },
        ...tasks.map((task, idx) => createPositionCard(task, idx)),
      );
    } else {
      const tandaGroups = groupTasksIntoTandas(tasks, 5);
      const tandaBlocks = [];
      let cardIndex = 0;
      for (const { tanda, tone, start, end, items } of tandaGroups) {
        const startLabel = String(start).padStart(2, "0");
        const endLabel = String(end).padStart(2, "0");
        const filledCount = items.filter((t) => !t.isPlaceholder).length;
        const isFull = filledCount === 5;
        const block = createElement(
          "div",
          { class: "tanda-subblock", "data-tanda-tone": String(tone) },
          createElement(
            "div",
            { class: "tanda-subhead" },
            createElement("span", { class: "tanda-sub-dot", "aria-hidden": "true" }),
            createElement("span", { class: "tanda-sub-label" }, `Tanda ${tanda} · ${startLabel}–${endLabel}`),
            createElement(
              "span",
              { class: `tanda-sub-count${isFull ? " is-full" : ""}` },
              `${filledCount}/5`,
            ),
          ),
          createElement(
            "div",
            { class: "pos-list" },
            ...items.map((task) => {
              const displayPos = cardIndex + 1;
              const card = task.isPlaceholder
                ? createSlotCard(task, cardIndex, { displayPos })
                : createPositionCard(task, cardIndex, { displayPos, tanda });
              cardIndex += 1;
              return card;
            }),
          ),
        );
        tandaBlocks.push(block);
      }
      listContent = createElement("div", { class: "tanda-subblocks" }, ...tandaBlocks);
    }

    const section = createElement(
      "section",
      {
        class: "pay-section",
        "data-pay-section": kind,
        "aria-labelledby": headingId,
      },
      head,
      listContent,
    );
    section.style.setProperty("--i", String(sectionIndex));
    return section;
  }

  function renderBoard({ animate = false } = {}) {
    syncControls();
    updateFilterCounts();
    updateSummary();

    const visible = getVisibleTasks();
    dom.loading.hidden = true;
    dom.loadError.hidden = true;
    dom.grid.hidden = false;
    dom.grid.setAttribute("aria-busy", "false");
    dom.grid.dataset.animate = animate ? "true" : "false";

    const fragment = document.createDocumentFragment();
    if (visible.length > 0) {
      if (state.filter === "descartada") {
        fragment.append(createPaySection("descartada", visible, 0));
      } else if (state.filter === "pagada") {
        fragment.append(createPaySection("pagada", visible, 0));
      } else if (state.filter === "en_revision") {
        fragment.append(createPaySection("en_revision", visible, 0));
      } else {
        const paid = visible.filter((task) => getPayStatus(task) === "pagada");
        const review = visible.filter((task) => getPayStatus(task) !== "pagada");
        let idx = 0;
        if (paid.length > 0) {
          fragment.append(createPaySection("pagada", paid, idx));
          idx += 1;
        }
        if (review.length > 0) {
          fragment.append(createPaySection("en_revision", review, idx));
        }
      }
    }
    dom.grid.replaceChildren(fragment);

    updateResults(visible.length);
    updateEmptyState(visible.length);
  }

  function createCaptureControl(container, task, field) {
    const evidence = state.evidence.get(evidenceKey(task.id, field.id));
    const inputId = fieldInputId(task, field);
    const describedBy = field.ayuda ? fieldHelpId(task, field) : null;

    const input = createElement("input", {
      type: "file",
      id: inputId,
      class: "capture-input sr-only",
      accept: "image/*",
      "data-capture-input": "",
      "data-task-id": task.id,
      "data-field-id": field.id,
      "aria-label": `Adjuntar captura: ${field.etiqueta}`,
      "aria-describedby": describedBy,
      "aria-required": field.requerido ? "true" : null,
    });

    let content;
    if (!evidence) {
      content = createElement(
        "div",
        { class: "capture-empty" },
        createElement(
          "label",
          { class: "upload-button", for: inputId },
          createIcon("upload"),
          "Adjuntar captura",
        ),
      );
    } else {
      const previewButton = createElement(
        "button",
        {
          class: "capture-thumb",
          type: "button",
          "data-evidence-preview": evidence.key,
          "aria-label": `Ampliar captura adjunta: ${field.etiqueta}`,
          "aria-haspopup": "dialog",
        },
        createElement("img", {
          src: evidence.dataUrl,
          alt: `Captura adjunta: ${field.etiqueta}`,
          loading: "lazy",
        }),
      );

      content = createElement(
        "div",
        { class: "capture-preview" },
        previewButton,
        createElement(
          "div",
          { class: "capture-info" },
          createElement("span", { class: "capture-name", title: evidence.name }, evidence.name),
          createElement("span", { class: "capture-size" }, formatFileSize(evidence.size)),
          createElement(
            "div",
            { class: "capture-actions" },
            createElement("label", { class: "capture-action", for: inputId }, "Cambiar"),
            createElement(
              "button",
              {
                class: "capture-remove",
                type: "button",
                "data-evidence-remove": evidence.key,
                "data-task-id": task.id,
                "data-field-id": field.id,
              },
              "Quitar",
            ),
          ),
        ),
      );
    }

    container.replaceChildren(input, content);
  }

  function createCheckField(task, field) {
    const fieldEl = createElement("div", {
      class: "check-field",
      "data-check-field": field.id,
      "data-type": field.tipo,
      "data-required": String(field.requerido),
    });
    const fieldStatus = getFieldStatus(task, field);
    if (fieldStatus.complete) fieldEl.classList.add("is-complete");

    const kind = FIELD_KINDS[field.tipo];
    const requiredLabel = field.requerido ? "Obligatorio" : "Opcional";

    fieldEl.append(
      createElement(
        "div",
        { class: "check-field-head" },
        createElement("span", { class: "field-kind" }, createIcon(kind.icon), kind.label),
        createElement("span", { class: "field-req", "data-required": String(field.requerido) }, requiredLabel),
      ),
    );

    const helpId = field.ayuda ? fieldHelpId(task, field) : null;
    const help = field.ayuda
      ? createElement("p", { class: "field-help", id: helpId }, field.ayuda)
      : null;

    if (field.tipo === "captura") {
      fieldEl.append(
        createElement("p", { class: "field-label" }, field.etiqueta),
        help,
      );
      const control = createElement("div", {
        class: "capture-control",
        "data-capture-control": "",
        "data-task-id": task.id,
        "data-field-id": field.id,
      });
      createCaptureControl(control, task, field);
      fieldEl.append(control);
      return fieldEl;
    }

    const inputId = fieldInputId(task, field);
    const errorId = fieldErrorId(task, field);
    fieldEl.append(
      createElement("label", { class: "field-label", for: inputId }, field.etiqueta),
      help,
    );

    const describedBy = [helpId, errorId].filter(Boolean).join(" ");
    const commonAttributes = {
      class: "field-input",
      id: inputId,
      "data-check-input": "",
      "data-task-id": task.id,
      "data-field-id": field.id,
      "aria-describedby": describedBy || null,
      "aria-required": field.requerido ? "true" : null,
      required: field.requerido || null,
      autocomplete: "off",
    };

    let input;
    if (field.tipo === "url") {
      input = createElement("input", {
        ...commonAttributes,
        type: "url",
        inputmode: "url",
        spellcheck: "false",
        autocapitalize: "off",
        placeholder: field.marcador || "https://...",
      });
      input.value = getFieldValue(task.id, field.id);
    } else {
      input = createElement("textarea", {
        ...commonAttributes,
        rows: "2",
        spellcheck: "true",
        placeholder: field.marcador || "",
      });
      input.value = getFieldValue(task.id, field.id);
    }

    const error = createElement(
      "p",
      { class: "field-error", id: errorId, hidden: true },
    );

    fieldEl.append(input, error);
    return fieldEl;
  }

  function createRunItem(task, index, total, open) {
    const safeId = sanitizeId(task.id);
    const orderLabel = String(task.prioridad).padStart(2, "0");
    const derived = getDerivedRunState(task);
    const checklist = getChecklist(task.id);
    const titleId = `run-title-${safeId}`;

    const stateLabel = createElement(
      "span",
      { class: "run-state-label", "data-run-state-label": "" },
      derived.label,
    );

    const summary = createElement(
      "summary",
      { class: "run-summary" },
      createElement(
        "span",
        { class: "run-number", "aria-hidden": "true" },
        createElement("span", { class: "run-number-text" }, orderLabel),
        createIcon("check"),
      ),
      createElement(
        "span",
        { class: "run-main" },
        createElement(
          "span",
          { class: "run-meta" },
          createElement("span", { class: "sr-only" }, `Paso ${task.prioridad} de ${total}. `),
          createElement(
            "span",
            { class: "run-state" },
            createElement("span", { class: "run-state-dot", "aria-hidden": "true" }),
            stateLabel,
          ),
          createElement(
            "span",
            { class: "run-id" },
            "N.º ",
            createElement("strong", {}, task.id),
          ),
          createElement("span", { class: "run-pay" }, task.pago),
          createElement("span", { class: "run-deadline" }, `Informe: ${task.tiempoInforme}`),
        ),
        createElement("span", { class: "run-title", id: titleId }, task.titulo),
        createElement(
          "span",
          { class: "run-subline" },
          createElement("span", { "data-run-steps-summary": "" }, "0 pasos"),
          createElement("span", { "data-run-checks-summary": "" }, "0 comprobaciones"),
        ),
      ),
      createElement(
        "span",
        { class: "run-side" },
        createElement("span", { class: "run-chevron", "aria-hidden": "true" }, createIcon("chevron")),
      ),
    );

    const href = safeHttpUrl(task.enlace);
    const panelActions = createElement(
      "div",
      { class: "run-panel-actions" },
      task.imagen
        ? createElement(
            "button",
            { class: "run-panel-link", type: "button", "data-run-reference": task.id },
            createIcon("image"),
            "Ver captura de referencia",
          )
        : null,
      href
        ? createElement(
            "a",
            {
              class: "run-panel-link",
              href,
              target: "_blank",
              rel: "noopener noreferrer",
            },
            "Abrir recurso",
            createIcon("external"),
          )
        : null,
    );

    const panelHead = createElement(
      "div",
      { class: "run-panel-head" },
      createElement(
        "p",
        { class: "run-panel-note" },
        createIcon("checkCircle"),
        "Marca todos los pasos y completa las comprobaciones obligatorias antes de cerrar la tarea.",
      ),
      panelActions,
    );

    const stepList = createElement(
      "ul",
      { class: "step-checks" },
      ...task.pasos.map((step, stepIndex) => {
        const input = createElement("input", {
          type: "checkbox",
          "data-step-input": "",
          "data-task-id": task.id,
          "data-step-index": String(stepIndex),
          checked: checklist.pasos[stepIndex] || null,
        });
        return createElement(
          "li",
          {},
          createElement(
            "label",
            { class: "step-check" },
            input,
            createElement("span", { class: "step-box", "aria-hidden": "true" }, createIcon("check")),
            createElement("span", { class: "step-text" }, step),
          ),
        );
      }),
    );

    const steps = createElement(
      "div",
      { class: "run-steps" },
      createElement(
        "h3",
        { class: "run-section-title" },
        createElement("span", {}, "Pasos"),
        createElement("span", { class: "run-section-count", "data-run-step-counter": "" }, "0/0"),
      ),
      stepList,
    );

    const fields = createElement(
      "div",
      { class: "run-fields" },
      createElement(
        "h3",
        { class: "run-section-title" },
        createElement("span", {}, "Comprobación de entrega"),
        createElement("span", { class: "run-section-count", "data-run-check-counter": "" }, "0/0"),
      ),
      createElement(
        "div",
        { class: "check-fields" },
        ...task.comprobaciones.map((field) => createCheckField(task, field)),
      ),
    );

    const grid = createElement("div", { class: "run-panel-grid" }, steps, fields);

    const requirement = createElement("p", {
      class: "run-requirement",
      "data-run-requirement": "",
      "aria-live": "polite",
    });

    const markButton = createElement(
      "button",
      { class: "mark-button", type: "button", "data-run-done": task.id },
      createIcon("check"),
      createElement("span", { class: "mark-button-label" }, "Marcar como hecha"),
    );

    const footer = createElement(
      "div",
      { class: "run-footer" },
      requirement,
      createElement("div", { class: "run-actions" }, markButton),
    );

    const panel = createElement(
      "div",
      { class: "run-panel", id: `run-panel-${safeId}` },
      panelHead,
      grid,
      footer,
    );

    const details = createElement(
      "details",
      {
        class: "run-item",
        id: `run-item-${safeId}`,
        "data-id": task.id,
        "aria-labelledby": titleId,
      },
      summary,
      panel,
    );
    details.open = open;

    const entry = createElement("li", { class: "runbook-entry" }, details);
    entry.style.setProperty("--i", String(index));
    return entry;
  }

  function refreshRunbookOverview() {
    const total = getActiveTasks().length;
    const allSlots = getBoardSlots().length;
    const pendingSlots = getPendingSlots().length;
    const done = getActiveTasks().filter((task) => state.statuses.get(task.id) === STATUS.DONE).length;
    const next = getNextTask();
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    const pendingWord = pendingSlots === 1 ? "espacio pendiente" : "espacios pendientes";

    dom.checklistIntro.textContent = total === 0
      ? `No hay tareas activas. ${pendingSlots} ${pendingWord} esperan una nueva selección.`
      : `${total} de ${allSlots} seleccionadas · ${pendingSlots} ${pendingWord}. Marca cada paso, adjunta tu evidencia y cierra cada tarea solo cuando la comprobación esté completa.`;
    dom.runbookConsole.classList.toggle("is-complete", done === total && total > 0);
    dom.runbookDone.textContent = String(done);
    dom.runbookTotal.textContent = String(total);
    dom.runbookMeter.setAttribute("aria-valuemax", String(total));
    dom.runbookMeter.setAttribute("aria-valuenow", String(done));
    dom.runbookMeterFill.style.width = `${percent}%`;

    if (next) {
      dom.nextRun.disabled = false;
      dom.nextRunKicker.textContent = "Siguiente en la ruta";
      dom.nextRunTitle.textContent = `#${next.id} · ${next.titulo}`;
      dom.nextRunMeta.textContent = `${next.pago} · ${next.tiempoInforme} para informar · tarea ${String(next.prioridad).padStart(2, "0")} de ${total}`;
      dom.nextRun.removeAttribute("aria-label");
    } else if (total > 0) {
      dom.nextRun.disabled = true;
      dom.nextRunKicker.textContent = "Ruta activa completada";
      dom.nextRunTitle.textContent = total === 1
        ? "La tarea activa está hecha."
        : `Las ${total} tareas activas están hechas.`;
      dom.nextRunMeta.textContent = pendingSlots > 0
        ? `Quedan ${pendingSlots} ${pendingWord} en la biblioteca.`
        : "Puedes revisar cualquier checklist o reabrir una tarea si necesitas ajustar algo.";
    } else {
      dom.nextRun.disabled = true;
      dom.nextRunKicker.textContent = "Sin tareas activas";
      dom.nextRunTitle.textContent = pendingSlots > 0 ? "Los espacios están pendientes." : "No hay tareas activas.";
      dom.nextRunMeta.textContent = pendingSlots > 0
        ? `Asigna una tarea a uno de los ${pendingSlots} ${pendingWord} para empezar.`
        : "Añade una tarea para empezar la ruta.";
    }

    if (total === 0) {
      dom.runbookNote.textContent = pendingSlots > 0
        ? `Sin tareas activas. ${pendingSlots} ${pendingWord} esperan una nueva selección.`
        : "Añade una tarea para empezar la ruta.";
    } else if (done === 0) {
      dom.runbookNote.textContent = `${total} ${total === 1 ? "tarea seleccionada" : "tareas seleccionadas"} · ${pendingSlots} ${pendingWord}.`;
    } else if (done === total) {
      dom.runbookNote.textContent = pendingSlots > 0
        ? `Ruta activa completada. Quedan ${pendingSlots} ${pendingWord}.`
        : "Ruta completada. Todo queda guardado en este navegador.";
    } else {
      const remaining = total - done;
      dom.runbookNote.textContent = `Quedan ${remaining} ${remaining === 1 ? "tarea por cerrar" : "tareas por cerrar"}.`;
    }
  }

  function getMissingParts(progress) {
    const parts = [];
    const missingSteps = progress.stepsTotal - progress.stepsDone;
    const missingFields = progress.requiredTotal - progress.requiredDone;
    if (missingSteps > 0) parts.push(`${missingSteps} ${missingSteps === 1 ? "paso" : "pasos"}`);
    if (missingFields > 0) {
      parts.push(`${missingFields} ${missingFields === 1 ? "comprobación obligatoria" : "comprobaciones obligatorias"}`);
    }
    return parts;
  }

  function refreshRunItem(item, task) {
    if (!item) return;
    const derived = getDerivedRunState(task);
    const progress = derived.progress;
    const isDone = state.statuses.get(task.id) === STATUS.DONE;

    item.dataset.runStatus = derived.status;

    const stateLabel = item.querySelector("[data-run-state-label]");
    if (stateLabel) stateLabel.textContent = derived.label;

    item.querySelectorAll("[data-run-steps-summary]").forEach((node) => {
      node.textContent = `${progress.stepsDone}/${progress.stepsTotal} pasos`;
    });
    item.querySelectorAll("[data-run-checks-summary]").forEach((node) => {
      node.textContent = `${progress.requiredDone}/${progress.requiredTotal} comprobaciones`;
    });

    const stepCounter = item.querySelector("[data-run-step-counter]");
    if (stepCounter) stepCounter.textContent = `${progress.stepsDone}/${progress.stepsTotal}`;
    const checkCounter = item.querySelector("[data-run-check-counter]");
    if (checkCounter) checkCounter.textContent = `${progress.requiredDone}/${progress.requiredTotal}`;

    const requirement = item.querySelector("[data-run-requirement]");
    if (requirement) {
      if (isDone) {
        requirement.textContent = task.notaEstado
          ? `Tarea cerrada · ${task.notaEstado}`
          : "Tarea cerrada. Puedes reabrirla cuando quieras conservando el checklist y las evidencias.";
      } else if (progress.complete) {
        requirement.textContent = "Todo listo. Marca la tarea como hecha cuando hayas enviado el informe.";
      } else {
        requirement.textContent = `Para cerrar, completa ${getMissingParts(progress).join(" y ")}.`;
      }
    }

    const markButton = item.querySelector("[data-run-done]");
    if (markButton) {
      markButton.disabled = !isDone && !progress.complete;
      const label = markButton.querySelector(".mark-button-label");
      if (label) label.textContent = isDone ? "Reabrir tarea" : "Marcar como hecha";
      replaceButtonIcon(markButton, isDone ? "undo" : "check");
    }
  }

  function renderChecklist({ animate = false, openIds = null, focusId = null, scroll = false } = {}) {
    const tasks = getRunTasks();
    const total = tasks.length;
    const currentOpen = openIds
      ? new Set(openIds)
      : new Set(
          Array.from(dom.runbookList.querySelectorAll(".run-item[open]")).map(
            (item) => item.dataset.id,
          ),
        );

    if (currentOpen.size === 0) {
      const next = getNextTask();
      if (next) currentOpen.add(next.id);
    }

    dom.runbookList.dataset.animate = animate ? "true" : "false";
    const fragment = document.createDocumentFragment();
    tasks.forEach((task, index) => {
      fragment.append(createRunItem(task, index, total, currentOpen.has(task.id)));
    });
    dom.runbookList.replaceChildren(fragment);

    tasks.forEach((task) => {
      const item = findRunItem(task.id);
      refreshRunItem(item, task);
    });
    refreshRunbookOverview();

    if (focusId) {
      const item = findRunItem(focusId);
      const summary = item?.querySelector("summary");
      if (summary) focusAndReveal(summary, { scroll });
    }
  }

  function findRunItem(taskId) {
    return (
      Array.from(dom.runbookList.querySelectorAll(".run-item")).find(
        (item) => item.dataset.id === taskId,
      ) || null
    );
  }

  function findCheckField(taskId, fieldId) {
    const item = findRunItem(taskId);
    if (!item) return null;
    return (
      Array.from(item.querySelectorAll("[data-check-field]")).find(
        (fieldEl) => fieldEl.dataset.checkField === fieldId,
      ) || null
    );
  }

  function getOpenRunIds() {
    return new Set(
      Array.from(dom.runbookList.querySelectorAll(".run-item[open]")).map((item) => item.dataset.id),
    );
  }

  function focusAndReveal(element, { scroll = true, block = "center" } = {}) {
    element.focus({ preventScroll: true });
    if (scroll) {
      element.scrollIntoView({
        block,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }
  }

  function refreshFieldUi(fieldEl, task, field, options = {}) {
    if (!fieldEl) return;
    const showError = options.showError ?? fieldEl.dataset.touched === "true";
    const fieldStatus = getFieldStatus(task, field);
    const input = fieldEl.querySelector(".field-input");
    const errorEl = fieldEl.querySelector(".field-error");
    const rawValue = field.tipo === "captura" ? "" : getFieldValue(task.id, field.id).trim();

    let errorMessage = "";
    if (field.tipo === "url") {
      if (!rawValue) {
        if (field.requerido && showError) errorMessage = "Este enlace es obligatorio.";
      } else if (fieldStatus.invalid) {
        errorMessage = "Escribe una URL válida, por ejemplo https://ejemplo.com.";
      }
    } else if (field.tipo === "respuesta") {
      if (!rawValue && field.requerido && showError) {
        errorMessage = "Escribe la respuesta que vas a enviar.";
      }
    }

    fieldEl.classList.toggle("is-complete", fieldStatus.complete);
    fieldEl.classList.toggle("is-invalid", Boolean(errorMessage));

    if (errorEl) {
      errorEl.textContent = errorMessage;
      errorEl.hidden = !errorMessage;
    }
    if (input) {
      if (errorMessage) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  function refreshTaskControls(taskId) {
    const task = getTask(taskId);
    const item = findRunItem(taskId);
    if (!task || !item) return;
    refreshRunItem(item, task);
    refreshRunbookOverview();
  }

  async function handleCaptureUpload(input) {
    const taskId = input.dataset.taskId;
    const fieldId = input.dataset.fieldId;
    const task = getTask(taskId);
    const field = task?.comprobaciones.find((item) => item.id === fieldId);
    const file = input.files && input.files[0];
    if (!task || !field || !file) return;

    if (!file.type.startsWith("image/")) {
      input.value = "";
      showToast("La evidencia debe ser una imagen (PNG, JPG, WebP...).");
      return;
    }
    if (file.size > MAX_EVIDENCE_BYTES) {
      input.value = "";
      showToast("La captura supera los 12 MB. Prueba con una imagen más ligera.");
      return;
    }

    let dataUrl;
    try {
      dataUrl = await readFileAsDataUrl(file);
    } catch (error) {
      console.warn("No se pudo leer la captura.", error);
      input.value = "";
      showToast("No se pudo leer esa captura. Inténtalo de nuevo.");
      return;
    }

    const key = evidenceKey(taskId, fieldId);
    const record = {
      key,
      taskId,
      fieldId,
      name: file.name || "captura",
      type: file.type,
      size: file.size,
      dataUrl,
      updatedAt: new Date().toISOString(),
    };
    const saved = await putEvidence(record);
    state.evidence.set(key, record);

    const fieldEl = findCheckField(taskId, fieldId);
    const control = fieldEl?.querySelector("[data-capture-control]");
    if (fieldEl && control) {
      createCaptureControl(control, task, field);
      fieldEl.dataset.touched = "true";
      refreshFieldUi(fieldEl, task, field);
      const preview = control.querySelector("[data-evidence-preview]");
      if (preview) preview.focus({ preventScroll: true });
    }
    refreshTaskControls(taskId);

    if (!saved) {
      showToast("La captura se ve en esta sesión, pero no se pudo guardar en este navegador.");
    }
  }

  async function handleCaptureRemove(button) {
    const key = button.dataset.evidenceRemove;
    const taskId = button.dataset.taskId;
    const fieldId = button.dataset.fieldId;
    const record = state.evidence.get(key);
    if (!record) return;

    const saved = await deleteEvidence(key);
    state.evidence.delete(key);

    const task = getTask(taskId);
    const field = task?.comprobaciones.find((item) => item.id === fieldId);
    if (task && field) {
      const fieldEl = findCheckField(taskId, fieldId);
      const control = fieldEl?.querySelector("[data-capture-control]");
      if (fieldEl && control) {
        createCaptureControl(control, task, field);
        refreshFieldUi(fieldEl, task, field);
        const newInput = control.querySelector("[data-capture-input]");
        if (newInput) newInput.focus({ preventScroll: true });
      }
    }
    refreshTaskControls(taskId);

    if (!saved) {
      showToast("La captura se quitó de la vista, pero no se pudo eliminar del almacenamiento.");
    }
  }

  function updateFieldFromInput(input) {
    const taskId = input.dataset.taskId;
    const fieldId = input.dataset.fieldId;
    const task = getTask(taskId);
    const field = task?.comprobaciones.find((item) => item.id === fieldId);
    if (!task || !field) return;

    setFieldValue(taskId, fieldId, input.value);
    persistChecklists();

    const fieldEl = input.closest("[data-check-field]");
    refreshFieldUi(fieldEl, task, field);
    refreshTaskControls(taskId);
  }

  function normalizeUrlInput(input) {
    const taskId = input.dataset.taskId;
    const fieldId = input.dataset.fieldId;
    const task = getTask(taskId);
    const field = task?.comprobaciones.find((item) => item.id === fieldId);
    if (!task || !field || field.tipo !== "url") return;

    const normalized = normalizeUserUrl(input.value);
    if (normalized) {
      input.value = normalized;
      setFieldValue(taskId, fieldId, normalized);
      persistChecklists();
    }
  }

  function completeTask(id) {
    const task = getTask(id);
    if (!task) return;
    const currentStatus = state.statuses.get(id) ?? STATUS.SELECTED;
    const progress = getTaskProgress(task);
    const isCurrentlyDone = currentStatus === STATUS.DONE;

    if (!isCurrentlyDone && !progress.complete) {
      refreshTaskControls(id);
      return;
    }

    const openBefore = getOpenRunIds();
    const previousStatus = currentStatus;
    const nextStatus = isCurrentlyDone ? STATUS.SELECTED : STATUS.DONE;

    state.statuses.set(id, nextStatus);
    const persisted = persistStatuses();

    const openAfter = new Set(openBefore);
    openAfter.add(id);
    let focusId = id;
    let scroll = true;
    let message;

    if (nextStatus === STATUS.DONE) {
      const next = getNextTask();
      if (next) {
        openAfter.delete(id);
        openAfter.add(next.id);
        focusId = next.id;
        message = `Tarea #${id} completada. Siguiente: #${next.id}.`;
      } else {
        const activeTotal = getActiveTasks().length;
        const pendingSlots = getPendingSlots().length;
        if (pendingSlots > 0) {
          message = `Ruta activa completada. Quedan ${pendingSlots} ${pendingSlots === 1 ? "espacio pendiente" : "espacios pendientes"}.`;
        } else if (activeTotal === 1) {
          message = "¡Ruta completada! La tarea activa está marcada como hecha.";
        } else {
          message = `¡Ruta completada! Las ${activeTotal} tareas están marcadas como hechas.`;
        }
      }
    } else {
      message = `Tarea #${id} reabierta. Conservas el checklist y las evidencias.`;
    }

    if (!persisted) {
      message = "El avance cambió, pero no se pudo guardar en este navegador.";
    }

    renderBoard({ animate: false });
    renderChecklist({ animate: false, openIds: openAfter, focusId, scroll });
    showToast(message, {
      undo: { id, previousStatus, openIds: [...openBefore] },
    });
  }

  function undoLastChange() {
    if (!state.undo) return;
    const { id, previousStatus, openIds } = state.undo;
    if (!getTask(id)) return;

    state.statuses.set(id, previousStatus);
    const persisted = persistStatuses();
    const openAfter = new Set(openIds && openIds.length > 0 ? openIds : [id]);
    openAfter.add(id);

    renderBoard({ animate: false });
    renderChecklist({ animate: false, openIds: openAfter, focusId: id, scroll: true });
    showToast(
      persisted ? "Cambio deshecho." : "Cambio deshecho solo en esta vista; no se pudo guardar.",
    );
  }

  function showToast(message, { undo = null } = {}) {
    window.clearTimeout(state.toastTimer);
    state.undo = undo;
    dom.toastMessage.textContent = message;
    dom.toastAction.hidden = !undo;
    dom.toast.hidden = false;

    dom.toast.style.animation = "none";
    void dom.toast.offsetWidth;
    dom.toast.style.animation = "";

    state.toastTimer = window.setTimeout(hideToast, 6000);
  }

  function hideToast() {
    window.clearTimeout(state.toastTimer);
    state.toastTimer = null;
    state.undo = null;
    dom.toast.hidden = true;
  }

  function setFilter(filter) {
    if (!FILTER_VALUES.includes(filter) || state.filter === filter) return;
    state.filter = filter;
    renderBoard({ animate: true });
  }

  function handleEmptyAction() {
    if (state.emptyAction === "reload") {
      loadTasks();
      return;
    }
    if (state.emptyAction === "type-todos") {
      state.typeFilter = TYPE_ALL;
      renderBoard({ animate: true });
      dom.typeFilter.focus();
      return;
    }
    if (state.emptyAction === "platform-todas") {
      state.platformFilter = PLATFORM_ALL;
      renderBoard({ animate: true });
      return;
    }
    if (typeof state.emptyAction !== "string" || !state.emptyAction.startsWith("filter-")) return;
    const nextFilter = state.emptyAction.replace("filter-", "");
    if (!FILTER_VALUES.includes(nextFilter)) return;
    state.filter = nextFilter;
    renderBoard({ animate: true });
    const control = dom.filterButtons.find((button) => button.dataset.filter === nextFilter);
    if (control) control.focus();
  }

  function openDialog({ eyebrow, title, src, alt, meta, href, trigger }) {
    state.lightboxTrigger = trigger || null;
    dom.dialogEyebrow.textContent = eyebrow;
    dom.dialogTitle.textContent = title;
    dom.dialogImage.src = src;
    dom.dialogImage.alt = alt;
    dom.dialogMeta.textContent = meta;

    if (href) {
      dom.dialogLink.href = href;
      dom.dialogLink.hidden = false;
    } else {
      dom.dialogLink.removeAttribute("href");
      dom.dialogLink.hidden = true;
    }

    dom.dialogScroll.scrollTop = 0;
    document.body.classList.add("modal-open");
    if (!dom.dialog.open) dom.dialog.showModal();
  }

  function openReference(taskId, trigger) {
    const task = getTask(taskId);
    if (!task || !task.imagen) return;
    const label = task.isDiscarded
      ? discardStatusLabel(task.estado)
      : state.statuses.get(taskId) === STATUS.DONE
        ? STATUS_LABEL[STATUS.DONE]
        : STATUS_LABEL[STATUS.SELECTED];
    openDialog({
      eyebrow: "Captura original",
      title: task.titulo,
      src: task.imagen,
      alt: `Captura original de la tarea ${task.id}: ${task.titulo}`,
      meta: `Tarea N.º ${task.id} · Referencia · ${label}`,
      href: task.isDiscarded ? null : safeHttpUrl(task.enlace),
      trigger,
    });
  }

  function openEvidence(record, trigger) {
    if (!record) return;
    const task = getTask(record.taskId);
    const field = task?.comprobaciones.find((item) => item.id === record.fieldId);
    openDialog({
      eyebrow: "Tu captura",
      title: field?.etiqueta || "Evidencia adjunta",
      src: record.dataUrl,
      alt: `Captura adjunta: ${field?.etiqueta || "evidencia"} de la tarea ${record.taskId}`,
      meta: `Tarea N.º ${record.taskId} · ${record.name || "captura"}`,
      href: null,
      trigger,
    });
  }

  function closeLightbox() {
    document.body.classList.remove("modal-open");
    if (dom.dialog.open) dom.dialog.close();
  }

  function openChecklistTask(taskId) {
    const item = findRunItem(taskId);
    if (!item) return;
    item.open = true;
    const summary = item.querySelector("summary");
    if (summary) focusAndReveal(summary, { scroll: true, block: "center" });
  }

  function handleGridClick(event) {
    if (!(event.target instanceof Element)) return;
    const toggleButton = event.target.closest("[data-toggle-tanda]");
    if (toggleButton) {
      const tanda = Number(toggleButton.dataset.toggleTanda);
      if (Number.isInteger(tanda) && tanda > 0) {
        if (state.expandedTandas.has(tanda)) state.expandedTandas.delete(tanda);
        else state.expandedTandas.add(tanda);
        renderBoard({ animate: false });
        const nextToggle = dom.grid.querySelector(`[data-toggle-tanda="${tanda}"]`);
        if (nextToggle instanceof HTMLElement) nextToggle.focus({ preventScroll: true });
      }
      return;
    }
    const checklistButton = event.target.closest("[data-open-checklist]");
    if (checklistButton) {
      openChecklistTask(checklistButton.dataset.openChecklist);
      return;
    }
    const shotButton = event.target.closest("[data-shot]");
    if (shotButton) openReference(shotButton.dataset.shot, shotButton);
  }

  function handleRunbookClick(event) {
    if (!(event.target instanceof Element)) return;

    const doneButton = event.target.closest("[data-run-done]");
    if (doneButton) {
      completeTask(doneButton.dataset.runDone);
      return;
    }

    const referenceButton = event.target.closest("[data-run-reference]");
    if (referenceButton) {
      openReference(referenceButton.dataset.runReference, referenceButton);
      return;
    }

    const previewButton = event.target.closest("[data-evidence-preview]");
    if (previewButton) {
      const record = state.evidence.get(previewButton.dataset.evidencePreview);
      openEvidence(record, previewButton);
      return;
    }

    const removeButton = event.target.closest("[data-evidence-remove]");
    if (removeButton) {
      handleCaptureRemove(removeButton);
    }
  }

  function handleRunbookChange(event) {
    if (!(event.target instanceof Element)) return;
    const target = event.target;

    if (target.matches("[data-step-input]")) {
      const task = getTask(target.dataset.taskId);
      if (!task) return;
      const checklist = getChecklist(task.id);
      const index = Number(target.dataset.stepIndex);
      if (!Number.isInteger(index) || index < 0 || index >= checklist.pasos.length) return;
      checklist.pasos[index] = target.checked;
      persistChecklists();
      refreshTaskControls(task.id);
      return;
    }

    if (target.matches("[data-capture-input]")) {
      handleCaptureUpload(target);
    }
  }

  function handleRunbookInput(event) {
    if (!(event.target instanceof Element)) return;
    if (event.target.matches("[data-check-input]")) {
      updateFieldFromInput(event.target);
    }
  }

  function handleRunbookFocusOut(event) {
    if (!(event.target instanceof Element)) return;
    if (!event.target.matches("[data-check-input]")) return;

    const taskId = event.target.dataset.taskId;
    const fieldId = event.target.dataset.fieldId;
    const task = getTask(taskId);
    const field = task?.comprobaciones.find((item) => item.id === fieldId);
    if (!task || !field) return;

    if (field.tipo === "url") normalizeUrlInput(event.target);
    const fieldEl = event.target.closest("[data-check-field]");
    if (fieldEl) {
      fieldEl.dataset.touched = "true";
      refreshFieldUi(fieldEl, task, field, { showError: true });
      refreshTaskControls(taskId);
    }
  }

  function handleNextRun() {
    const next = getNextTask();
    if (next) openChecklistTask(next.id);
  }

  function handleStorageChange(event) {
    if (!state.loaded) return;

    if (event.key === ESTADO_KEY) {
      let incoming = {};
      try {
        incoming = event.newValue ? normalizeStoredStatuses(JSON.parse(event.newValue)) : {};
      } catch (error) {
        console.warn("Se ignoró un avance guardado con formato inválido.", error);
        return;
      }
      const openBefore = getOpenRunIds();
      const activeTasks = getActiveTasks();
      state.statuses = new Map(
        activeTasks.map((task) => [task.id, resolveTaskStatus(task, incoming)]),
      );
      renderBoard({ animate: false });
      renderChecklist({ animate: false, openIds: openBefore });
      showToast("Se actualizó el avance desde otra pestaña.");
      return;
    }

    if (event.key === CHECKLIST_KEY) {
      const openBefore = getOpenRunIds();
      let incoming = null;
      try {
        incoming = event.newValue ? JSON.parse(event.newValue) : {};
      } catch (error) {
        console.warn("Se ignoró un checklist guardado con formato inválido.", error);
        return;
      }
      state.checklists = normalizeStoredChecklists(incoming, getActiveTasks());
      renderChecklist({ animate: false, openIds: openBefore });
      showToast("Se actualizó el checklist desde otra pestaña.");
    }
  }

  function showLoading() {
    dom.loadError.hidden = true;
    dom.empty.hidden = true;
    dom.loading.hidden = false;
    dom.grid.hidden = true;
    dom.grid.setAttribute("aria-busy", "true");
    dom.grid.replaceChildren();
    dom.results.textContent = "Cargando tareas…";
    dom.resetView.hidden = true;
    dom.runbook.hidden = true;
  }

  function showLoadError(error) {
    console.error("No se pudo cargar la bitácora.", error);
    dom.loading.hidden = true;
    dom.empty.hidden = true;
    dom.grid.hidden = true;
    dom.grid.setAttribute("aria-busy", "false");
    dom.grid.replaceChildren();
    dom.loadError.hidden = false;
    dom.results.textContent = "No se pudo cargar la bitácora.";
    dom.resetView.hidden = true;
    dom.runbook.hidden = true;
  }

  async function loadTasks() {
    if (state.loading) return;
    state.loading = true;
    state.loaded = false;
    showLoading();
    void loadPrompt();

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    const evidencePromise = loadEvidence();

    try {
      const [tasksRes, platformsRes] = await Promise.all([
        fetch(DATA_URL, { cache: "no-store", signal: controller.signal }),
        fetch(PLATFORMS_URL, { cache: "no-store", signal: controller.signal }).catch(() => null),
      ]);
      if (!tasksRes.ok) throw new Error(`El servidor respondió con HTTP ${tasksRes.status}.`);
      const payload = await tasksRes.json();
      const platformsPayload = platformsRes && platformsRes.ok ? await platformsRes.json().catch(() => null) : null;
      const tasks = normalizeTasks(payload);
      const activeTasks = tasks.filter((task) => !task.isPlaceholder && !task.isDiscarded);
      const [storedStatuses, evidence] = await Promise.all([Promise.resolve(readStoredStatuses()), evidencePromise]);

      state.tasks = tasks;
      state.platforms = normalizePlatforms(platformsPayload);
      state.statuses = new Map(activeTasks.map((task) => [task.id, resolveTaskStatus(task, storedStatuses)]));
      state.checklists = readStoredChecklists(activeTasks);
      state.evidence = evidence;
      state.filter = "todas";
      state.platformFilter = PLATFORM_ALL;
      state.typeFilter = TYPE_ALL;
      state.sort = "posicion";
      state.loaded = true;
      state.loading = false;
      renderPlatformControls();
      syncTypeFilterOptions();

      dom.runbook.hidden = activeTasks.length === 0;
      renderBoard({ animate: true });
      if (activeTasks.length > 0) renderChecklist({ animate: true });
    } catch (error) {
      state.loaded = false;
      state.loading = false;
      showLoadError(error);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function bindEvents() {
    dom.results.tabIndex = -1;
    dom.grid.addEventListener("click", handleGridClick);
    dom.runbookList.addEventListener("click", handleRunbookClick);
    dom.runbookList.addEventListener("change", handleRunbookChange);
    dom.runbookList.addEventListener("input", handleRunbookInput);
    dom.runbookList.addEventListener("focusout", handleRunbookFocusOut);
    dom.nextRun.addEventListener("click", handleNextRun);
    dom.promptCopy.addEventListener("click", handleCopyPrompt);
    dom.retryLoad.addEventListener("click", loadTasks);
    dom.resetView.addEventListener("click", () => {
      state.filter = "todas";
      state.platformFilter = PLATFORM_ALL;
      state.typeFilter = TYPE_ALL;
      state.sort = "posicion";
      renderBoard({ animate: true });
      const control = dom.filterButtons.find((button) => button.dataset.filter === "todas");
      if (control) control.focus();
    });
    if (dom.platformFilterGroup) {
      dom.platformFilterGroup.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) return;
        const btn = event.target.closest("[data-platform-filter]");
        if (!btn) return;
        const next = btn.dataset.platformFilter || PLATFORM_ALL;
        if (state.platformFilter === next) return;
        state.platformFilter = next;
        renderBoard({ animate: true });
      });
    }
    if (dom.platformCards) {
      dom.platformCards.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) return;
        const card = event.target.closest("[data-platform-card]");
        if (!card) return;
        const key = card.dataset.platformCard || PLATFORM_ALL;
        state.platformFilter = state.platformFilter === key ? PLATFORM_ALL : key;
        renderBoard({ animate: true });
      });
    }
    dom.emptyAction.addEventListener("click", handleEmptyAction);
    dom.sortOrder.addEventListener("change", () => {
      if (!Object.hasOwn(SORT_COPY, dom.sortOrder.value)) return;
      state.sort = dom.sortOrder.value;
      renderBoard({ animate: true });
    });
    dom.typeFilter.addEventListener("change", () => {
      const value = dom.typeFilter.value;
      if (value !== TYPE_ALL && !getTypeOptions().some((option) => option.value === value)) return;
      state.typeFilter = value;
      renderBoard({ animate: true });
    });
    for (const button of dom.filterButtons) {
      button.addEventListener("click", () => setFilter(button.dataset.filter));
    }
    dom.toastAction.addEventListener("click", undoLastChange);
    dom.toastClose.addEventListener("click", hideToast);
    dom.dialogClose.addEventListener("click", closeLightbox);
    dom.dialog.addEventListener("click", (event) => {
      if (event.target === dom.dialog) closeLightbox();
    });
    dom.dialog.addEventListener("cancel", () => {
      document.body.classList.remove("modal-open");
    });
    dom.dialog.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      const trigger = state.lightboxTrigger;
      state.lightboxTrigger = null;
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    });
    window.addEventListener("storage", handleStorageChange);
  }

  bindEvents();
  loadTasks();
})();
