"use strict";
const $ = (id) => document.getElementById(id);
const safe = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const today = () =>
  new Date().toLocaleDateString("es-CL", {
    timeZone: "America/Santiago",
    dateStyle: "long",
  });
const asDate = (value) => (value ? value.split("-").reverse().join("/") : "—");
const id = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);
const validImage = (value) =>
  typeof value === "string" &&
  /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
const field = (key, label, type = "text", options = {}) => ({
  key,
  label,
  type,
  ...options,
});
const long = (key, label, options) => field(key, label, "textarea", options);
const pick = (key, label, choices, options) =>
  field(key, label, "select", { choices, ...options });
const ref = (key, label, collection, options) =>
  field(key, label, "ref", { collection, ...options });
const required = { required: true };
const states = ["Pendiente", "En curso", "Completada"];
const roles = ["Administración", "Desarrollo", "Auditoría"];
const areas = ["Identidad", "Acceso", "Monitoreo", "Continuidad", "Respaldo"];
const dimensions = ["Confidencialidad", "Integridad", "Disponibilidad"];
const categories = [
  "Topología",
  "Security Groups",
  "Endurecimiento",
  "Disponibilidad",
  "Respaldo",
  "Restauración",
  "Snapshots",
  "Aplicación",
];
const moduleInfo = {
  dashboard: ["Resumen", "◫"],
  project: ["Datos del proyecto", "◉"],
  plan: ["Planificación", "▤"],
  case: ["Problemática y requisitos", "☷"],
  cloud: ["Alternativas cloud", "☁"],
  nist: ["Controles NIST", "◇"],
  build: ["Implementación", "▧"],
  topology: ["Mapa de infraestructura", "⌘"],
  validation: ["Validación", "✓"],
  closing: ["Evaluación final", "◎"],
  report: ["Informe técnico", "▣"],
};
const metaFields = [
  field("name", "Nombre del proyecto", "text", required),
  field("student", "Nombre del estudiante", "text", required),
  field("nn", "Número de lista (2 dígitos)", "text", required),
  field("site", "URL del sistema", "url"),
  field("repo", "URL del repositorio", "url"),
  field("aws", "URL de la aplicación en AWS", "url"),
];
const caseFields = [
  long("context", "Contexto de la problemática"),
  long("actors", "Actores e impacto"),
  long("processes", "Procesos afectados"),
  long("needs", "Necesidades críticas"),
  long("dependencies", "Dependencias del proyecto"),
  long("limitations", "Limitaciones y efecto en la arquitectura"),
];
const cloudFields = [
  ref("provider", "Proveedor seleccionado", "providers"),
  long("justification", "Justificación frente a los RF/RNF y Gobierno TI"),
];
const buildFields = [
  long("topology", "Topología y componentes (VPC, subredes, rutas y EC2)"),
  long("groups", "Security Groups y firewall de host"),
  long("hardening", "Endurecimiento aplicado en las instancias"),
  long("availability", "Zona de disponibilidad y justificación"),
  long("backup", "Respaldos, restauración y snapshots"),
];
const schemas = {
  milestones: {
    title: "Hitos",
    item: "hito",
    fields: [
      field("title", "Nombre", "text", required),
      field("date", "Fecha objetivo", "date", required),
      long("goal", "Objetivo o entregable"),
    ],
  },
  tasks: {
    title: "Tareas",
    item: "tarea",
    fields: [
      field("title", "Nombre", "text", required),
      ref("milestone", "Hito", "milestones", required),
      field("owner", "Responsable", "text", required),
      pick("role", "Rol", roles, required),
      field("start", "Fecha de inicio", "date", required),
      field("end", "Fecha de término", "date", required),
      ref("dependency", "Tarea anterior", "tasks"),
      pick("state", "Estado", states, required),
      long("notes", "Observaciones"),
    ],
  },
  features: {
    title: "Características clave",
    item: "característica",
    fields: [
      field("title", "Nombre", "text", required),
      long("description", "Descripción e impacto en el diseño", required),
    ],
  },
  requirements: {
    title: "Requerimientos",
    item: "requerimiento",
    fields: [
      field("code", "Identificador RF-XX o RNF-XX", "text", required),
      field("title", "Nombre", "text", required),
      pick(
        "scope",
        "Área",
        ["Funcionalidad", "Seguridad", "Disponibilidad", "Rendimiento", "Otra"],
        required,
      ),
      long("description", "Descripción y criterio de aceptación", required),
      field("state", "Estado"),
      long("notes", "Observaciones"),
    ],
  },
  providers: {
    title: "Proveedores cloud",
    item: "proveedor",
    fields: [
      field("title", "Proveedor", "text", required),
      field("service", "Servicios equivalentes", "text", required),
      field("cost", "Costo mensual (monto y moneda)", "text", required),
      field("source", "URL de la calculadora oficial", "url", required),
      long("security", "Seguridad", required),
      long("availability", "Disponibilidad", required),
      long("benefits", "Beneficios", required),
      long("limits", "Limitaciones", required),
      long("risks", "Riesgos", required),
    ],
  },
  controls: {
    title: "Controles NIST SP 800-53 Rev. 5",
    item: "control",
    fields: [
      field("code", "Código NIST", "text", required),
      field("title", "Nombre", "text", required),
      pick(
        "layer",
        "Capa",
        ["Identidad", "Red", "Aplicación", "Proveedor"],
        required,
      ),
      field("component", "Componente y punto de aplicación", "text", required),
      ref("requirement", "Requerimiento", "requirements", required),
      pick(
        "state",
        "Estado",
        ["Planificado", "Implementado", "Validado"],
        required,
      ),
      long("risk", "Riesgo mitigado", required),
      long("reason", "Justificación e impacto", required),
    ],
  },
  log: {
    title: "Bitácora de implementación",
    item: "configuración",
    fields: [
      field("title", "Configuración", "text", required),
      field("date", "Fecha", "date", required),
      field("owner", "Responsable", "text", required),
      pick("category", "Categoría", categories, required),
      field("component", "Componente o instancia", "text", required),
      ref("task", "Tarea", "tasks"),
      ref("control", "Control NIST", "controls"),
      ref("evidence", "Evidencia", "evidence"),
      long("command", "Comando o ruta del archivo aplicado", required),
      long("reason", "Justificación", required),
    ],
  },
  evidence: {
    title: "Evidencias",
    item: "evidencia",
    fields: [
      field("title", "Título", "text", required),
      ref("task", "Tarea", "tasks"),
      ref("control", "Control NIST", "controls"),
      long("description", "Descripción", required),
      field("image", "Captura", "image", required),
    ],
  },
  tests: {
    title: "Pruebas técnicas",
    item: "prueba",
    fields: [
      field("code", "ID (ejemplo P9)", "text", required),
      field("title", "Nombre de la prueba", "text", required),
      field("date", "Fecha de ejecución", "date"),
      field("host", "Servidor o entorno"),
      long("objective", "Objetivo", required),
      long("expected", "Resultado esperado", required),
      long("command", "Comando o pasos ejecutados"),
      long("actual", "Resultado obtenido"),
      pick(
        "state",
        "Estado",
        ["Pendiente", "Parcial", "Aprobada", "Fallida"],
        required,
      ),
      ref("control", "Control NIST", "controls"),
      ref("evidence", "Evidencia", "evidence"),
      long("evidenceNote", "Referencia o evidencia adicional"),
    ],
  },
  findings: {
    title: "Hallazgos",
    item: "hallazgo",
    fields: [
      field("title", "Nombre", "text", required),
      pick(
        "class",
        "Clasificación",
        ["Falla", "Desviación", "Comportamiento esperado", "Riesgo"],
        required,
      ),
      ref("test", "Prueba", "tests"),
      ref("requirement", "Requerimiento", "requirements", required),
      ref("control", "Control NIST", "controls", required),
      long("description", "Descripción e impacto", required),
      long("correction", "Corrección o mejora", required),
    ],
  },
  cia: {
    title: "Confidencialidad, integridad y disponibilidad",
    item: "evaluación CIA",
    fields: [
      pick("title", "Dimensión", dimensions, required),
      ref("control", "Control NIST", "controls", required),
      long(
        "description",
        "Protección, verificación e impacto operativo",
        required,
      ),
    ],
  },
  risks: {
    title: "Riesgos residuales",
    item: "riesgo",
    fields: [
      field("title", "Riesgo", "text", required),
      pick("level", "Nivel", ["Bajo", "Medio", "Alto"], required),
      long("impact", "Impacto operativo y en continuidad", required),
      long("response", "Respuesta o seguimiento"),
    ],
  },
  governance: {
    title: "Gobierno TI",
    item: "evaluación de Gobierno TI",
    fields: [
      pick("title", "Ámbito", areas, required),
      ref("control", "Control NIST", "controls"),
      long(
        "description",
        "Coherencia con el proyecto y efecto operativo",
        required,
      ),
    ],
  },
  improvements: {
    title: "Acciones de mejora",
    item: "mejora",
    fields: [
      field("title", "Acción", "text", required),
      ref("control", "Control NIST", "controls", required),
      ref("finding", "Hallazgo", "findings"),
      long("reason", "Fundamento e impacto esperado", required),
    ],
  },
};
const baseTests = [
  [
    "P1",
    "Acceso a la aplicación desde Internet",
    "Comprobar el acceso y las operaciones del caso.",
    "La aplicación carga por HTTP/HTTPS, inserta y lista los datos.",
  ],
  [
    "P2",
    "Acceso exterior a la base de datos",
    "Verificar el aislamiento de la instancia privada.",
    "La base de datos carece de IP pública y no es accesible desde el exterior.",
  ],
  [
    "P3",
    "Conexión web a la base de datos",
    "Verificar el acceso con el usuario exclusivo de la aplicación.",
    "La conexión con el usuario de aplicación funciona desde web-NN.",
  ],
  [
    "P4",
    "Salida a Internet de la base de datos",
    "Verificar el aislamiento de salida de bd-NN.",
    "La prueba de salida a Internet falla.",
  ],
  [
    "P5",
    "Acceso SSH de root y por contraseña",
    "Confirmar el endurecimiento de SSH.",
    "Los dos intentos son rechazados.",
  ],
  [
    "P6",
    "Administración con MFA",
    "Comprobar que se exige el segundo factor.",
    "La llave sola no permite entrar.",
  ],
  [
    "P7",
    "Privilegios de sudo",
    "Probar un comando autorizado y otro fuera del rol.",
    "El comando no autorizado se deniega y se registra.",
  ],
  [
    "P8",
    "Volumen LUKS cerrado",
    "Comprobar el resultado de cerrar el volumen.",
    "El dispositivo descifrado desaparece.",
  ],
];
const forms = {
  meta: metaFields,
  case: caseFields,
  cloud: cloudFields,
  build: buildFields,
};
const lists = Object.keys(schemas);
function initial() {
  const blank = { version: 1, meta: {}, case: {}, cloud: {}, build: {} };
  lists.forEach((key) => (blank[key] = []));
  blank.tests = baseTests.map(([code, title, objective, expected]) => ({
    id: code,
    code,
    title,
    objective,
    expected,
    state: "Pendiente",
  }));
  return blank;
}
let project = initial(),
  current = "dashboard",
  db,
  ready = false,
  toastTimeout;
