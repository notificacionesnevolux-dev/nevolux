const session = requireRole("admin");
if (session) document.getElementById("session-nombre").textContent = session.nombre || "Admin";

// ---------- navegación ----------
const views = ["estudiantes", "asesores", "quejas", "deshabilitadas"];

// ---------- navegación móvil: pantalla completa con botón de regresar ----------
function obtenerBtnRegresarMovil() {
  let btn = document.getElementById("btn-regresar-movil");
  if (!btn) {
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-regresar-movil";
    btn.className = "btn btn-ghost btn-regresar-movil";
    btn.textContent = "← Regresar al menú";
    btn.addEventListener("click", () => {
      document.querySelector(".app-shell").classList.remove("mobile-contenido-activo");
      window.scrollTo(0, 0);
    });
    document.querySelector(".main").prepend(btn);
  }
  return btn;
}
obtenerBtnRegresarMovil();

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    views.forEach((v) => document.getElementById(`view-${v}`).classList.add("hidden"));
    document.getElementById(`view-${item.dataset.view}`).classList.remove("hidden");
    if (item.dataset.view === "asesores") cargarAsesores();
    if (item.dataset.view === "quejas") cargarQuejas();
    if (item.dataset.view === "deshabilitadas") cargarCuentasDeshabilitadas();
    // En celular, al elegir una opción se oculta el menú y se muestra solo
    // el contenido con el botón de regresar. En computadora no aplica.
    if (window.matchMedia("(max-width: 900px)").matches) {
      document.querySelector(".app-shell").classList.add("mobile-contenido-activo");
      window.scrollTo(0, 0);
    }
  });
});

// ---------- estudiantes ----------
let estudiantesCache = [];

