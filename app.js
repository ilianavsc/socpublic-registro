(() => {
  "use strict";

  const DATA_URL = "data/tasks.json";
  const STORAGE_KEY = "socpublic-registro:estado:v1";
  const STATUS = Object.freeze({
    SELECTED: "seleccionada",
    DONE: "hecha",
  });
  const STATUS_LABEL = Object.freeze({
    seleccionada: "Seleccionada",
    hecha: "Hecha",
  });
  const SORT_COPY = Object.freeze({
    "pago-desc": "de mayor a menor pago",
    "pago-asc": "de menor a mayor pago",
  });
  const FILTER_VALUES = ["todas", "seleccionada", "hecha"];

  // Dimensiones de las capturas para reservar su espacio antes de que carguen.
  const IMAGE_SIZES = Object.freeze({
    "3032318": [1181, 1069],
    "2943172": [1180, 1189],
    "3090986": [1173, 1062],
    "2553644": [1182, 1243],
    "2472355": [1176, 1384],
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
    sortOrder: document.getElementById("sort-order"),
    progressRing: document.getElementById("progress-ring"),
    progressCount: document.getElementById("progress-count"),
    progressDenominator: document.querySelector(".progress-ring-inner span"),
    progressBar: document.getElementById("progress-bar"),
    progressTitle: document.getElementById("progress-title"),
    progressDetail: document.getElementById("progress-detail"),
    statDone: document.getElementById("stat-done"),
    statEarned: document.getElementById("stat-earned"),
    statPending: document.getElementById("stat-pending"),
    dialog: document.getElementById("shot-dialog"),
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
    statuses: new Map(),
    filter: "todas",
    sort: "pago-desc",
    loaded: false,
    loading: false,
    emptyAction: null,
    toastTimer: null,
    undo: null,
    lightboxTrigger: null,
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rubFormatter = new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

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
    return `${rubFormatter.format(amount)} ₽`;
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

  function normalizeStatus(value) {
    return value === STATUS.DONE ? STATUS.DONE : STATUS.SELECTED;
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
      "imagen",
    ];

    return payload.map((raw, index) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        throw new TypeError(`La tarea en la posición ${index + 1} no es un objeto válido.`);
      }

      const id = raw.id === null || raw.id === undefined ? "" : String(raw.id).trim();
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

      return {
        id,
        titulo: String(raw.titulo),
        pago: String(raw.pago),
        estado: normalizeStatus(raw.estado),
        tiempoInforme: String(raw.tiempo_informe),
        repeticion: String(raw.repeticion),
        enlace: String(raw.enlace),
        pasos: raw.pasos.map(String),
        informe: String(raw.informe),
        imagen: String(raw.imagen),
        pagoNumerico: parseRub(raw.pago),
        orden: index,
      };
    });
  }

  function normalizeStoredStatuses(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const clean = {};
    for (const [id, status] of Object.entries(value)) {
      if (status === STATUS.DONE || status === STATUS.SELECTED) clean[String(id)] = status;
    }
    return clean;
  }

  function readStoredStatuses() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? normalizeStoredStatuses(JSON.parse(raw)) : {};
    } catch (error) {
      console.warn("No se pudo leer el avance guardado.", error);
      return {};
    }
  }

  function persistStatuses() {
    try {
      const snapshot = Object.fromEntries(state.statuses);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      return true;
    } catch (error) {
      console.warn("No se pudo guardar el avance en localStorage.", error);
      return false;
    }
  }

  function getTask(id) {
    return state.tasks.find((task) => task.id === id) || null;
  }

  function getCounts() {
    const counts = { todas: state.tasks.length, seleccionada: 0, hecha: 0 };
    for (const task of state.tasks) {
      const status = state.statuses.get(task.id);
      if (status === STATUS.DONE) counts.hecha += 1;
      else counts.seleccionada += 1;
    }
    return counts;
  }

  function getVisibleTasks() {
    const visible = state.tasks.filter(
      (task) => state.filter === "todas" || state.statuses.get(task.id) === state.filter,
    );
    const direction = state.sort === "pago-asc" ? 1 : -1;
    return visible.sort(
      (a, b) => direction * (a.pagoNumerico - b.pagoNumerico) || a.orden - b.orden,
    );
  }

  function syncControls() {
    for (const button of dom.filterButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === state.filter));
    }
    dom.sortOrder.value = state.sort;
  }

  function updateFilterCounts() {
    const counts = getCounts();
    for (const node of document.querySelectorAll("[data-count]")) {
      node.textContent = String(counts[node.dataset.count] ?? 0);
    }
  }

  function updateSummary() {
    const total = state.tasks.length;
    const doneTasks = state.tasks.filter((task) => state.statuses.get(task.id) === STATUS.DONE);
    const pendingTasks = state.tasks.filter((task) => state.statuses.get(task.id) !== STATUS.DONE);
    const done = doneTasks.length;
    const earned = doneTasks.reduce((sum, task) => sum + task.pagoNumerico, 0);
    const pending = pendingTasks.reduce((sum, task) => sum + task.pagoNumerico, 0);
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    dom.progressRing.style.setProperty("--progress", String(percent));
    dom.progressRing.setAttribute("aria-label", `${done} de ${total} tareas completadas`);
    dom.progressCount.textContent = String(done);
    dom.progressDenominator.textContent = `/ ${total}`;
    dom.progressBar.style.width = `${percent}%`;
    dom.statDone.textContent = String(done);
    dom.statEarned.textContent = formatRub(earned);
    dom.statPending.textContent = formatRub(pending);

    if (total === 0) {
      dom.progressTitle.textContent = "Sin tareas por ahora.";
      dom.progressDetail.textContent = "Añade tareas a tu bitácora para empezar.";
    } else if (done === 0) {
      dom.progressTitle.textContent = "Todo listo para empezar.";
      dom.progressDetail.textContent =
        "Elige una tarea, revisa sus pasos y marca cuando esté entregada.";
    } else if (done === total) {
      dom.progressTitle.textContent = "¡Bitácora al día!";
      dom.progressDetail.textContent = `Las ${total} tareas están marcadas como hechas. Puedes reabrirlas cuando necesites.`;
    } else if (done === 1) {
      dom.progressTitle.textContent = "Buen arranque.";
      dom.progressDetail.textContent = `Llevas 1 de ${total} tareas. Sigue con la siguiente cuando quieras.`;
    } else {
      dom.progressTitle.textContent = "Vas por buen camino.";
      dom.progressDetail.textContent = `Llevas ${done} de ${total} tareas. Sigue con la siguiente cuando quieras.`;
    }
  }

  function updateEmptyState(visibleCount) {
    const counts = getCounts();
    const isEmpty = visibleCount === 0;
    dom.empty.hidden = !isEmpty;
    if (!isEmpty) return;

    let title = "No hay tareas para mostrar.";
    let copy = "Prueba con otro estado o vuelve a ver todas las tareas.";
    let actionLabel = "Ver todas las tareas";
    let action = "filter-todas";

    if (state.tasks.length === 0) {
      title = "La bitácora está vacía.";
      copy = "Añade tareas en data/tasks.json para empezar a llevar tu registro.";
      actionLabel = "Recargar";
      action = "reload";
    } else if (state.filter === "hecha" && counts.hecha === 0) {
      title = "Aún no hay tareas hechas.";
      copy = "Cuando termines una tarea, pulsa «Marcar como hecha» y aparecerá aquí.";
      actionLabel = "Ver seleccionadas";
      action = "filter-seleccionada";
    } else if (state.filter === "seleccionada" && counts.seleccionada === 0) {
      title = "Todo lo seleccionado está hecho.";
      copy = "No quedan tareas pendientes en esta vista. Puedes revisar las que ya cerraste.";
      actionLabel = "Ver tareas hechas";
      action = "filter-hecha";
    } else if (state.filter === "seleccionada") {
      title = "No quedan seleccionadas.";
      copy = "Prueba con otro estado o vuelve a ver todas las tareas.";
    } else if (state.filter === "hecha") {
      title = "No hay tareas hechas.";
      copy = "Prueba con otro estado o vuelve a ver todas las tareas.";
    }

    dom.emptyTitle.textContent = title;
    dom.emptyCopy.textContent = copy;
    dom.emptyAction.textContent = actionLabel;
    state.emptyAction = action;
  }

  function updateResults(visibleCount) {
    const total = state.tasks.length;
    dom.results.textContent = `Mostrando ${visibleCount} de ${total} ${total === 1 ? "tarea" : "tareas"} · ${SORT_COPY[state.sort]}`;
    dom.resetView.hidden = state.filter === "todas" && state.sort === "pago-desc";
  }

  function createTaskCard(task, index) {
    const status = state.statuses.get(task.id) === STATUS.DONE ? STATUS.DONE : STATUS.SELECTED;
    const isDone = status === STATUS.DONE;
    const safeId = task.id.replace(/[^a-zA-Z0-9_-]/g, "-");
    const titleId = `task-title-${safeId}`;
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

    const stamp = createElement(
      "span",
      { class: "done-stamp", "aria-hidden": "true", hidden: !isDone },
      createIcon("check"),
      "Hecha",
    );

    const media = createElement(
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

    const statusBadge = createElement(
      "span",
      { class: "status-badge", "data-status": status },
      isDone ? createIcon("check") : createElement("span", { class: "status-dot", "aria-hidden": "true" }),
      createElement("span", { class: "status-text" }, STATUS_LABEL[status]),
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
      { class: "detail-title" },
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
      { class: "detail-title" },
      createIcon("report"),
      "Qué incluir en el informe",
    );
    const report = createElement(
      "div",
      { class: "task-report" },
      reportHeading,
      createElement("p", {}, task.informe),
    );

    const details = createElement("div", { class: "task-details" }, steps, report);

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

    const markButton = createElement(
      "button",
      { class: "mark-button", type: "button", "data-mark": task.id },
      createIcon(isDone ? "undo" : "check"),
      createElement("span", {}, isDone ? "Reabrir tarea" : "Marcar como hecha"),
    );

    const footer = createElement(
      "div",
      { class: "task-footer" },
      sourceLink,
      markButton,
    );

    const body = createElement(
      "div",
      { class: "task-body" },
      createElement("div", { class: "task-top" }, createElement("div", { class: "task-top-left" }, statusBadge, taskId), payment),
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
        "aria-labelledby": titleId,
      },
      media,
      body,
    );
    card.style.setProperty("--i", String(index));
    return card;
  }

  function render({ animate = false } = {}) {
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
    visible.forEach((task, index) => fragment.append(createTaskCard(task, index)));
    dom.grid.replaceChildren(fragment);

    updateResults(visible.length);
    updateEmptyState(visible.length);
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
  }

  async function loadTasks() {
    if (state.loading) return;
    state.loading = true;
    state.loaded = false;
    showLoading();

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(DATA_URL, { cache: "no-store", signal: controller.signal });
      if (!response.ok) throw new Error(`El servidor respondió con HTTP ${response.status}.`);
      const payload = await response.json();
      const tasks = normalizeTasks(payload);
      const stored = readStoredStatuses();

      state.tasks = tasks;
      state.statuses = new Map(
        tasks.map((task) => [task.id, stored[task.id] ?? task.estado]),
      );
      state.filter = "todas";
      state.sort = "pago-desc";
      state.loaded = true;
      state.loading = false;
      render({ animate: true });
    } catch (error) {
      state.loaded = false;
      state.loading = false;
      showLoadError(error);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function findMarkButton(id) {
    return Array.from(dom.grid.querySelectorAll("[data-mark]")).find(
      (button) => button.dataset.mark === id,
    ) || null;
  }

  function focusAfterChange(changedId, previousVisibleIds) {
    const indexBefore = previousVisibleIds.indexOf(changedId);
    const visibleAfter = getVisibleTasks().map((task) => task.id);
    let target = null;

    if (visibleAfter.includes(changedId)) {
      target = findMarkButton(changedId);
    } else {
      const nextId = visibleAfter[indexBefore] ?? visibleAfter[indexBefore - 1] ?? null;
      target = nextId ? findMarkButton(nextId) : dom.results;
    }

    if (!target) return;
    target.focus({ preventScroll: true });
    const rect = target.getBoundingClientRect();
    const margin = 16;
    if (rect.top < margin || rect.bottom > window.innerHeight - margin) {
      target.scrollIntoView({
        block: "nearest",
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }
  }

  function toggleTask(id) {
    const task = getTask(id);
    if (!task) return;

    const previousStatus = state.statuses.get(id) ?? STATUS.SELECTED;
    const nextStatus = previousStatus === STATUS.DONE ? STATUS.SELECTED : STATUS.DONE;
    const previousVisibleIds = getVisibleTasks().map((item) => item.id);

    state.statuses.set(id, nextStatus);
    const persisted = persistStatuses();
    render({ animate: false });
    focusAfterChange(id, previousVisibleIds);

    let message;
    if (!persisted) {
      message = "El avance cambió, pero no se pudo guardar en este navegador.";
    } else if (nextStatus === STATUS.DONE) {
      message = `Tarea ${id} marcada como hecha.`;
    } else {
      message = `Tarea ${id} reabierta y devuelta a seleccionadas.`;
    }
    showToast(message, { undo: { id, previousStatus } });
  }

  function undoLastChange() {
    if (!state.undo) return;
    const { id, previousStatus } = state.undo;
    if (!getTask(id)) return;

    const previousVisibleIds = getVisibleTasks().map((task) => task.id);
    state.statuses.set(id, previousStatus);
    const persisted = persistStatuses();
    render({ animate: false });
    focusAfterChange(id, previousVisibleIds);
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

    state.toastTimer = window.setTimeout(hideToast, 5500);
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
    render({ animate: true });
  }

  function handleEmptyAction() {
    if (state.emptyAction === "reload") {
      loadTasks();
      return;
    }
    if (typeof state.emptyAction !== "string" || !state.emptyAction.startsWith("filter-")) return;
    const nextFilter = state.emptyAction.replace("filter-", "");
    if (!FILTER_VALUES.includes(nextFilter)) return;
    state.filter = nextFilter;
    render({ animate: true });
    const control = dom.filterButtons.find((button) => button.dataset.filter === nextFilter);
    if (control) control.focus();
  }

  function openLightbox(id, trigger) {
    const task = getTask(id);
    if (!task) return;
    const status = state.statuses.get(id) === STATUS.DONE ? STATUS.DONE : STATUS.SELECTED;

    state.lightboxTrigger = trigger;
    dom.dialogTitle.textContent = task.titulo;
    dom.dialogImage.src = task.imagen;
    dom.dialogImage.alt = `Captura original de la tarea ${task.id}: ${task.titulo}`;
    dom.dialogMeta.textContent = `Tarea N.º ${task.id} · ${STATUS_LABEL[status]}`;

    const href = safeHttpUrl(task.enlace);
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

  function closeLightbox() {
    document.body.classList.remove("modal-open");
    if (dom.dialog.open) dom.dialog.close();
  }

  function handleGridClick(event) {
    if (!(event.target instanceof Element)) return;
    const markButton = event.target.closest("[data-mark]");
    if (markButton) {
      toggleTask(markButton.dataset.mark);
      return;
    }
    const shotButton = event.target.closest("[data-shot]");
    if (shotButton) openLightbox(shotButton.dataset.shot, shotButton);
  }

  function handleStorageChange(event) {
    if (!state.loaded) return;
    if (event.key !== STORAGE_KEY && event.key !== null) return;

    let incoming = {};
    try {
      incoming = event.newValue ? normalizeStoredStatuses(JSON.parse(event.newValue)) : {};
    } catch (error) {
      console.warn("Se ignoró un avance guardado con formato inválido.", error);
      return;
    }

    state.statuses = new Map(
      state.tasks.map((task) => [task.id, incoming[task.id] ?? task.estado]),
    );
    render({ animate: false });
    showToast("Se actualizó el avance desde otra pestaña.");
  }

  function bindEvents() {
    dom.results.tabIndex = -1;
    dom.grid.addEventListener("click", handleGridClick);
    dom.retryLoad.addEventListener("click", loadTasks);
    dom.resetView.addEventListener("click", () => {
      state.filter = "todas";
      state.sort = "pago-desc";
      render({ animate: true });
      const control = dom.filterButtons.find((button) => button.dataset.filter === "todas");
      if (control) control.focus();
    });
    dom.emptyAction.addEventListener("click", handleEmptyAction);
    dom.sortOrder.addEventListener("change", () => {
      if (!Object.hasOwn(SORT_COPY, dom.sortOrder.value)) return;
      state.sort = dom.sortOrder.value;
      render({ animate: true });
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