function notify(message, icon = "success") {
  if (window.Swal) {
    window.Swal.fire({
      toast: true,
      position: "bottom-end",
      icon,
      titleText: message,
      showConfirmButton: false,
      timer: 4200,
      timerProgressBar: true,
      customClass: { popup: "aviso-gestion" },
    });
    return;
  }
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => ($("toast").hidden = true), 5200);
}
async function confirmar(message, action) {
  if (!window.Swal) return window.confirm(message);
  const result = await window.Swal.fire({
    titleText: message,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: action,
    cancelButtonText: "Cancelar",
    focusCancel: true,
    reverseButtons: true,
    confirmButtonColor: "#9d3425",
    cancelButtonColor: "#415855",
    customClass: { popup: "aviso-gestion" },
  });
  return result.isConfirmed;
}
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ti3062-gestion-cloud", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("local");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function storedProject() {
  return new Promise((resolve, reject) => {
    const request = db.transaction("local").objectStore("local").get("project");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function commit(next) {
  if (db) {
    await new Promise((resolve, reject) => {
      const transaction = db.transaction("local", "readwrite");
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error);
      transaction.objectStore("local").put(next, "project");
    });
  }
  project = next;
}
function byId(key, value) {
  return project[key].find((row) => row.id === value);
}
function label(row) {
  return row ? [row.code, row.title].filter(Boolean).join(" · ") : "";
}
function refLabel(key, value) {
  return label(byId(key, value));
}
function getName() {
  return project.meta.name || "Proyecto Integrador";
}
function progress() {
  return project.tasks.length
    ? Math.round(
        (100 *
          project.tasks.filter((row) => row.state === "Completada").length) /
          project.tasks.length,
      )
    : 0;
}
function statusClass(state) {
  if (
    ["Completada", "Aprobada", "Implementado", "Validado", "Bajo"].includes(
      state,
    )
  )
    return "good";
  if (["En curso", "Medio"].includes(state)) return "warn";
  if (["Fallida", "Alto"].includes(state)) return "bad";
  return "";
}
function pill(state) {
  return (
    '<span class="pill ' + statusClass(state) + '">' + safe(state) + "</span>"
  );
}
function header(title, description) {
  return (
    '<div class="heading"><h1>' +
    safe(title) +
    "</h1><p>" +
    safe(description) +
    "</p></div>"
  );
}
function check(labelText, count, target) {
  return (
    '<div class="check-row"><span>' +
    safe(labelText) +
    '</span><span class="pill ' +
    (count >= target ? "good" : "") +
    '">' +
    count +
    " / " +
    target +
    "</span></div>"
  );
}
function dashboard() {
  const {
    tasks,
    controls,
    tests,
    risks,
    requirements,
    milestones,
    features,
    providers,
    improvements,
    cia,
    governance,
  } = project;
  const done = tasks.filter((row) => row.state === "Completada").length;
  const implemented = controls.filter((row) =>
    ["Implementado", "Validado"].includes(row.state),
  ).length;
  const passed = tests.filter((row) => row.state === "Aprobada").length;
  const failed = tests.filter((row) => row.state === "Fallida").length;
  const partial = tests.filter((row) => row.state === "Parcial").length;
  const pending = tests.length - passed - failed - partial;
  const verified = baseTests.filter(([code]) =>
    tests.some(
      (row) =>
        row.code === code &&
        row.state !== "Pendiente" &&
        row.actual &&
        row.evidence &&
        row.control,
    ),
  ).length;
  const value = progress();
  const stats = [
    [
      "Tareas completadas",
      done + " / " + tasks.length,
      tasks.length - done + " abiertas",
      "plan",
    ],
    [
      "Controles implementados",
      implemented,
      controls.length + " registrados",
      "nist",
    ],
    [
      "Pruebas aprobadas",
      passed,
      failed +
        " fallidas · " +
        partial +
        " parciales · " +
        pending +
        " pendientes",
      "validation",
    ],
    [
      "Riesgos residuales",
      risks.length,
      risks.filter((row) => row.level === "Alto").length + " de nivel alto",
      "closing",
    ],
  ]
    .map(
      ([text, value, detail, dest]) =>
        '<button class="stat" data-go="' +
        dest +
        '"><span>' +
        text +
        "</span><strong>" +
        value +
        "</strong><small>" +
        detail +
        "</small></button>",
    )
    .join("");
  return (
    '<section class="hero"><div><div class="eyebrow">TI3062 · Evaluación 4' +
    (project.meta.nn ? " · Lista " + safe(project.meta.nn) : "") +
    "</div><h1>" +
    safe(getName()) +
    '</h1><p>Planificación, seguridad y evidencias del laboratorio AWS Academy.</p><button class="btn primary" data-go="' +
    (project.meta.name ? "plan" : "project") +
    '">' +
    (project.meta.name
      ? "Abrir planificación"
      : "Completar datos del proyecto") +
    '</button></div><div class="ring" style="--pct:' +
    value +
    '%"><div><strong>' +
    value +
    "%</strong><small>Tareas</small></div></div></section>" +
    '<div class="stats">' +
    stats +
    '</div><div class="grid"><section class="card"><h2>Estado de las tareas</h2>' +
    states
      .map((state) => {
        const count = tasks.filter((row) => row.state === state).length;
        return (
          '<div class="status-line"><span>' +
          state +
          '</span><div class="bar" aria-hidden="true"><span style="width:' +
          (tasks.length ? (100 * count) / tasks.length : 0) +
          '%"></span></div><strong>' +
          count +
          "</strong></div>"
        );
      })
      .join("") +
    '<button class="btn small" data-go="plan">Ver cronograma</button></section>' +
    '<section class="card"><h2>Cobertura de la pauta</h2>' +
    check("Hitos", milestones.length, 3) +
    check("Tareas", tasks.length, 10) +
    check("Características clave", features.length, 3) +
    check(
      "Requerimientos funcionales",
      requirements.filter((row) => row.code.startsWith("RF-")).length,
      4,
    ) +
    check(
      "Requerimientos no funcionales",
      requirements.filter((row) => row.code.startsWith("RNF-")).length,
      4,
    ) +
    check("Proveedores cloud", providers.length, 2) +
    check("Controles NIST registrados", controls.length, 3) +
    check("Pruebas obligatorias documentadas", verified, baseTests.length) +
    check("Dimensiones CIA evaluadas", cia.length, 3) +
    check("Ámbitos de Gobierno TI evaluados", governance.length, 5) +
    check("Riesgos residuales", risks.length, 3) +
    check("Acciones de mejora", improvements.length, 3) +
    "</section></div>"
  );
}
function fieldHtml(spec, row, key) {
  const { key: name, label: text, type, required: must } = spec;
  const value = row[name] || "";
  const attrs =
    ' id="field-' +
    name +
    '" name="' +
    name +
    '"' +
    (must && type !== "image" ? " required" : "");
  let input;
  if (type === "textarea")
    input = "<textarea" + attrs + ' rows="3">' + safe(value) + "</textarea>";
  else if (type === "select" || type === "ref") {
    const rows =
      type === "select"
        ? spec.choices.map((choice) => [choice, choice])
        : project[spec.collection]
            .filter((item) => spec.collection !== key || item.id !== row.id)
            .map((item) => [item.id, label(item)]);
    input =
      "<select" +
      attrs +
      '><option value="">' +
      (must ? "Seleccionar" : type === "ref" ? "Sin vínculo" : "Seleccionar") +
      "</option>" +
      rows
        .map(
          ([option, caption]) =>
            '<option value="' +
            safe(option) +
            '"' +
            (value === option ? " selected" : "") +
            ">" +
            safe(caption) +
            "</option>",
        )
        .join("") +
      "</select>";
  } else if (type === "image") {
    input =
      "<input" +
      attrs +
      ' type="file" accept="image/png,image/jpeg,image/webp,image/gif" ' +
      (value ? "" : "required") +
      "><small>PNG, JPG, WebP o GIF. Revisa que la captura esté libre de credenciales y secretos.</small>" +
      (validImage(value)
        ? '<img alt="Captura actual" src="' + value + '">'
        : "");
  } else {
    const extra =
      name === "nn"
        ? ' maxlength="2" inputmode="numeric" pattern="[0-9]{2}" placeholder="01"'
        : "";
    input =
      "<input" +
      attrs +
      extra +
      ' type="' +
      type +
      '" value="' +
      safe(value) +
      '">';
  }
  return (
    '<div class="field ' +
    (type === "textarea" || type === "image" ? "full" : "") +
    '"><label for="field-' +
    name +
    '">' +
    safe(text) +
    (must ? " *" : "") +
    "</label>" +
    input +
    "</div>"
  );
}
function detailsForm(key, title) {
  return (
    '<section class="card"><h2>' +
    safe(title) +
    '</h2><form data-meta="' +
    key +
    '"><div class="forms">' +
    forms[key].map((spec) => fieldHtml(spec, project[key], key)).join("") +
    '</div><div class="form-actions"><button class="btn primary">Guardar cambios</button></div></form></section>'
  );
}
function rowSummary(key, row) {
  const hints = {
    milestones: () => [asDate(row.date), row.goal],
    tasks: () => [
      row.role,
      row.owner,
      asDate(row.start) + " – " + asDate(row.end),
      refLabel("milestones", row.milestone),
    ],
    features: () => [row.description],
    requirements: () => [row.scope, row.description],
    providers: () => [row.service, row.cost],
    controls: () => [
      row.layer,
      row.component,
      refLabel("requirements", row.requirement),
    ],
    log: () => [asDate(row.date), row.category, row.component, row.owner],
    evidence: () => [
      row.description,
      refLabel("tasks", row.task),
      refLabel("controls", row.control),
    ],
    tests: () => [
      row.date && asDate(row.date),
      row.host,
      row.actual || row.expected,
    ],
    findings: () => [row.class, row.description],
    cia: () => [refLabel("controls", row.control), row.description],
    risks: () => [row.impact],
    governance: () => [row.description],
    improvements: () => [refLabel("controls", row.control), row.reason],
  };
  return hints[key]().filter(Boolean).join(" · ");
}
function collection(key) {
  const schema = schemas[key];
  const rows = project[key];
  return (
    '<section class="card"><div class="split"><h2>' +
    safe(schema.title) +
    ' <span class="pill">' +
    rows.length +
    '</span></h2><button class="btn primary small" data-add="' +
    key +
    '">Añadir ' +
    safe(schema.item) +
    "</button></div>" +
    (rows.length
      ? '<div class="records">' +
        rows
          .map((row) => {
            const fixed =
              key === "tests" && baseTests.some(([code]) => code === row.code);
            return (
              '<div class="record"><div><strong>' +
              safe(label(row)) +
              " " +
              (row.state || row.level ? pill(row.state || row.level) : "") +
              "</strong><small>" +
              safe(rowSummary(key, row)) +
              "</small>" +
              (key === "evidence" && validImage(row.image)
                ? '<img src="' +
                  row.image +
                  '" alt="' +
                  safe(row.title) +
                  '" loading="lazy">'
                : "") +
              '</div><div class="actions"><button class="btn small" data-edit="' +
              key +
              '" data-id="' +
              safe(row.id) +
              '">Editar</button>' +
              (fixed
                ? ""
                : '<button class="btn small danger" data-delete="' +
                  key +
                  '" data-id="' +
                  safe(row.id) +
                  '">Eliminar</button>') +
              "</div></div>"
            );
          })
          .join("") +
        "</div>"
      : '<p class="empty">Todavía no hay registros.</p>') +
    "</section>"
  );
}
function table(headers, rows, htmlColumns = []) {
  if (!rows.length) return '<p class="muted">Sin registros.</p>';
  return (
    '<div class="table-wrap"><table><thead><tr>' +
    headers.map((text) => '<th scope="col">' + safe(text) + "</th>").join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" +
          row
            .map(
              (text, index) =>
                "<td>" +
                (htmlColumns.includes(index) ? text : safe(text || "—")) +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function schedule() {
  const tasks = [...project.tasks].sort((a, b) =>
    a.start.localeCompare(b.start),
  );
  if (!tasks.length)
    return '<p class="muted">Añade tareas con fechas para ver el cronograma.</p>';
  const day = (value) => Date.parse(value + "T00:00:00Z") / 86400000;
  const start = Math.min(...tasks.map((row) => day(row.start)));
  const end = Math.max(...tasks.map((row) => day(row.end)));
  const rows = tasks.map((row) => {
    const left = (100 * (day(row.start) - start)) / (end - start + 1);
    const width =
      (100 * (day(row.end) - day(row.start) + 1)) / (end - start + 1);
    return [
      row.title,
      row.role,
      row.owner,
      asDate(row.start),
      asDate(row.end),
      refLabel("tasks", row.dependency),
      row.state,
      '<div class="timeline"><div class="bar" aria-hidden="true"><span style="left:' +
        left +
        "%;width:" +
        width +
        '%"></span></div></div>',
    ];
  });
  return table(
    [
      "Tarea",
      "Rol",
      "Responsable",
      "Inicio",
      "Término",
      "Depende de",
      "Estado",
      "Período",
    ],
    rows,
    [7],
  );
}
function comparison() {
  if (!project.providers.length) return '<p class="muted">Sin registros.</p>';
  const criteria = [
    ["service", "Servicios equivalentes"],
    ["security", "Seguridad"],
    ["availability", "Disponibilidad"],
    ["cost", "Costo mensual"],
    ["source", "Fuente del costo"],
    ["benefits", "Beneficios"],
    ["limits", "Limitaciones"],
    ["risks", "Riesgos"],
  ];
  const rows = criteria.map(([key, title]) => [
    title,
    ...project.providers.map((row) => safe(row[key] || "—")),
  ]);
  rows[4] = [
    "Fuente del costo",
    ...project.providers.map((row) => {
      const source = webUrl(row.source);
      return source
        ? '<a href="' +
            safe(source) +
            '" target="_blank" rel="noopener noreferrer">Calculadora oficial</a>'
        : "—";
    }),
  ];
  return table(
    ["Criterio", ...project.providers.map((row) => row.title)],
    rows,
    project.providers.map((_, index) => index + 1),
  );
}
function webUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
function reportFields(fields, row, skip = []) {
  const filled = fields.filter(
    (spec) =>
      !skip.includes(spec.key) && row[spec.key] && spec.type !== "image",
  );
  if (!filled.length) return '<p class="muted">Pendiente de completar.</p>';
  return filled
    .map((spec) => {
      let value = row[spec.key];
      if (spec.type === "ref") value = refLabel(spec.collection, value);
      if (spec.type === "date") value = asDate(value);
      return (
        "<p><strong>" +
        safe(spec.label) +
        "</strong> · " +
        safe(value || "—") +
        "</p>"
      );
    })
    .join("");
}
function reportList(key, skip = []) {
  const schema = schemas[key];
  const rows = project[key];
  if (!rows.length) return '<p class="muted">Sin registros.</p>';
  return rows
    .map(
      (row) =>
        "<article><h4>" +
        safe(label(row)) +
        "</h4>" +
        reportFields(schema.fields, row, ["title", "code", ...skip]) +
        (key === "evidence" && validImage(row.image)
          ? '<figure><img src="' +
            row.image +
            '" alt="' +
            safe(row.title) +
            '"></figure>'
          : "") +
        "</article>",
    )
    .join("");
}
function reportSection(number, title, body) {
  return (
    "<section><h2>" + number + ". " + title + "</h2>" + body + "</section>"
  );
}
function sub(title, body) {
  return "<h3>" + title + "</h3>" + body;
}
function reportHTML(prefix = "report") {
  const meta = project.meta;
  const labels = [
    ["Estudiante", meta.student],
    ["Número de lista", meta.nn],
    ["Fecha de generación", today()],
    ["URL del sistema", meta.site],
    ["URL del repositorio", meta.repo],
  ];
  return (
    '<div class="report-paper"><section class="cover"><p>TI3062 · Evaluación 4</p><h1>' +
    safe(getName()) +
    "</h1><p>Informe técnico del proyecto integrador</p>" +
    labels
      .map(
        ([title, value]) =>
          "<p><strong>" +
          title +
          "</strong> · " +
          safe(value || "Pendiente") +
          "</p>",
      )
      .join("") +
    "</section>" +
    reportSection(
      1,
      "Planificación y gestión",
      "<p><strong>Avance</strong> · " +
        progress() +
        "%</p>" +
        sub("Hitos", reportList("milestones")) +
        sub("Cronograma y tareas por rol", schedule()) +
        sub("Detalle de tareas", reportList("tasks")),
    ) +
    reportSection(
      2,
      "Problemática y requerimientos",
      reportFields(caseFields, project.case) +
        sub("Características clave", reportList("features")) +
        sub(
          "Requerimientos funcionales y no funcionales",
          reportList("requirements"),
        ),
    ) +
    reportSection(
      3,
      "Alternativas cloud",
      sub("Comparación de proveedores", comparison()) +
        sub("Selección justificada", reportFields(cloudFields, project.cloud)),
    ) +
    reportSection(
      4,
      "Controles NIST",
      sub("Componentes, controles y capas", reportList("controls")),
    ) +
    reportSection(
      5,
      "Implementación",
      (meta.aws
        ? "<p><strong>URL de la aplicación en AWS</strong> · " +
          safe(meta.aws) +
          "</p>"
        : "") +
        reportFields(buildFields, project.build) +
        mapReport(prefix + "-map") +
        sub("Bitácora", reportList("log")) +
        sub("Evidencias adjuntas", reportList("evidence")),
    ) +
    reportSection(
      6,
      "Validación",
      sub("Pruebas y verificación de controles", reportList("tests")) +
        sub("Hallazgos y contraste con NIST", reportList("findings")),
    ) +
    reportSection(
      7,
      "Evaluación final",
      sub("Análisis CIA", reportList("cia")) +
        sub("Riesgos residuales", reportList("risks")) +
        sub("Gobierno TI", reportList("governance")) +
        sub("Acciones de mejora", reportList("improvements")),
    ) +
    "</div>"
  );
}
function render(focus = false) {
  const main = $("main");
  const views = {
    dashboard,
    project: () =>
      header(
        "Datos del proyecto",
        "Completa la portada y las referencias de tu entrega.",
      ) + detailsForm("meta", "Identificación"),
    plan: () =>
      header(
        "Planificación",
        "Organiza los hitos, las fechas y el trabajo por rol.",
      ) +
      collection("milestones") +
      collection("tasks") +
      '<section class="card"><h2>Cronograma</h2>' +
      schedule() +
      "</section>",
    case: () =>
      header(
        "Problemática y requerimientos",
        "Describe qué resolverá la aplicación del caso y cómo verificarás sus requisitos.",
      ) +
      detailsForm("case", "Contexto y alcance") +
      collection("features") +
      collection("requirements"),
    cloud: () =>
      header(
        "Alternativas cloud",
        "Compara AWS con otro proveedor y documenta la decisión.",
      ) +
      collection("providers") +
      '<section class="card"><h2>Comparación</h2>' +
      comparison() +
      "</section>" +
      detailsForm("cloud", "Selección"),
    nist: () =>
      header(
        "Controles NIST",
        "Relaciona cada control con el riesgo, el requerimiento y el punto de aplicación.",
      ) + collection("controls"),
    build: () =>
      header(
        "Implementación",
        "Documenta la infraestructura de AWS y adjunta sus evidencias.",
      ) +
      '<div class="notice split"><span>Agrega el diagrama al informe desde el mapa de infraestructura.</span><button class="btn small" data-go="topology">Abrir mapa</button></div>' +
      detailsForm("build", "Infraestructura y disponibilidad") +
      collection("evidence") +
      collection("log"),
    topology: mapView,
    validation: () =>
      header(
        "Validación",
        "Registra la ejecución, las evidencias y los hallazgos de cada prueba.",
      ) +
      collection("tests") +
      collection("findings"),
    closing: () =>
      header(
        "Evaluación final",
        "Documenta los efectos de los controles y las mejoras del proyecto.",
      ) +
      collection("cia") +
      collection("risks") +
      collection("governance") +
      collection("improvements"),
    report: () =>
      header(
        "Informe técnico",
        "Revisa el documento que se genera con los datos guardados.",
      ) +
      '<div class="notice">Selecciona <strong>Guardar como PDF</strong> en el destino de la ventana de impresión.</div><div class="actions" style="margin-bottom:13px"><button class="btn primary" id="print-button">Generar PDF</button></div><div class="preview">' +
      reportHTML() +
      "</div>",
  };
  $("nav").innerHTML = Object.entries(moduleInfo)
    .map(
      ([key, [title, icon]]) =>
        '<button data-go="' +
        key +
        '"' +
        (current === key ? ' aria-current="page"' : "") +
        '><span aria-hidden="true">' +
        icon +
        "</span>" +
        title +
        "</button>",
    )
    .join("");
  $("crumb").textContent = "Proyecto / " + moduleInfo[current][0];
  main.innerHTML = views[current]();
  if (focus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function openEditor(key, existing) {
  const schema = schemas[key];
  const row = existing || {};
  const fixed =
    key === "tests" && baseTests.some(([code]) => code === row.code);
  const fields = schema.fields
    .map((spec) => fieldHtml(spec, row, key))
    .join("");
  const dialog = $("editor");
  dialog.innerHTML =
    '<h2 id="editor-title">' +
    (existing ? "Editar " : "Añadir ") +
    safe(schema.item) +
    '</h2><form data-collection="' +
    key +
    '" data-id="' +
    safe(row.id) +
    '"><div class="forms">' +
    (key === "controls" ? catalogPicker(row.code) : "") +
    fields +
    '</div><p class="form-error" role="alert" hidden></p><div class="form-actions actions"><button class="btn primary">Guardar</button><button type="button" class="btn" id="cancel-edit">Cancelar</button></div></form>';
  if (fixed) dialog.querySelector('[name="code"]').readOnly = true;
  dialog.showModal();
}
function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      validImage(reader.result)
        ? resolve(reader.result)
        : reject(new Error("El archivo debe ser PNG, JPG, WebP o GIF."));
    reader.onerror = () => reject(new Error("No se pudo leer la captura."));
    reader.readAsDataURL(file);
  });
}
async function formValues(form, fields, previous = {}) {
  const values = {};
  for (const spec of fields) {
    const input = form.elements.namedItem(spec.key);
    const value =
      spec.type === "image"
        ? input.files[0]
          ? await readImage(input.files[0])
          : previous[spec.key] || ""
        : input.value.trim();
    if (spec.required && !value)
      throw new Error("Completa «" + spec.label + "».");
    if (spec.type === "url" && value && !webUrl(value))
      throw new Error("Usa una URL HTTP o HTTPS en «" + spec.label + "».");
    if (value) values[spec.key] = value;
  }
  return values;
}
function checkRow(key, row, data) {
  const duplicates = (property) =>
    data[key].some(
      (item) => item.id !== row.id && item[property] === row[property],
    );
  if (
    key === "requirements" &&
    (!/^(RF|RNF)-[0-9]{2,}$/.test(row.code) || duplicates("code"))
  )
    throw new Error("Usa un identificador único RF-XX o RNF-XX.");
  if (
    key === "tests" &&
    (!/^P[1-9][0-9]*$/.test(row.code) || duplicates("code"))
  )
    throw new Error("Usa un ID de prueba único, como P9.");
  if (
    key === "tests" &&
    ["Aprobada", "Fallida"].includes(row.state) &&
    (!row.command || !row.actual || !row.control || !row.evidence)
  )
    throw new Error(
      "Para registrar un resultado, agrega el comando, el resultado obtenido, el control y la evidencia.",
    );
  if (key === "controls" && duplicates("code"))
    throw new Error("Ese código NIST ya está registrado.");
  if (["cia", "governance"].includes(key) && duplicates("title"))
    throw new Error("Ese ámbito ya está registrado.");
  if (key === "tasks") {
    if (row.start > row.end)
      throw new Error(
        "La fecha de término debe ser igual o posterior al inicio.",
      );
    const seen = new Set([row.id]);
    let dependency = row.dependency;
    while (dependency) {
      if (seen.has(dependency))
        throw new Error("La dependencia crea un ciclo entre tareas.");
      seen.add(dependency);
      dependency = data.tasks.find(
        (item) => item.id === dependency,
      )?.dependency;
    }
  }
  if (key === "evidence" && !row.task && !row.control)
    throw new Error("Vincula la evidencia a una tarea o a un control NIST.");
}
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value
  );
}
function migrateProject(input) {
  const migrated = initial();
  const { proyecto, problematica } = input;
  migrated.meta = {
    name: proyecto.titulo,
    student: proyecto.estudiante,
    nn: String(proyecto.numeroLista),
  };
  migrated.case = {
    context: problematica.contexto,
    actors: Array.isArray(problematica.actores)
      ? problematica.actores.join(", ")
      : problematica.actores,
    processes: problematica.procesoAfectado,
  };
  migrated.requirements = input.requerimientos.map((row) => ({
    id: row.id,
    code: row.id,
    title: row.id,
    scope: row.id?.startsWith("RNF-") ? "Otra" : "Funcionalidad",
    description: row.descripcion,
    state: row.estado,
    notes: row.observacion,
  }));
  for (const row of input.pruebas || []) {
    const test = {
      id: row.id,
      code: row.id,
      title: row.titulo,
      date: row.fecha,
      host: row.servidor,
      objective: row.titulo,
      expected: row.esperado,
      command: row.procedimiento,
      actual: row.observado,
      state: "Parcial",
      evidenceNote: [row.evidencia, row.controles?.join(", ")]
        .filter(Boolean)
        .join(" · "),
    };
    const position = migrated.tests.findIndex(
      (item) => item.code === test.code,
    );
    if (position === -1) migrated.tests.push(test);
    else migrated.tests[position] = test;
  }
  return migrated;
}
function fromJSON(input) {
  if (
    input?.proyecto &&
    input?.problematica &&
    Array.isArray(input.requerimientos)
  )
    return fromJSON(migrateProject(input));
  if (!input || input.version !== 1)
    throw new Error("Selecciona un archivo JSON exportado desde este sistema.");
  const output = { version: 1, topology: checkedMap(input.topology) };
  function clean(row, fields, enforceRequired) {
    if (!row || typeof row !== "object" || Array.isArray(row))
      throw new Error("El archivo contiene un registro inválido.");
    const result = {};
    for (const spec of fields) {
      const value = row[spec.key];
      if (value === undefined || value === "") {
        if (enforceRequired && spec.required)
          throw new Error("Falta el campo «" + spec.label + "» en el JSON.");
        continue;
      }
      if (
        typeof value !== "string" ||
        !value.trim() ||
        (spec.type === "select" && !spec.choices.includes(value)) ||
        (spec.type === "url" && !webUrl(value)) ||
        (spec.type === "image" && !validImage(value)) ||
        (spec.type === "date" && !validDate(value)) ||
        (spec.key === "nn" && !/^\d{2}$/.test(value))
      )
        throw new Error("Dato inválido en «" + spec.label + "».");
      result[spec.key] = value;
    }
    return result;
  }
  for (const [key, fields] of Object.entries(forms))
    output[key] = clean(input[key], fields, false);
  for (const key of lists) {
    if (!Array.isArray(input[key]))
      throw new Error("Faltan los registros de «" + schemas[key].title + "».");
    const ids = new Set();
    output[key] = input[key].map((row) => {
      const values = clean(row, schemas[key].fields, true);
      if (typeof row.id !== "string" || !row.id.trim() || ids.has(row.id))
        throw new Error(
          "El archivo contiene identificadores duplicados o inválidos.",
        );
      ids.add(row.id);
      return { ...values, id: row.id };
    });
  }
  function links(row, fields) {
    for (const spec of fields) {
      if (
        spec.type === "ref" &&
        row[spec.key] &&
        !output[spec.collection].some((item) => item.id === row[spec.key])
      )
        throw new Error(
          "El archivo contiene un vínculo inválido en «" + spec.label + "».",
        );
    }
  }
  for (const [key, fields] of Object.entries(forms)) links(output[key], fields);
  for (const key of lists) {
    for (const row of output[key]) {
      links(row, schemas[key].fields);
      checkRow(key, row, output);
    }
  }
  for (const row of initial().tests) {
    if (!output.tests.some((item) => item.code === row.code)) {
      if (output.tests.some((item) => item.id === row.id))
        throw new Error(
          "Un identificador impide completar las pruebas obligatorias.",
        );
      output.tests.push(row);
    }
  }
  return output;
}
function referenceTo(key, value) {
  for (const [form, fields] of Object.entries(forms)) {
    if (
      fields.some(
        (spec) => spec.collection === key && project[form][spec.key] === value,
      )
    )
      return "el formulario de selección cloud";
  }
  for (const list of lists) {
    const record = project[list].find((row) =>
      schemas[list].fields.some(
        (spec) => spec.collection === key && row[spec.key] === value,
      ),
    );
    if (record) return "«" + label(record) + "»";
  }
  return "";
}
function downloadBlob(content, type, filename) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function exportProject() {
  downloadBlob(
    JSON.stringify(project, null, 2),
    "application/json",
    "proyecto-" + (project.meta.nn || "NN") + ".json",
  );
}
let saving = false;
async function perform(action) {
  if (saving) return;
  saving = true;
  try {
    await action();
  } catch (error) {
    notify(error?.message || "No se pudo guardar el proyecto.", "error");
  } finally {
    saving = false;
  }
}
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!form.matches("[data-meta],[data-collection]")) return;
  event.preventDefault();
  const button = form.querySelector("[type=submit],button:not([type])");
  perform(async () => {
    const inlineError = form.querySelector(".form-error");
    if (inlineError) inlineError.hidden = true;
    button.disabled = true;
    try {
      if (form.dataset.meta) {
        const key = form.dataset.meta;
        const values = await formValues(form, forms[key]);
        await commit({ ...project, [key]: values });
      } else {
        const key = form.dataset.collection;
        const existing = byId(key, form.dataset.id);
        const values = await formValues(form, schemas[key].fields, existing);
        const row = { ...values, id: existing?.id || id() };
        if (row.code) row.code = row.code.toUpperCase();
        checkRow(key, row, project);
        const rows = existing
          ? project[key].map((item) => (item.id === row.id ? row : item))
          : [...project[key], row];
        await commit({ ...project, [key]: rows });
        $("editor").close();
      }
      render();
      notify(
        db
          ? "Cambios guardados."
          : "Cambios aplicados. Exporta el JSON para conservarlos.",
      );
    } catch (error) {
      if (!inlineError) throw error;
      inlineError.hidden = false;
      inlineError.textContent =
        error?.message || "No se pudo guardar el registro.";
    } finally {
      button.disabled = false;
    }
  });
});
document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || !ready) return;
  const { go, add, edit, delete: remove, id: recordId } = button.dataset;
  if (button.dataset.mapType || button.dataset.mapAction) {
    if (!saving)
      handleMapClick(button).catch((error) => notify(error.message, "error"));
  } else if (go) {
    mapDrag = null;
    current = go;
    render(true);
  } else if (add) {
    openEditor(add);
  } else if (edit) {
    const record = byId(edit, recordId);
    if (record) openEditor(edit, record);
  } else if (remove) {
    const record = byId(remove, recordId);
    const reference = referenceTo(remove, recordId);
    if (reference) {
      notify("Quita primero el vínculo en " + reference + ".", "warning");
      return;
    }
    if (record) {
      perform(async () => {
        if (
          !(await confirmar("¿Eliminar «" + label(record) + "»?", "Eliminar"))
        )
          return;
        await commit({
          ...project,
          [remove]: project[remove].filter((row) => row.id !== recordId),
        });
        render();
        notify("Registro eliminado.");
      });
    }
  } else if (button.id === "cancel-edit") {
    $("editor").close();
  } else if (button.id === "import-button") {
    $("import-file").click();
  } else if (button.id === "export-button") {
    exportProject();
    notify("Archivo JSON preparado para descargar.");
  } else if (button.id === "print-button") {
    perform(async () => {
      const printView = $("print-view");
      printView.innerHTML = reportHTML("print");
      await Promise.all(
        [...printView.querySelectorAll("img")].map((image) =>
          image.decode().catch(() => {}),
        ),
      );
      const originalTitle = document.title;
      document.title =
        "Informe técnico - Proyecto " + (project.meta.nn || "NN");
      window.print();
      document.title = originalTitle;
    });
  }
});
$("import-file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  perform(async () => {
    let decoded;
    try {
      decoded = JSON.parse(await file.text());
    } catch {
      throw new Error("El archivo no contiene JSON válido.");
    }
    const next = fromJSON(decoded);
    const hasData =
      mapState().nodes.length ||
      Object.keys(project.meta).length ||
      Object.keys(project.case).length ||
      Object.keys(project.cloud).length ||
      Object.keys(project.build).length ||
      lists.some((key) =>
        key === "tests"
          ? project.tests.length !== baseTests.length ||
            project.tests.some(
              (row) =>
                row.command ||
                row.actual ||
                row.control ||
                row.evidence ||
                !baseTests.some(
                  ([code, title, objective, expected]) =>
                    row.code === code &&
                    row.title === title &&
                    row.objective === objective &&
                    row.expected === expected,
                ),
            )
          : project[key].length,
      );
    if (
      hasData &&
      !(await confirmar(
        "¿Reemplazar el proyecto abierto con el JSON importado?",
        "Importar",
      ))
    )
      return;
    await commit(next);
    mapSelected = "";
    mapConnecting = false;
    current = "dashboard";
    render(true);
    notify("Proyecto restaurado, incluidas las evidencias.");
  });
});
window.addEventListener("beforeprint", () => {
  if (!$("print-view").firstChild)
    $("print-view").innerHTML = reportHTML("print");
});
window.addEventListener("afterprint", () => {
  $("print-view").textContent = "";
});
const controlCatalog = [
  ["AC-2", "Gestión de cuentas", "Identidad"],
  ["AC-3", "Aplicación de controles de acceso", "Identidad"],
  ["AC-5", "Separación de funciones", "Identidad"],
  ["AC-6", "Mínimo privilegio", "Identidad"],
  ["AC-17", "Acceso remoto", "Identidad"],
  [
    "IA-2",
    "Identificación y autenticación de usuarios de la organización",
    "Identidad",
  ],
  [
    "IA-2(1)",
    "Autenticación multifactor para cuentas privilegiadas",
    "Identidad",
  ],
  [
    "IA-2(2)",
    "Autenticación multifactor para cuentas no privilegiadas",
    "Identidad",
  ],
  ["IA-5", "Gestión de autenticadores", "Identidad"],
  ["AU-2", "Registro de eventos"],
  ["AU-3", "Contenido de los registros de auditoría"],
  ["AU-6", "Revisión, análisis e informes de auditoría"],
  ["AU-9", "Protección de la información de auditoría"],
  ["AU-11", "Retención de registros de auditoría"],
  ["AU-12", "Generación de registros de auditoría"],
  ["CA-7", "Monitoreo continuo"],
  ["CM-2", "Configuración base"],
  ["CM-6", "Parámetros de configuración"],
  ["CM-7", "Funcionalidad mínima"],
  ["CP-2", "Plan de contingencia"],
  ["CP-4", "Pruebas del plan de contingencia"],
  ["CP-9", "Respaldo del sistema"],
  ["CP-10", "Recuperación y reconstitución del sistema"],
  ["IR-4", "Gestión de incidentes"],
  ["SC-7", "Protección de límites de red", "Red"],
  ["SC-8", "Confidencialidad e integridad de la transmisión", "Red"],
  ["SC-12", "Establecimiento y gestión de claves criptográficas"],
  ["SC-13", "Protección criptográfica"],
  ["SC-28", "Protección de información en reposo"],
  ["SI-2", "Corrección de fallas"],
  ["SI-4", "Monitoreo del sistema"],
  ["SI-7", "Integridad de software, firmware e información"],
  ["SI-10", "Validación de entradas de información", "Aplicación"],
];
function catalogPicker(code) {
  const known = controlCatalog.some(([value]) => value === code);
  const used = new Set(project.controls.map((row) => row.code));
  const options = controlCatalog
    .map(
      ([value, title]) =>
        '<option value="' +
        value +
        '"' +
        (code === value ? " selected" : "") +
        (used.has(value) && code !== value ? " disabled" : "") +
        ">" +
        value +
        " · " +
        safe(title) +
        (used.has(value) && code !== value ? " (registrado)" : "") +
        "</option>",
    )
    .join("");
  return (
    '<div class="field full catalog-field"><label for="control-catalog">Elegir control del catálogo NIST</label><select id="control-catalog"><option value="">Selecciona por código o nombre</option>' +
    options +
    '<option value="custom"' +
    (code && !known ? " selected" : "") +
    ">Otro control (ingreso manual)</option></select>" +
    '<small>Selección para proyectos cloud basada en <a href="https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final" target="_blank" rel="noopener noreferrer">NIST SP 800-53 Rev. 5</a>.</small></div>'
  );
}
const mapTypes = {
  internet: ["Internet", "WAN", "#296d9d"],
  vpc: ["VPC", "VPC", "#5845a0"],
  public: ["Subred pública", "PUB", "#297a63"],
  private: ["Subred privada", "PRV", "#5845a0"],
  gateway: ["Internet Gateway", "IGW", "#704db1"],
  nat: ["NAT Gateway", "NAT", "#704db1"],
  route: ["Tabla de rutas", "RT", "#297a63"],
  security: ["Security Group", "SG", "#a5513c"],
  ec2: ["Instancia EC2", "EC2", "#a25216"],
  database: ["Base de datos", "BD", "#6751a3"],
  balancer: ["Balanceador", "LB", "#296d9d"],
  storage: ["Almacenamiento", "VOL", "#297a63"],
};
const emptyMap = () => ({ nodes: [], links: [], zones: false });
let mapSelected = "",
  mapConnecting = false,
  mapAnimation = true,
  mapDrag = null,
  skipMapClick = 0,
  suppressClickElement = null;