async function cargarEstudiantes() {
  const empty = document.getElementById("estudiantes-empty");
  try {
    const estudiantes = await apiFetch(ENDPOINTS.adminEstudiantes);
    estudiantesCache = Array.isArray(estudiantes) ? estudiantes : estudiantes.estudiantes || [];
    document.getElementById("estudiantes-total").textContent = estudiantesCache.length;
    const filtro = document.getElementById("buscador-matricula").value;
    renderEstudiantes(filtrarEstudiantes(filtro));
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

function filtrarEstudiantes(texto) {
  const q = (texto || "").trim().toLowerCase();
  if (!q) return estudiantesCache;
  return estudiantesCache.filter((u) => {
    const matricula = (u.matricula || "").toLowerCase();
    const nombreCompleto = [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(" ").toLowerCase();
    return matricula.includes(q) || nombreCompleto.includes(q);
  });
}

function renderEstudiantes(lista) {
  const tbody = document.querySelector("#tabla-estudiantes tbody");
  const empty = document.getElementById("estudiantes-empty");
  tbody.innerHTML = "";
  if (lista.length === 0) {
    empty.textContent = "No hay estudiantes registrados.";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");
  lista.forEach((u) => {
    const nombreCompleto = [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(" ");
    const tr = document.createElement("tr");
    tr.innerHTML = `<td data-label="Nombre">${nombreCompleto}</td>
      <td data-label="Correo">${u.correo}</td>
      <td data-label="Matrícula">${u.matricula ?? "—"}</td>
      <td data-label="Carrera">${u.carrera ?? "—"}</td>
      <td data-label="Cuatrimestre">${u.cuatrimestre ?? "—"}</td>
      <td data-label="">
        <button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="abrirEditarEstudiante(${u.usuario_id})">Editar</button>
        <button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="restablecerPassword(${u.usuario_id})">Restablecer clave</button>
        ${
          u.activo === 0
            ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="habilitarCuenta(${u.usuario_id})">Habilitar</button>`
            : `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="deshabilitarCuenta(${u.usuario_id})">Deshabilitar</button>`
        }
        <button class="btn btn-danger" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="eliminarCuenta(${u.usuario_id})">Eliminar</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

document.getElementById("buscador-matricula").addEventListener("input", (e) => {
  renderEstudiantes(filtrarEstudiantes(e.target.value));
});

// ---------- editar estudiante (admin) ----------
let estudianteEditandoId = null;

function abrirEditarEstudiante(id) {
  const u = estudiantesCache.find((x) => x.usuario_id === id);
  if (!u) return;
  estudianteEditandoId = id;
  document.getElementById("ee-nombre").value = u.nombre || "";
  document.getElementById("ee-ap").value = u.apellido_paterno || "";
  document.getElementById("ee-am").value = u.apellido_materno || "";
  document.getElementById("ee-correo").value = u.correo || "";
  document.getElementById("ee-matricula").value = u.matricula || "";
  document.getElementById("ee-cuatrimestre").value = u.cuatrimestre || "";
  document.getElementById("ee-carrera").value = u.carrera || "Desarrollo de Software";
  document.getElementById("ee-fecha-nacimiento").value = formatearFechaInput(u.fecha_nacimiento);
  const msg = document.getElementById("editar-estudiante-msg");
  msg.textContent = "";
  msg.classList.remove("show", "error", "ok");
  document.getElementById("modal-editar-estudiante").style.display = "flex";
}

document.getElementById("modal-editar-cerrar").addEventListener("click", () => {
  document.getElementById("modal-editar-estudiante").style.display = "none";
});

document.getElementById("form-editar-estudiante").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("editar-estudiante-msg");
  msg.textContent = "";
  msg.classList.remove("show", "error", "ok");
  const datos = {
    nombre: document.getElementById("ee-nombre").value.trim(),
    apellido_paterno: document.getElementById("ee-ap").value.trim(),
    apellido_materno: document.getElementById("ee-am").value.trim(),
    correo: document.getElementById("ee-correo").value.trim(),
    matricula: document.getElementById("ee-matricula").value.trim(),
    cuatrimestre: Number(document.getElementById("ee-cuatrimestre").value),
    carrera: document.getElementById("ee-carrera").value,
    fecha_nacimiento: document.getElementById("ee-fecha-nacimiento").value || null,
  };
  try {
    await apiFetch(ENDPOINTS.adminEditarEstudiante(estudianteEditandoId), { method: "PUT", body: datos });
    document.getElementById("modal-editar-estudiante").style.display = "none";
    cargarEstudiantes();
  } catch (err) {
    msg.textContent = err.message;
    msg.classList.add("show", "error");
  }
});

// ---------- asesores ----------
let asesoresCache = [];

async function cargarAsesores() {
  const empty = document.getElementById("asesores-empty");
  try {
    const asesores = await apiFetch(ENDPOINTS.adminAsesores);
    asesoresCache = Array.isArray(asesores) ? asesores : asesores.asesores || [];
    document.getElementById("asesores-total").textContent = asesoresCache.length;
    const filtro = document.getElementById("buscador-matricula-asesor").value;
    renderAsesores(filtrarAsesores(filtro));
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

function filtrarAsesores(texto) {
  const q = (texto || "").trim().toLowerCase();
  if (!q) return asesoresCache;
  return asesoresCache.filter((u) => {
    const matricula = (u.matricula || "").toLowerCase();
    const nombreCompleto = [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(" ").toLowerCase();
    return matricula.includes(q) || nombreCompleto.includes(q);
  });
}

function renderAsesores(lista) {
  const tbody = document.querySelector("#tabla-asesores tbody");
  const empty = document.getElementById("asesores-empty");
  tbody.innerHTML = "";
  if (lista.length === 0) {
    empty.textContent = "No hay asesores registrados.";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");
  lista.forEach((u) => {
    const nombreCompleto = [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(" ");
    const materias = u.materias || [];
    const materiasHtml = materias.length
      ? materias
          .map((m, idx) => {
            const aprobado = m.estatus ? m.estatus === "aprobado" : m.aprobado === true;
            const pendiente = m.estatus ? m.estatus !== "aprobado" : (m.aprobado === false || m.aprobado === null || m.aprobado === undefined);
            const enRevision = m.estatus === "en_revision";
            const asesorMateriaId = m.asesor_materia_id ?? m.id;
            return `<div style="padding:0.6rem 0; ${idx > 0 ? "border-top:1px solid rgba(255,255,255,0.08);" : ""}">
              <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                <span class="badge ${aprobado ? "badge-ok" : "badge-pending"}">${m.materia_nombre ?? m.nombre ?? m}</span>
                ${enRevision ? `<span style="color:var(--text-muted); font-size:0.75rem;">Examen aprobado — esperando tu decisión</span>` : ""}
              </div>
              <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-top:0.5rem;">
                <button class="btn btn-ghost" style="padding:0.25rem 0.7rem; font-size:0.74rem;" onclick="verDetalleIntento(${asesorMateriaId})">Ver examen</button>
                ${
                  pendiente
                    ? `<button class="btn btn-primary" style="padding:0.25rem 0.7rem; font-size:0.74rem;" onclick="revisarMateria(${asesorMateriaId}, true)">Aprobar</button>
                       <button class="btn btn-danger" style="padding:0.25rem 0.7rem; font-size:0.74rem;" onclick="revisarMateria(${asesorMateriaId}, false)">Rechazar</button>`
                    : ""
                }
              </div>
            </div>`;
          })
          .join("")
      : "—";
    const tr = document.createElement("tr");
    const calTexto = u.calificacion_total > 0
      ? `⭐ ${Number(u.calificacion_promedio).toFixed(1)} <span style="color:var(--text-muted); font-size:0.78rem;">(${u.calificacion_total})</span>
         <button class="btn btn-ghost" style="display:block; margin-top:0.3rem; padding:0.2rem 0.6rem; font-size:0.72rem;" onclick="verComentariosAsesorAdmin(${u.asesor_id})">Ver comentarios</button>`
      : `<span style="color:var(--text-muted); font-size:0.82rem;">Sin calificaciones</span>`;
    tr.innerHTML = `<td data-label="Nombre">${nombreCompleto}</td>
      <td data-label="Correo">${u.correo}</td>
      <td data-label="Carrera">${u.carrera ?? "—"}</td>
      <td data-label="Cuatrimestre">${u.cuatrimestre ?? "—"}</td>
      <td data-label="Calificación">${calTexto}</td>
      <td data-label="Materias">${materiasHtml}</td>
      <td data-label="">
        <button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="abrirEditarAsesor(${u.usuario_id})">Editar</button>
        <button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="restablecerPassword(${u.usuario_id})">Restablecer clave</button>
        ${
          u.activo === 0
            ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="habilitarCuenta(${u.usuario_id})">Habilitar</button>`
            : `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="deshabilitarCuenta(${u.usuario_id})">Deshabilitar</button>`
        }
        <button class="btn btn-danger" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="eliminarCuenta(${u.usuario_id})">Eliminar</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

document.getElementById("buscador-matricula-asesor").addEventListener("input", (e) => {
  renderAsesores(filtrarAsesores(e.target.value));
});

// ---------- editar asesor (admin) ----------
let asesorEditandoId = null;

// Convierte una fecha (que puede llegar como objeto Date de mysql2, como
// string ISO completo, o ya como "yyyy-mm-dd") al formato que espera un
// <input type="date">, sin arriesgarse a un corrimiento de dia por zona
// horaria al hacer new Date(...).toISOString() sobre algo que ya es string.
function formatearFechaInput(valor) {
  if (!valor) return "";
  const texto = typeof valor === "string" ? valor : new Date(valor).toISOString();
  return texto.slice(0, 10);
}

function abrirEditarAsesor(id) {
  const u = asesoresCache.find((x) => x.usuario_id === id);
  if (!u) return;
  asesorEditandoId = id;
  document.getElementById("ea-nombre").value = u.nombre || "";
  document.getElementById("ea-ap").value = u.apellido_paterno || "";
  document.getElementById("ea-am").value = u.apellido_materno || "";
  document.getElementById("ea-correo").value = u.correo || "";
  document.getElementById("ea-matricula").value = u.matricula || "";
  document.getElementById("ea-cuatrimestre").value = u.cuatrimestre || "";
  document.getElementById("ea-carrera").value = u.carrera || "Desarrollo de Software";
  document.getElementById("ea-fecha-nacimiento").value = formatearFechaInput(u.fecha_nacimiento);
  document.getElementById("ea-curriculum").value = u.curriculum || "";
  const msg = document.getElementById("editar-asesor-msg");
  msg.textContent = "";
  msg.classList.remove("show", "error", "ok");
  document.getElementById("modal-editar-asesor").style.display = "flex";
}

document.getElementById("modal-editar-asesor-cerrar").addEventListener("click", () => {
  document.getElementById("modal-editar-asesor").style.display = "none";
});

document.getElementById("form-editar-asesor").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("editar-asesor-msg");
  msg.textContent = "";
  msg.classList.remove("show", "error", "ok");
  const datos = {
    nombre: document.getElementById("ea-nombre").value.trim(),
    apellido_paterno: document.getElementById("ea-ap").value.trim(),
    apellido_materno: document.getElementById("ea-am").value.trim(),
    correo: document.getElementById("ea-correo").value.trim(),
    matricula: document.getElementById("ea-matricula").value.trim(),
    cuatrimestre: Number(document.getElementById("ea-cuatrimestre").value),
    carrera: document.getElementById("ea-carrera").value,
    fecha_nacimiento: document.getElementById("ea-fecha-nacimiento").value || null,
    curriculum: document.getElementById("ea-curriculum").value.trim(),
  };
  try {
    await apiFetch(ENDPOINTS.adminEditarAsesor(asesorEditandoId), { method: "PUT", body: datos });
    document.getElementById("modal-editar-asesor").style.display = "none";
    cargarAsesores();
  } catch (err) {
    msg.textContent = err.message;
    msg.classList.add("show", "error");
  }
});

async function revisarMateria(asesorMateriaId, aprobar) {
  try {
    await apiFetch(ENDPOINTS.adminRevisarAsesorMateria(asesorMateriaId), { method: "PUT", body: { aprobar } });
    cargarAsesores();
  } catch (err) {
    alert(err.message);
  }
}

// ---------- acciones comunes de cuenta ----------
async function eliminarCuenta(id) {
  if (!confirm("¿Eliminar esta cuenta de forma permanente?")) return;
  try {
    await apiFetch(ENDPOINTS.adminEliminarCuenta(id), { method: "DELETE" });
    cargarEstudiantes();
    cargarAsesores();
  } catch (err) {
    alert(err.message);
  }
}

async function deshabilitarCuenta(id) {
  if (!confirm("¿Deshabilitar esta cuenta? La persona no podrá iniciar sesión hasta que la vuelvas a habilitar.")) return;
  try {
    await apiFetch(ENDPOINTS.adminDeshabilitarCuenta(id), { method: "PUT" });
    cargarEstudiantes();
    cargarAsesores();
  } catch (err) {
    alert(err.message);
  }
}

async function habilitarCuenta(id) {
  try {
    await apiFetch(ENDPOINTS.adminHabilitarCuenta(id), { method: "PUT" });
    cargarEstudiantes();
    cargarAsesores();
    if (document.getElementById("view-deshabilitadas") && !document.getElementById("view-deshabilitadas").classList.contains("hidden")) {
      cargarCuentasDeshabilitadas();
    }
  } catch (err) {
    alert(err.message);
  }
}

// ---------- cuentas deshabilitadas ----------
async function cargarCuentasDeshabilitadas() {
  const tbody = document.querySelector("#tabla-deshabilitadas tbody");
  const empty = document.getElementById("deshabilitadas-empty");
  tbody.innerHTML = "";
  try {
    const cuentas = await apiFetch(ENDPOINTS.adminCuentasDeshabilitadas);
    const lista = Array.isArray(cuentas) ? cuentas : cuentas.cuentas || [];
    if (lista.length === 0) {
      empty.textContent = "No hay cuentas deshabilitadas por el momento.";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((u) => {
      const nombreCompleto = [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(" ");
      const rolTexto = u.rol === "asesor" ? "Asesor" : u.rol === "estudiante" ? "Estudiante" : u.rol;
      const tiempoTexto = u.dias_inactivo === null
        ? "—"
        : u.dias_inactivo === 0
          ? "Hoy"
          : u.dias_inactivo === 1
            ? "1 día"
            : `${u.dias_inactivo} días`;
      const tr = document.createElement("tr");
      tr.innerHTML = `<td data-label="Nombre">${nombreCompleto}</td>
        <td data-label="Correo">${u.correo}</td>
        <td data-label="Rol">${rolTexto}</td>
        <td data-label="Tiempo inactiva">${tiempoTexto}</td>
        <td data-label=""><button class="btn btn-primary" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="habilitarCuenta(${u.id})">Habilitar</button></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

async function restablecerPassword(id) {
  const nueva = prompt("Nueva contraseña para este usuario:");
  if (!nueva) return;
  try {
    await apiFetch(ENDPOINTS.adminRestablecerPassword(id), { method: "PUT", body: { password_nueva: nueva } });
    alert("Contraseña restablecida.");
  } catch (err) {
    alert(err.message);
  }
}

// ---------- quejas y sugerencias ----------
let mostrarArchivadas = false;

async function cargarQuejas() {
  const tbody = document.querySelector("#tabla-quejas tbody");
  const empty = document.getElementById("quejas-empty");
  try {
    const quejas = await apiFetch(`${ENDPOINTS.quejas}?archivadas=${mostrarArchivadas}`);
    const lista = Array.isArray(quejas) ? quejas : quejas.quejas || [];
    tbody.innerHTML = "";
    if (lista.length === 0) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((q) => {
      const tr = document.createElement("tr");
      if (q.archivado) tr.style.opacity = "0.6";
      const botonArchivar = q.archivado
        ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="archivarQueja(${q.id}, false)">Desarchivar</button>`
        : `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="archivarQueja(${q.id}, true)">Archivar</button>`;
      tr.innerHTML = `<td data-label="Tipo"><span class="badge ${q.tipo === "queja" ? "badge-block" : "badge-ok"}">${q.tipo}</span></td>
        <td data-label="De">${q.usuario?.nombre ?? "—"} ${q.usuario?.apellido_paterno ?? ""}<br/><span style="font-size:0.72rem; color:var(--text-muted); text-transform:capitalize;">${q.usuario?.rol ?? q.rol ?? ""}</span></td>
        <td data-label="Mensaje">${q.mensaje}</td>
        <td data-label="Respuesta">${q.respuesta_admin ?? "<em style='color:var(--text-muted)'>Sin responder</em>"}</td>
        <td data-label="" style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          ${
            q.respuesta_admin
              ? ""
              : `<button class="btn btn-primary" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="responderQueja(${q.id})">Responder</button>`
          }
          ${
            q.solicitud_id
              ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="verChatAdmin(${q.solicitud_id})">Ver chat</button>`
              : `<span style="font-size:0.75rem; color:var(--text-muted); align-self:center;">Queja sin conversación asociada</span>`
          }
          ${botonArchivar}
        </td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

async function archivarQueja(id, archivado) {
  try {
    await apiFetch(ENDPOINTS.archivarQueja(id), { method: "PUT", body: { archivado } });
    cargarQuejas();
  } catch (err) {
    alert(err.message);
  }
}

document.getElementById("toggle-archivadas").addEventListener("change", (e) => {
  mostrarArchivadas = e.target.checked;
  cargarQuejas();
});

async function responderQueja(id) {
  const respuesta = prompt("Escribe tu respuesta:");
  if (!respuesta) return;
  try {
    await apiFetch(ENDPOINTS.responderQueja(id), { method: "PUT", body: { respuesta } });
    cargarQuejas();
  } catch (err) {
    alert(err.message);
  }
}

cargarEstudiantes();

// ---------- detalle del examen (para decidir aprobar/rechazar) ----------
const LETRAS_ADMIN = ["A", "B", "C", "D"];

async function verDetalleIntento(asesorMateriaId) {
  const modal = document.getElementById("modal-intento");
  const resumen = document.getElementById("modal-intento-resumen");
  const preguntasCont = document.getElementById("modal-intento-preguntas");
  modal.style.display = "flex";
  resumen.innerHTML = "Cargando...";
  preguntasCont.innerHTML = "";

  try {
    const detalle = await apiFetch(ENDPOINTS.adminDetalleIntento(asesorMateriaId));

    if (detalle.sin_intentos || !detalle.preguntas || detalle.preguntas.length === 0) {
      resumen.innerHTML = `<p style="color:var(--text-muted);">Este asesor todavía no ha presentado ningún examen para esta materia.</p>`;
      return;
    }

    const badgeClass = detalle.resultado === "aprobado" ? "badge-ok" : "badge-block";
    resumen.innerHTML = `
      <span class="badge ${badgeClass}">${detalle.resultado}</span>
      <strong style="margin-left:0.5rem;">${detalle.puntaje}%</strong>
      <span style="color:var(--text-muted); margin-left:0.8rem; font-size:0.85rem;">
        Presentado: ${detalle.fecha_inicio ? new Date(detalle.fecha_inicio).toLocaleString() : "—"}
      </span>`;

    preguntasCont.innerHTML = detalle.preguntas
      .map((p, i) => {
        const opciones = [p.opcion_a, p.opcion_b, p.opcion_c, p.opcion_d];
        return `
        <div class="question-block" style="margin-top:0.9rem;">
          <strong>${i + 1}. ${p.texto ?? "(pregunta no disponible)"}</strong>
          <div style="margin-top:0.5rem;">
            ${opciones
              .map((op, j) => {
                const letra = LETRAS_ADMIN[j];
                const esRespuestaDada = letra === p.respuesta_dada;
                const esCorrecta = letra === p.respuesta_correcta;
                let estilo = "";
                if (esCorrecta) estilo = "color:var(--accent); font-weight:600;";
                if (esRespuestaDada && !esCorrecta) estilo = "color:#ff6b6b; font-weight:600;";
                const marca = esRespuestaDada ? " ← respuesta del asesor" : esCorrecta ? " ← correcta" : "";
                return `<div style="${estilo}">${letra}. ${op}${marca}</div>`;
              })
              .join("")}
          </div>
        </div>`;
      })
      .join("");
  } catch (err) {
    resumen.innerHTML = `<p style="color:var(--text-muted);">${err.message}</p>`;
  }
}

document.getElementById("modal-intento-cerrar").addEventListener("click", () => {
  document.getElementById("modal-intento").style.display = "none";
});

// ---------- ver comentarios de un asesor (admin) ----------
async function verComentariosAsesorAdmin(asesorId) {
  const modal = document.getElementById("modal-comentarios-admin");
  const lista = document.getElementById("modal-comentarios-admin-lista");
  modal.style.display = "flex";
  lista.innerHTML = "Cargando...";
  try {
    const comentarios = await apiFetch(ENDPOINTS.comentariosAsesor(asesorId));
    const datos = Array.isArray(comentarios) ? comentarios : comentarios.comentarios || [];
    if (datos.length === 0) {
      lista.innerHTML = `<p style="color:var(--text-muted);">Este asesor todavía no tiene comentarios.</p>`;
      return;
    }
    lista.innerHTML = datos
      .map(
        (c, idx) => `
      <div style="padding:0.8rem 0; ${idx > 0 ? "border-top:1px solid rgba(255,255,255,0.08);" : ""}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>${c.estudiante || "Estudiante"}</strong>
          <span>${"⭐".repeat(c.estrellas)}</span>
        </div>
        ${c.comentario ? `<p style="margin-top:0.4rem; color:var(--text-muted);">${c.comentario}</p>` : `<p style="margin-top:0.4rem; color:var(--text-muted); font-style:italic;">Sin comentario, solo calificación.</p>`}
      </div>`
      )
      .join("");
  } catch (err) {
    lista.innerHTML = `<p style="color:var(--text-muted);">${err.message}</p>`;
  }
}

document.getElementById("modal-comentarios-admin-cerrar").addEventListener("click", () => {
  document.getElementById("modal-comentarios-admin").style.display = "none";
});
// El chat se muestra siempre en modo solo lectura para el admin: no hay
// caja de texto ni boton de enviar, solo el historial de mensajes.
async function verChatAdmin(solicitudId) {
  const modal = document.getElementById("modal-chat-admin");
  const cont = document.getElementById("chat-admin-messages");
  cont.innerHTML = "Cargando...";
  modal.style.display = "flex";
  try {
    const mensajes = await apiFetch(ENDPOINTS.adminChatMensajes(solicitudId));
    const lista = Array.isArray(mensajes) ? mensajes : mensajes.mensajes || [];
    if (lista.length === 0) {
      cont.innerHTML = `<p style="color:var(--text-muted);">Todavía no hay mensajes en esta conversación.</p>`;
      return;
    }
    cont.innerHTML = lista
      .map((m) => {
        const nombreEmisor = [m.nombre, m.apellido_paterno].filter(Boolean).join(" ") || "Usuario";
        const rolEtiqueta = m.rol_en_conversacion === "asesor" ? "Asesor" : m.rol_en_conversacion === "estudiante" ? "Estudiante" : "";
        const fechaHora = m.enviado_en
          ? new Date(m.enviado_en).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" })
          : "";
        return `
        <div>
          <div style="font-size:0.72rem; color:var(--text-muted); margin-bottom:0.15rem;">
            ${nombreEmisor}${rolEtiqueta ? ` · ${rolEtiqueta}` : ""}${fechaHora ? ` · ${fechaHora}` : ""}
          </div>
          <div class="chat-msg theirs">${m.texto}</div>
        </div>`;
      })
      .join("");
  } catch (err) {
    cont.innerHTML = `<p style="color:var(--text-muted);">${err.message}</p>`;
  }
}

document.getElementById("modal-conversaciones-cerrar").addEventListener("click", () => {
  document.getElementById("modal-conversaciones-usuario").style.display = "none";
});

document.getElementById("modal-chat-admin-cerrar").addEventListener("click", () => {
  document.getElementById("modal-chat-admin").style.display = "none";
});

// La campanita de notificaciones ahora la maneja public/js/notificaciones.js
// (compartido con estudiante y asesor), incluido en dashboard-admin.html.