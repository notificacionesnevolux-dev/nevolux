const session = requireRole("admin");
if (session) document.getElementById("session-nombre").textContent = session.nombre || "Admin";

// ---------- navegación ----------
const views = ["estudiantes", "asesores", "quejas"];
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    views.forEach((v) => document.getElementById(`view-${v}`).classList.add("hidden"));
    document.getElementById(`view-${item.dataset.view}`).classList.remove("hidden");
    if (item.dataset.view === "asesores") cargarAsesores();
    if (item.dataset.view === "quejas") cargarQuejas();
  });
});

// ---------- estudiantes ----------
async function cargarEstudiantes() {
  const tbody = document.querySelector("#tabla-estudiantes tbody");
  const empty = document.getElementById("estudiantes-empty");
  try {
    const estudiantes = await apiFetch(ENDPOINTS.adminEstudiantes);
    const lista = Array.isArray(estudiantes) ? estudiantes : estudiantes.estudiantes || [];
    tbody.innerHTML = "";
    if (lista.length === 0) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((u) => {
      const nombreCompleto = [u.nombre, u.apellido_paterno, u.apellido_materno].filter(Boolean).join(" ");
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${nombreCompleto}</td>
        <td>${u.correo}</td>
        <td>${u.matricula ?? "—"}</td>
        <td>${u.carrera ?? "—"}</td>
        <td>${u.cuatrimestre ?? "—"}</td>
        <td>
          <button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="restablecerPassword(${u.id})">Restablecer clave</button>
          <button class="btn btn-danger" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="eliminarCuenta(${u.id})">Eliminar</button>
        </td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

// ---------- asesores ----------
async function cargarAsesores() {
  const tbody = document.querySelector("#tabla-asesores tbody");
  const empty = document.getElementById("asesores-empty");
  try {
    const asesores = await apiFetch(ENDPOINTS.adminAsesores);
    const lista = Array.isArray(asesores) ? asesores : asesores.asesores || [];
    tbody.innerHTML = "";
    if (lista.length === 0) {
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
        ? `⭐ ${Number(u.calificacion_promedio).toFixed(1)} <span style="color:var(--text-muted); font-size:0.78rem;">(${u.calificacion_total})</span>`
        : `<span style="color:var(--text-muted); font-size:0.82rem;">Sin calificaciones</span>`;
      tr.innerHTML = `<td>${nombreCompleto}</td>
        <td>${u.correo}</td>
        <td>${u.carrera ?? "—"}</td>
        <td>${u.cuatrimestre ?? "—"}</td>
        <td>${calTexto}</td>
        <td>${materiasHtml}</td>
        <td>
          <button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="restablecerPassword(${u.id})">Restablecer clave</button>
          <button class="btn btn-danger" style="padding:0.35rem 0.8rem; font-size:0.78rem; margin-left:0.4rem;" onclick="eliminarCuenta(${u.id})">Eliminar</button>
        </td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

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
      tr.innerHTML = `<td><span class="badge ${q.tipo === "queja" ? "badge-block" : "badge-ok"}">${q.tipo}</span></td>
        <td>${q.usuario?.nombre ?? "—"}</td>
        <td>${q.mensaje}</td>
        <td>${q.respuesta_admin ?? "<em style='color:var(--text-muted)'>Sin responder</em>"}</td>
        <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          ${
            q.respuesta_admin
              ? ""
              : `<button class="btn btn-primary" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="responderQueja(${q.id})">Responder</button>`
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