const mapState = () => project.topology || emptyMap();
const mapWidth = 980,
  mapHeight = 566;
const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
const mapPoint = (x, y) => ({
  x: Math.round(clamp(x, 82, mapWidth - 82)),
  y: Math.round(clamp(y, 42, mapHeight - 42)),
});
const shortened = (value, size) =>
  value.length > size ? value.slice(0, size - 1) + "…" : value;
function templateMap() {
  const nn = project.meta.nn || "NN";
  const nodes = [
    ["internet", "Internet", "Tráfico público", 111, 159],
    ["gateway", "IGW-" + nn, "Adjunto a la VPC", 319, 159],
    ["ec2", "web-" + nn, "EC2 · Aplicación web", 557, 320],
    ["database", "bd-" + nn, "EC2 · Base de datos", 821, 320],
    ["route", "Rutas públicas", "0.0.0.0/0 → IGW", 319, 320],
    ["route", "Rutas privadas", "Ruta local", 821, 148],
    ["security", "sg-web-" + nn, "HTTP/HTTPS · SSH admin", 557, 453],
    ["security", "sg-bd-" + nn, "BD y SSH desde web", 821, 453],
  ].map(([type, name, detail, x, y]) => ({
    id: id(),
    type,
    name,
    detail,
    x,
    y,
  }));
  const links = [
    [0, 1, "Internet"],
    [1, 4, "Ruta pública"],
    [4, 2, ""],
    [2, 3, "Puerto BD"],
    [2, 6, ""],
    [5, 3, "Asociación"],
    [3, 7, ""],
  ].map(([from, to, label]) => ({
    id: id(),
    from: nodes[from].id,
    to: nodes[to].id,
    label,
  }));
  return { nodes, links, zones: true };
}
function checkedMap(value) {
  if (value === undefined) return emptyMap();
  if (
    !value ||
    !Array.isArray(value.nodes) ||
    !Array.isArray(value.links) ||
    typeof value.zones !== "boolean"
  )
    throw new Error("El JSON contiene una topología inválida.");
  const ids = new Set();
  function recordID(entry) {
    if (
      !entry ||
      typeof entry.id !== "string" ||
      !entry.id ||
      ids.has(entry.id)
    )
      throw new Error(
        "La topología tiene identificadores inválidos o repetidos.",
      );
    ids.add(entry.id);
  }
  const nodes = value.nodes.map((node) => {
    recordID(node);
    if (
      !Object.hasOwn(mapTypes, node.type) ||
      typeof node.name !== "string" ||
      !node.name.trim() ||
      node.name.length > 80 ||
      typeof node.detail !== "string" ||
      node.detail.length > 120 ||
      !Number.isFinite(node.x) ||
      !Number.isFinite(node.y) ||
      node.x < 82 ||
      node.x > mapWidth - 82 ||
      node.y < 42 ||
      node.y > mapHeight - 42
    )
      throw new Error("El JSON contiene un componente de red inválido.");
    return {
      id: node.id,
      type: node.type,
      name: node.name,
      detail: node.detail,
      x: node.x,
      y: node.y,
    };
  });
  const nodeIDs = new Set(ids);
  const pairs = new Set();
  const links = value.links.map((link) => {
    recordID(link);
    const pair = JSON.stringify([link.from, link.to]);
    if (
      !nodeIDs.has(link.from) ||
      !nodeIDs.has(link.to) ||
      link.from === link.to ||
      pairs.has(pair) ||
      typeof link.label !== "string" ||
      link.label.length > 60
    )
      throw new Error("El JSON contiene una conexión inválida.");
    pairs.add(pair);
    return { id: link.id, from: link.from, to: link.to, label: link.label };
  });
  return { nodes, links, zones: value.zones };
}
function mapLine(from, to) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return null;
  const edge = (x, y) => 1 / Math.max(Math.abs(x) / 73, Math.abs(y) / 30);
  const scale = edge(dx, dy);
  const a = { x: from.x + dx * scale, y: from.y + dy * scale };
  const b = { x: to.x - dx * scale, y: to.y - dy * scale };
  if ((b.x - a.x) * dx + (b.y - a.y) * dy <= 0) return null;
  const cx = (a.x + b.x) / 2,
    cy = (a.y + b.y) / 2;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const path = horizontal
    ? "M " +
      a.x +
      " " +
      a.y +
      " C " +
      cx +
      " " +
      a.y +
      " " +
      cx +
      " " +
      b.y +
      " " +
      b.x +
      " " +
      b.y
    : "M " +
      a.x +
      " " +
      a.y +
      " C " +
      a.x +
      " " +
      cy +
      " " +
      b.x +
      " " +
      cy +
      " " +
      b.x +
      " " +
      b.y;
  return { path, cx, cy };
}
function mapLinks(topology, prefix, animated) {
  const nodes = new Map(topology.nodes.map((node) => [node.id, node]));
  return topology.links
    .map((link) => {
      const line = mapLine(nodes.get(link.from), nodes.get(link.to));
      if (!line) return "";
      const label = shortened(link.label, 26);
      return (
        "<g><title>" +
        safe(
          link.label ||
            nodes.get(link.from).name + " a " + nodes.get(link.to).name,
        ) +
        '</title><path class="map-wire" d="' +
        line.path +
        '" marker-end="url(#' +
        prefix +
        '-arrow)"/>' +
        (animated
          ? '<path class="map-flow" d="' + line.path + '" aria-hidden="true"/>'
          : "") +
        (label
          ? '<text class="map-label" x="' +
            line.cx +
            '" y="' +
            (line.cy - 8) +
            '" text-anchor="middle">' +
            safe(label) +
            "</text>"
          : "") +
        "</g>"
      );
    })
    .join("");
}
function mapNode(node, editor) {
  const [type, icon, color] = mapTypes[node.type];
  const selected = editor && node.id === mapSelected;
  return (
    '<g transform="translate(' +
    node.x +
    "," +
    node.y +
    ')"' +
    (editor
      ? ' class="map-node' +
        (selected ? " selected" : "") +
        '" role="button" tabindex="0" aria-pressed="' +
        selected +
        '" aria-label="' +
        safe(node.name + ", " + type) +
        '" data-map-node="' +
        safe(node.id) +
        '"'
      : "") +
    ">" +
    "<title>" +
    safe(type + " · " + node.name + (node.detail ? " · " + node.detail : "")) +
    '</title><rect class="map-node-frame" x="-73" y="-29" width="146" height="58" rx="10" fill="#fff" stroke="#9db4bf"/>' +
    '<rect x="-65" y="-17" width="33" height="34" rx="8" fill="' +
    color +
    '"/><text x="-48.5" y="4" text-anchor="middle" class="map-icon">' +
    icon +
    "</text>" +
    '<text x="-26" y="-3" class="map-name">' +
    safe(shortened(node.name, 15)) +
    '</text><text x="-26" y="14" class="map-detail">' +
    safe(shortened(node.detail || type, 18)) +
    "</text></g>"
  );
}
function mapSVG(topology, prefix, editor = false) {
  const template = topology.zones;
  const nn = safe(project.meta.nn || "NN");
  const octet = project.meta.nn ? Number(project.meta.nn) : "NN";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    mapWidth +
    " " +
    mapHeight +
    '" class="topology-svg" role="' +
    (editor ? 'group" id="topology-canvas' : "img") +
    '" aria-label="Mapa de infraestructura cloud"><title>Topología de infraestructura cloud</title>' +
    "<style>.topology-svg{display:block;width:100%;height:auto;font-family:system-ui,sans-serif}.map-wire{fill:none;stroke:#466e75;stroke-width:2;stroke-linecap:round}.map-flow{fill:none;stroke:#53c991;stroke-width:3;stroke-dasharray:5 12;animation:cloudflow 1s linear infinite;pointer-events:none}@keyframes cloudflow{to{stroke-dashoffset:-34}}@media(prefers-reduced-motion:reduce){.map-flow{animation:none}}.map-node{cursor:grab;touch-action:none;outline:none}.map-node:active{cursor:grabbing}.map-node:hover .map-node-frame,.map-node:focus .map-node-frame,.map-node.selected .map-node-frame{stroke:#0a7355;stroke-width:2.5}.map-icon{fill:white;font-size:10px;font-weight:800}.map-name{fill:#142a3a;font-size:12px;font-weight:750}.map-detail{fill:#425866;font-size:9px}.map-label{fill:#28504c;stroke:#f7fbfb;stroke-width:4;paint-order:stroke;font-size:11px;font-weight:700}.map-zone{fill:#264952;font-size:13px;font-weight:760}.map-vpc{fill:#193c46;font-size:15px;font-weight:800}</style>" +
    '<defs><pattern id="' +
    prefix +
    '-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#cbdcde"/></pattern>' +
    '<marker id="' +
    prefix +
    '-arrow" viewBox="0 0 9 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 9 4 0 8Z" fill="#466e75"/></marker></defs>' +
    '<rect width="980" height="566" rx="12" fill="#f6fafb"/><rect width="980" height="566" rx="12" fill="url(#' +
    prefix +
    '-grid)"/>' +
    (template
      ? '<rect x="219" y="40" width="732" height="504" rx="17" fill="#edf5f6" fill-opacity=".8" stroke="#7391a4" stroke-dasharray="7 5"/><text x="239" y="69" class="map-vpc">VPC-' +
        nn +
        " · 10." +
        octet +
        ".0.0/16</text>" +
        '<rect x="239" y="210" width="411" height="274" rx="13" fill="#e2f5ec" stroke="#79b9a0"/><text x="255" y="260" class="map-zone">Subred pública · 10.' +
        octet +
        ".1.0/24</text>" +
        '<rect x="670" y="210" width="259" height="312" rx="13" fill="#eeeafb" stroke="#aa9bd4"/><text x="686" y="260" class="map-zone">Subred privada · 10.' +
        octet +
        ".2.0/24</text>"
      : "") +
    "<g " +
    (editor ? 'id="topology-wires"' : "") +
    ">" +
    mapLinks(topology, prefix, editor && mapAnimation) +
    "</g>" +
    topology.nodes.map((node) => mapNode(node, editor)).join("") +
    "</svg>"
  );
}
function mapInspector() {
  const { nodes, links } = mapState();
  const node = nodes.find((item) => item.id === mapSelected);
  if (!node)
    return '<p class="muted">Selecciona un componente para editar su nombre y sus conexiones.</p>';
  return (
    '<form id="map-node-form"><div class="forms"><div class="field"><label for="map-name">Nombre del componente</label><input id="map-name" name="name" maxlength="80" required value="' +
    safe(node.name) +
    '"></div>' +
    '<div class="field"><label for="map-detail">Detalle (CIDR, puerto o función)</label><input id="map-detail" name="detail" maxlength="120" value="' +
    safe(node.detail) +
    '"></div></div>' +
    '<div class="actions form-actions"><button class="btn primary small">Guardar componente</button><button type="button" class="btn small danger" data-map-action="remove">Eliminar componente</button></div></form>' +
    '<div class="map-link-list">' +
    links
      .filter((link) => link.from === node.id || link.to === node.id)
      .map((link, index) => {
        const from = nodes.find((item) => item.id === link.from).name,
          to = nodes.find((item) => item.id === link.to).name;
        return (
          '<form class="map-link-form" data-map-link="' +
          safe(link.id) +
          '"><div class="field"><label for="map-link-' +
          index +
          '">' +
          safe(from + " → " + to) +
          '</label><input id="map-link-' +
          index +
          '" name="label" maxlength="60" placeholder="Etiqueta de la conexión" value="' +
          safe(link.label) +
          '"></div>' +
          '<button class="btn small">Guardar etiqueta</button><button type="button" class="btn small danger" data-map-action="unlink" data-id="' +
          safe(link.id) +
          '">Quitar conexión</button></form>'
        );
      })
      .join("") +
    "</div>"
  );
}
function mapView() {
  const topology = mapState();
  return (
    header(
      "Mapa de infraestructura",
      "Arrastra componentes al lienzo, conéctalos y organiza tu arquitectura cloud.",
    ) +
    '<section class="card map-card"><div class="map-toolbar split"><div class="actions"><button class="btn primary" data-map-action="connect" aria-pressed="' +
    mapConnecting +
    '">' +
    (mapConnecting ? "Cancelar conexión" : "Conectar componentes") +
    "</button>" +
    '<button class="btn" data-map-action="template">Cargar plantilla AWS</button><button class="btn" data-map-action="download" ' +
    (!topology.nodes.length ? "disabled" : "") +
    ">Descargar SVG</button></div>" +
    '<label class="map-option"><input type="checkbox" id="topology-animation" ' +
    (mapAnimation ? "checked" : "") +
    "> Animar conexiones</label></div>" +
    '<div class="map-workspace"><div class="map-palette" aria-label="Componentes disponibles"><h2>Componentes</h2>' +
    Object.entries(mapTypes)
      .map(
        ([type, [title, icon, color]]) =>
          '<button class="map-tool" draggable="true" data-map-type="' +
          type +
          '"><span style="--type-color:' +
          color +
          '">' +
          icon +
          "</span>" +
          title +
          "</button>",
      )
      .join("") +
    "</div>" +
    '<div class="map-stage"><div id="map-status" class="map-status" role="status">' +
    (mapConnecting
      ? mapSelected
        ? "Selecciona el destino de la conexión."
        : "Selecciona el origen de la conexión."
      : topology.nodes.length
        ? "Mueve los componentes o selecciónalos para editar."
        : "Arrastra un componente o selecciónalo en la lista.") +
    "</div>" +
    '<div class="map-scroll">' +
    mapSVG(topology, "editor", true) +
    '</div><div class="map-summary">' +
    topology.nodes.length +
    " componentes · " +
    topology.links.length +
    " conexiones</div></div></div></section>" +
    '<section class="card"><h2>Detalles del mapa</h2><div id="map-inspector">' +
    mapInspector() +
    "</div></section>"
  );
}
function mapReport(prefix) {
  const topology = mapState();
  if (!topology.nodes.length) return "";
  return sub(
    "Mapa de infraestructura",
    '<figure class="map-report">' +
      mapSVG(topology, prefix) +
      "</figure>" +
      table(
        ["Componente", "Tipo", "Detalle"],
        topology.nodes.map((node) => [
          node.name,
          mapTypes[node.type][0],
          node.detail,
        ]),
      ),
  );
}
function redrawMap(focusID) {
  if (current !== "topology") return;
  const scroller = document.querySelector(".map-scroll");
  const scrollLeft = scroller?.scrollLeft || 0;
  $("main").innerHTML = mapView();
  document.querySelector(".map-scroll").scrollLeft = scrollLeft;
  if (focusID)
    [...document.querySelectorAll("[data-map-node]")]
      .find((node) => node.dataset.mapNode === focusID)
      ?.focus({ preventScroll: true });
}
function saveMap(topology, selected = mapSelected, focusID = "") {
  return perform(async () => {
    try {
      await commit({ ...project, topology });
      mapSelected = selected;
    } finally {
      redrawMap(focusID);
    }
  });
}
function newMapNode(type, point) {
  const topology = mapState();
  if (!Object.hasOwn(mapTypes, type)) return;
  const slot = topology.nodes.length % 24;
  const where =
    point || mapPoint(140 + (slot % 5) * 174, 112 + Math.floor(slot / 5) * 90);
  const node = {
    id: id(),
    type,
    name: mapTypes[type][0],
    detail: "",
    ...where,
  };
  return saveMap(
    { ...topology, nodes: [...topology.nodes, node] },
    node.id,
    node.id,
  );
}
function selectMapNode(nodeID) {
  const topology = mapState();
  if (mapConnecting && mapSelected && mapSelected !== nodeID) {
    if (
      topology.links.some(
        (link) => link.from === mapSelected && link.to === nodeID,
      )
    ) {
      notify("Ya hay una conexión en esa dirección.");
      return;
    }
    const link = { id: id(), from: mapSelected, to: nodeID, label: "" };
    mapConnecting = false;
    return saveMap(
      { ...topology, links: [...topology.links, link] },
      mapSelected,
      mapSelected,
    );
  }
  mapSelected = nodeID;
  redrawMap(nodeID);
}
function eventMapPoint(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}
async function handleMapClick(button) {
  const action = button.dataset.mapAction;
  const topology = mapState();
  if (button.dataset.mapType) {
    newMapNode(button.dataset.mapType);
  } else if (action === "template") {
    if (
      topology.nodes.length &&
      !(await confirmar(
        "¿Reemplazar el mapa actual con la plantilla?",
        "Cargar plantilla",
      ))
    )
      return;
    mapConnecting = false;
    saveMap(templateMap(), "");
  } else if (action === "connect") {
    mapConnecting = !mapConnecting;
    redrawMap();
    document.querySelector('[data-map-action="connect"]')?.focus();
  } else if (action === "remove") {
    if (
      !mapSelected ||
      !(await confirmar(
        "¿Eliminar el componente y sus conexiones?",
        "Eliminar",
      ))
    )
      return;
    mapConnecting = false;
    saveMap(
      {
        ...topology,
        nodes: topology.nodes.filter((node) => node.id !== mapSelected),
        links: topology.links.filter(
          (link) => link.from !== mapSelected && link.to !== mapSelected,
        ),
      },
      "",
    );
  } else if (action === "unlink") {
    saveMap({
      ...topology,
      links: topology.links.filter((link) => link.id !== button.dataset.id),
    });
  } else if (action === "download") {
    downloadBlob(
      mapSVG(topology, "archivo"),
      "image/svg+xml;charset=utf-8",
      "topologia-" + (project.meta.nn || "NN") + ".svg",
    );
  }
}
document.addEventListener("click", (event) => {
  const node = event.target.closest("[data-map-node]");
  if (node && current === "topology" && !saving) {
    if (suppressClickElement === node && performance.now() < skipMapClick)
      return;
    selectMapNode(node.dataset.mapNode);
  }
});
document.addEventListener("change", (event) => {
  if (event.target.id === "control-catalog") {
    const entry = controlCatalog.find(([code]) => code === event.target.value);
    const form = event.target.form;
    if (entry) {
      form.elements.code.value = entry[0];
      form.elements.title.value = entry[1];
      if (entry[2]) form.elements.layer.value = entry[2];
    } else if (event.target.value === "custom") {
      form.elements.code.focus();
    }
  } else if (event.target.id === "topology-animation") {
    mapAnimation = event.target.checked;
    $("topology-wires").innerHTML = mapLinks(
      mapState(),
      "editor",
      mapAnimation,
    );
  }
});
document.addEventListener("dragstart", (event) => {
  const source = event.target.closest("[data-map-type]");
  if (!source) return;
  event.dataTransfer.setData(
    "application/x-cloud-component",
    source.dataset.mapType,
  );
  event.dataTransfer.effectAllowed = "copy";
});
document.addEventListener("dragover", (event) => {
  if (
    event.target.closest("#topology-canvas") &&
    event.dataTransfer.types.includes("application/x-cloud-component")
  ) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }
});
document.addEventListener("drop", (event) => {
  const svg = event.target.closest("#topology-canvas");
  const type = event.dataTransfer.getData("application/x-cloud-component");
  if (!svg || !Object.hasOwn(mapTypes, type)) return;
  event.preventDefault();
  const { x, y } = eventMapPoint(svg, event);
  newMapNode(type, mapPoint(x, y));
});
document.addEventListener("pointerdown", (event) => {
  const element = event.target.closest("[data-map-node]");
  if (!element || event.button !== 0 || mapConnecting || saving) return;
  const svg = $("topology-canvas");
  const node = mapState().nodes.find(
    (item) => item.id === element.dataset.mapNode,
  );
  const start = eventMapPoint(svg, event);
  mapDrag = {
    pointer: event.pointerId,
    element,
    svg,
    node,
    start,
    point: null,
  };
  element.setPointerCapture(event.pointerId);
});
document.addEventListener("pointermove", (event) => {
  if (mapDrag?.pointer !== event.pointerId) return;
  const { svg, node, start, element } = mapDrag;
  const point = eventMapPoint(svg, event);
  if (!mapDrag.point && Math.hypot(point.x - start.x, point.y - start.y) < 4)
    return;
  const position = mapPoint(
    node.x + point.x - start.x,
    node.y + point.y - start.y,
  );
  mapDrag.point = position;
  element.setAttribute(
    "transform",
    "translate(" + position.x + "," + position.y + ")",
  );
  const topology = mapState();
  $("topology-wires").innerHTML = mapLinks(
    {
      ...topology,
      nodes: topology.nodes.map((item) =>
        item.id === node.id ? { ...item, ...position } : item,
      ),
    },
    "editor",
    mapAnimation,
  );
});
function endMapDrag(event, cancel) {
  if (mapDrag?.pointer !== event.pointerId) return;
  const { point, node, element } = mapDrag;
  mapDrag = null;
  if (!point) return;
  if (cancel) {
    redrawMap(node.id);
    return;
  }
  suppressClickElement = element;
  skipMapClick = performance.now() + 300;
  const topology = mapState();
  saveMap(
    {
      ...topology,
      nodes: topology.nodes.map((item) =>
        item.id === node.id ? { ...item, ...point } : item,
      ),
    },
    node.id,
    node.id,
  );
}
document.addEventListener("pointerup", (event) => endMapDrag(event, false));
document.addEventListener("pointercancel", (event) => endMapDrag(event, true));
document.addEventListener("keydown", (event) => {
  const element = event.target.closest("[data-map-node]");
  if (!element || saving) return;
  const nodeID = element.dataset.mapNode;
  if (["Enter", " "].includes(event.key)) {
    event.preventDefault();
    selectMapNode(nodeID);
  }
  const arrows = {
    ArrowUp: [0, -10],
    ArrowDown: [0, 10],
    ArrowLeft: [-10, 0],
    ArrowRight: [10, 0],
  };
  const shift = arrows[event.key];
  if (shift && !mapConnecting) {
    event.preventDefault();
    const topology = mapState();
    saveMap(
      {
        ...topology,
        nodes: topology.nodes.map((node) =>
          node.id === nodeID
            ? { ...node, ...mapPoint(node.x + shift[0], node.y + shift[1]) }
            : node,
        ),
      },
      nodeID,
      nodeID,
    );
  }
});
document.addEventListener("submit", (event) => {
  const form = event.target;
  if (form.id !== "map-node-form" && !form.matches("[data-map-link]")) return;
  event.preventDefault();
  const topology = mapState();
  if (form.id === "map-node-form") {
    const name = form.elements.name.value.trim();
    if (!name) {
      notify("Escribe el nombre del componente.");
      return;
    }
    saveMap({
      ...topology,
      nodes: topology.nodes.map((node) =>
        node.id === mapSelected
          ? { ...node, name, detail: form.elements.detail.value.trim() }
          : node,
      ),
    });
  } else {
    saveMap({
      ...topology,
      links: topology.links.map((link) =>
        link.id === form.dataset.mapLink
          ? { ...link, label: form.elements.label.value.trim() }
          : link,
      ),
    });
  }
});

(async () => {
  try {
    db = await openDatabase();
    const saved = await storedProject();
    if (saved) project = fromJSON(saved);
  } catch {
    db = null;
    $("storage-label").textContent =
      "Almacenamiento no disponible. Exporta el JSON antes de cerrar.";
  }
  if (!project.meta.name) {
    try {
      const response = await fetch("./data/proyecto-20.json");
      if (!response.ok) throw new Error("No se pudo leer el archivo inicial.");
      project = fromJSON(await response.json());
    } catch {
      notify(
        "No se pudieron cargar los datos iniciales. Puedes importar el JSON del proyecto.",
        "warning",
      );
    }
  }
  ready = true;
  render();
})();
