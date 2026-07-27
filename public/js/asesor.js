const session = requireRole("asesor");
if (session) document.getElementById("session-nombre").textContent = session.nombre || "Asesor";

// ---------- doble rol: también estudiante ----------
(function inicializarDobleRol() {
  const btnModoEstudiante = document.getElementById("btn-modo-estudiante");
  const btnSolicitar = document.getElementById("btn-solicitar-estudiante");
  if (tieneRolDisponible("estudiante")) {
    btnModoEstudiante.classList.remove("hidden");
  } else {
    btnSolicitar.classList.remove("hidden");
  }
})();

const modalSolicitarEstudiante = document.getElementById("modal-solicitar-estudiante");
document.getElementById("btn-solicitar-estudiante").addEventListener("click", () => {
  document.getElementById("solicitar-estudiante-msg").textContent = "";
  modalSolicitarEstudiante.style.display = "flex";
});
document.getElementById("modal-solicitar-estudiante-cerrar").addEventListener("click", () => {
  modalSolicitarEstudiante.style.display = "none";
});
document.getElementById("btn-confirmar-solicitar-estudiante").addEventListener("click", async () => {
  const msg = document.getElementById("solicitar-estudiante-msg");
  const matricula = document.getElementById("se-matricula").value.trim();
  const cuatrimestre = document.getElementById("se-cuatrimestre").value;
  const carrera = document.getElementById("se-carrera").value;
  if (!matricula || !cuatrimestre) {
    msg.textContent = "Completa matrícula y cuatrimestre.";
    msg.className = "form-msg show error";
    return;
  }
  try {
    const resultado = await apiFetch(ENDPOINTS.solicitarPerfilEstudiante, {
      method: "POST",
      body: { matricula, cuatrimestre: Number(cuatrimestre), carrera },
    });
    actualizarSesionConRoles({ token: resultado.token, roles: resultado.roles });
    modalSolicitarEstudiante.style.display = "none";
    alert("¡Listo! Ya puedes cambiar a modo estudiante desde el menú lateral.");
    document.getElementById("btn-solicitar-estudiante").classList.add("hidden");
    document.getElementById("btn-modo-estudiante").classList.remove("hidden");
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

// ---------- navegación ----------
const views = ["solicitudes", "materias", "horarios", "examen", "comentarios", "chat", "quejas"];
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    views.forEach((v) => document.getElementById(`view-${v}`).classList.add("hidden"));
    document.getElementById(`view-${item.dataset.view}`).classList.remove("hidden");
    if (item.dataset.view === "solicitudes") cargarSolicitudes();
    if (item.dataset.view === "materias") { cargarPerfil(); cargarFotoPerfilAsesor(); cargarDatosPersonalesAsesor(); }
    if (item.dataset.view === "horarios") cargarHorarios();
    if (item.dataset.view === "examen") cargarMateriasExamen();
    if (item.dataset.view === "comentarios") cargarMisComentarios();
    if (item.dataset.view === "chat") cargarConversaciones();
    if (item.dataset.view === "quejas") cargarMisQuejas();
  });
});

// ---------- solicitudes recibidas ----------
let mostrandoArchivadasAsesor = false;

async function cargarSolicitudes() {
  const tbody = document.querySelector("#tabla-solicitudes tbody");
  const empty = document.getElementById("solicitudes-empty");
  const btnToggle = document.getElementById("btn-toggle-archivadas-asesor");
  try {
    const endpoint = mostrandoArchivadasAsesor ? ENDPOINTS.misSolicitudesArchivadasAsesor : ENDPOINTS.misSolicitudesAsesor;
    const solicitudes = await apiFetch(endpoint);
    const lista = Array.isArray(solicitudes) ? solicitudes : solicitudes.solicitudes || [];
    tbody.innerHTML = "";
    if (btnToggle) {
      btnToggle.textContent = mostrandoArchivadasAsesor ? "Ver solicitudes activas" : "Ver archivadas";
    }
    if (lista.length === 0) {
      empty.textContent = mostrandoArchivadasAsesor ? "No tienes solicitudes archivadas." : "No tienes solicitudes por ahora.";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((s) => {
      const estado = s.estado ?? (s.aceptar === true ? "aceptada" : s.aceptar === false ? "rechazada" : "pendiente");
      const badgeClass = estado === "aceptada" ? "badge-ok"
        : estado === "finalizada" ? "badge-info"
        : estado === "rechazada" || estado === "cancelada" ? "badge-block"
        : "badge-pending";
      const tr = document.createElement("tr");
      const esTerminal = estado === "finalizada" || estado === "rechazada" || estado === "cancelada";
      const acciones = mostrandoArchivadasAsesor
        ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="desarchivarSolicitud(${s.id})">Desarchivar</button>`
        : estado === "pendiente"
          ? `<button class="btn btn-primary" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="responder(${s.id}, true)">Aceptar</button>
             <button class="btn btn-danger" style="padding:0.35rem 0.8rem; font-size:0.8rem; margin-left:0.4rem;" onclick="responder(${s.id}, false)">Rechazar</button>`
          : estado === "aceptada"
          ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="cancelarSolicitud(${s.id})">Cancelar</button>`
          : esTerminal
          ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="archivarSolicitud(${s.id})">Archivar</button>`
          : "";
      tr.innerHTML = `<td>${s.estudiante?.nombre ?? "—"}</td>
        <td>${s.estudiante?.carrera ?? "—"}</td>
        <td>${s.estudiante?.cuatrimestre ?? "—"}</td>
        <td>${s.materia?.nombre ?? s.materia_id ?? "—"}</td>
        <td><span class="badge ${badgeClass}">${estado}</span></td>
        <td>${acciones}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

function toggleArchivadasAsesor() {
  mostrandoArchivadasAsesor = !mostrandoArchivadasAsesor;
  cargarSolicitudes();
}

async function responder(solicitudId, aceptar) {
  try {
    await apiFetch(ENDPOINTS.responderSolicitud(solicitudId), { method: "PUT", body: { aceptar } });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);
  }
}

async function cancelarSolicitud(id) {
  if (!confirm("¿Cancelar esta asesoría?")) return;
  try {
    await apiFetch(ENDPOINTS.cancelarSolicitud(id), { method: "PUT" });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);
  }
}

async function archivarSolicitud(id) {
  if (!confirm("¿Archivar esta solicitud? Dejará de verse en tu bandeja, pero no se borra.")) return;
  try {
    await apiFetch(ENDPOINTS.archivarSolicitudAsesor(id), { method: "PUT" });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);

  }
}

async function desarchivarSolicitud(id) {
  try {
    await apiFetch(ENDPOINTS.desarchivarSolicitudAsesor(id), { method: "PUT" });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);
  }
}

// ---------- mi perfil / materias ----------

// ---------- foto de perfil ----------
async function cargarFotoPerfilAsesor() {
  const preview = document.getElementById("perfil-foto-preview");
  const placeholder = document.getElementById("perfil-foto-placeholder");
  try {
    const perfil = await apiFetch(ENDPOINTS.perfilAsesor);
    if (perfil && perfil.foto_perfil) {
      preview.src = resolverUrlArchivo(perfil.foto_perfil);
      preview.style.display = "block";
      placeholder.style.display = "none";
    } else {
      preview.style.display = "none";
      placeholder.style.display = "flex";
    }
  } catch (err) {
    console.warn(err.message);
  }
}

document.getElementById("perfil-foto-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const msg = document.getElementById("perfil-foto-msg");
  msg.className = "form-msg";
  try {
    const perfil = await apiUpload(ENDPOINTS.fotoAsesor, file, "foto");
    msg.textContent = "Foto actualizada.";
    msg.className = "form-msg show ok";
    if (perfil && perfil.foto_perfil) {
      const preview = document.getElementById("perfil-foto-preview");
      const placeholder = document.getElementById("perfil-foto-placeholder");
      preview.src = `${resolverUrlArchivo(perfil.foto_perfil)}?t=${Date.now()}`;
      preview.style.display = "block";
      placeholder.style.display = "none";
    }
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  } finally {
    e.target.value = "";
  }
});
async function cargarPerfil() {
  const cont = document.getElementById("perfil-card");
  const segundaCard = document.getElementById("segunda-materia-card");
  try {
    const [perfil, intentos] = await Promise.all([
      apiFetch(ENDPOINTS.perfilAsesor),
      apiFetch(ENDPOINTS.misIntentosExamen).catch(() => []),
    ]);
    const materias = perfil.materias || [];
    const listaIntentos = Array.isArray(intentos) ? intentos : intentos.data || [];

    // El historial viene ordenado del más reciente al más antiguo, así que el
    // primer intento que encontremos por materia ya es el último presentado.
    function ultimoIntentoDe(materiaId) {
      return listaIntentos.find((i) => i.materia_id === materiaId);
    }

    cont.innerHTML = `
      <span class="eyebrow">Currículum</span>
      <p style="margin-top:0.4rem;">${perfil.curriculum ?? "—"}</p>
      <span class="eyebrow" style="margin-top:1rem; display:block;">Materias</span>
      ${
        materias.length
          ? `<ul style="margin-top:0.4rem;">${materias
              .map((m) => {
                const nombre = m.materia_nombre ?? m.nombre ?? m;
                const enRevision = m.estatus ? m.estatus !== "aprobado" : m.aprobado === false;
                const intento = ultimoIntentoDe(m.materia_id);
                const puntajeHtml = intento
                  ? ` <span style="color:var(--text-muted); font-size:0.85rem;">— último examen: ${intento.puntaje}% (${intento.resultado})</span>`
                  : "";
                return `<li>${nombre} ${enRevision ? '<span class="badge badge-pending">en revisión</span>' : ""}${puntajeHtml}</li>`;
              })
              .join("")}</ul>`
          : `<p style="color:var(--text-muted); margin-top:0.4rem;">Aún no tienes materias asignadas.</p>`
      }`;
    segundaCard.style.display = materias.length >= 2 ? "none" : "block";
    if (materias.length < 2) cargarMateriasParaSegunda();
  } catch (err) {
    cont.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

async function cargarMateriasParaSegunda() {
  const select = document.getElementById("select-segunda-materia");
  try {
    const materias = await apiFetch(ENDPOINTS.materias);
    const lista = Array.isArray(materias) ? materias : materias.materias || [];
    select.innerHTML = lista.map((m) => `<option value="${m.id}">${m.nombre}</option>`).join("");
  } catch (err) {
    select.innerHTML = `<option>${err.message}</option>`;
  }
}

document.getElementById("btn-segunda-materia").addEventListener("click", async () => {
  const select = document.getElementById("select-segunda-materia");
  const msg = document.getElementById("segunda-materia-msg");
  if (!select.value) return;
  try {
    await apiFetch(ENDPOINTS.segundaMateria, { method: "POST", body: { materia_id: parseInt(select.value, 10) } });
    msg.textContent = "Postulación enviada. El administrador la revisará.";
    msg.className = "form-msg show ok";
    cargarPerfil();
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

// ---------- mis datos / contraseña ----------
async function cargarDatosPersonalesAsesor() {
  try {
    const perfil = await apiFetch(ENDPOINTS.perfilAsesor);
    document.getElementById("perfil-nombre").textContent = perfil.nombre || "—";
    document.getElementById("perfil-ap").textContent = perfil.apellido_paterno || "—";
    document.getElementById("perfil-am").textContent = perfil.apellido_materno || "—";
    if (perfil.fecha_nacimiento) {
      const fecha = new Date(String(perfil.fecha_nacimiento).slice(0, 10) + "T00:00:00");
      document.getElementById("perfil-nacimiento").textContent = fecha.toLocaleDateString("es-MX", {
        day: "2-digit", month: "2-digit", year: "numeric",
      });
    } else {
      document.getElementById("perfil-nacimiento").textContent = "—";
    }
  } catch (err) {
    console.warn(err.message);
  }
}

document.getElementById("btn-cambiar-password").addEventListener("click", async () => {
  const msg = document.getElementById("perfil-password-msg");
  msg.className = "form-msg";
  const password_actual = document.getElementById("perfil-pass-actual").value;
  const password_nueva = document.getElementById("perfil-pass-nueva").value;
  if (!password_actual || !password_nueva) {
    msg.textContent = "Completa ambos campos.";
    msg.className = "form-msg show error";
    return;
  }
  try {
    await apiFetch(ENDPOINTS.passwordAsesor, { method: "PUT", body: { password_actual, password_nueva } });
    msg.textContent = "Contraseña actualizada.";
    msg.className = "form-msg show ok";
    document.getElementById("perfil-pass-actual").value = "";
    document.getElementById("perfil-pass-nueva").value = "";
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

// ---------- horarios ----------
async function cargarHorarios() {
  const tbody = document.querySelector("#tabla-horarios tbody");
  const empty = document.getElementById("horarios-empty");
  try {
    const perfil = await apiFetch(ENDPOINTS.perfilAsesor);
    const lista = perfil.horarios || [];
    tbody.innerHTML = "";
    if (lista.length === 0) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((h) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${h.dia_semana}</td><td>${h.hora_inicio}</td><td>${h.hora_fin}</td>
        <td><button class="btn btn-danger" style="padding:0.3rem 0.7rem; font-size:0.78rem;" onclick="eliminarHorario(${h.id})">Eliminar</button></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

document.getElementById("btn-agregar-horario").addEventListener("click", async () => {
  const msg = document.getElementById("horario-msg");
  const dia_semana = document.getElementById("h-dia").value;
  const hora_inicio = document.getElementById("h-inicio").value;
  const hora_fin = document.getElementById("h-fin").value;
  if (!hora_inicio || !hora_fin) {
    msg.textContent = "Indica hora de inicio y fin.";
    msg.className = "form-msg show error";
    return;
  }
  try {
    await apiFetch(ENDPOINTS.horarios, { method: "POST", body: { dia_semana, hora_inicio, hora_fin } });
    msg.textContent = "Horario agregado.";
    msg.className = "form-msg show ok";
    cargarHorarios();
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

async function eliminarHorario(id) {
  try {
    await apiFetch(ENDPOINTS.horarioId(id), { method: "DELETE" });
    cargarHorarios();
  } catch (err) {
    alert(err.message);
  }
}

// ---------- examen de certificación ----------
let examenMateriaActual = null;
let examenIdActual = null;
let examenFechaInicio = null;
let examenTimerInterval = null;
let examenSegundosRestantes = 600;

async function cargarMateriasExamen() {
  const select = document.getElementById("examen-materia");
  try {
    const perfil = await apiFetch(ENDPOINTS.perfilAsesor);
    const materias = perfil.materias || [];
    if (materias.length === 0) {
      select.innerHTML = `<option value="">Aún no tienes materias postuladas</option>`;
      return;
    }
    select.innerHTML = materias
      .map((m) => `<option value="${m.materia_id ?? m.id}">${m.materia_nombre ?? m.nombre}</option>`)
      .join("");
  } catch (err) {
    select.innerHTML = `<option>${err.message}</option>`;
  }
}

document.getElementById("btn-iniciar-examen").addEventListener("click", async () => {
  const materiaId = document.getElementById("examen-materia").value;
  if (!materiaId) return;
  examenMateriaActual = materiaId;
  try {
    const data = await apiFetch(ENDPOINTS.examenIniciar, { method: "POST", body: { materia_id: parseInt(materiaId, 10) } });
    examenIdActual = data.examen_id ?? data.id;
    examenFechaInicio = data.fecha_inicio ?? new Date().toISOString();
    const preguntas = data.preguntas || [];
    renderPreguntas(preguntas);
    document.getElementById("examen-intro").classList.add("hidden");
    document.getElementById("examen-form").classList.remove("hidden");
    document.getElementById("examen-timer").classList.remove("hidden");
    iniciarTimer(600);
  } catch (err) {
    alert(err.message);
  }
});

const LETRAS = ["A", "B", "C", "D", "E", "F"];

function renderPreguntas(preguntas) {
  const cont = document.getElementById("examen-preguntas");
  cont.innerHTML = preguntas
    .map((p, i) => {
      // El backend puede mandar las opciones como campos planos
      // (opcion_a, opcion_b, opcion_c, opcion_d) o como un array p.opciones.
      const opciones = Array.isArray(p.opciones) && p.opciones.length
        ? p.opciones
        : ["opcion_a", "opcion_b", "opcion_c", "opcion_d"].filter((k) => p[k] !== undefined).map((k) => p[k]);
      const enunciado = p.texto ?? p.enunciado ?? p.pregunta;

      return `
      <div class="question-block">
        <strong>${i + 1}. ${enunciado}</strong>
        <div style="margin-top:0.6rem;">
          ${opciones
            .map(
              (op, j) => `
            <label class="option-row">
              <input type="radio" name="pregunta-${p.id ?? p.pregunta_id}" value="${LETRAS[j]}" required />
              ${LETRAS[j]}. ${(op && op.texto) ?? op}
            </label>`
            )
            .join("")}
        </div>
      </div>`;
    })
    .join("");
}

function iniciarTimer(segundos) {
  examenSegundosRestantes = segundos;
  const el = document.getElementById("examen-timer");
  clearInterval(examenTimerInterval);
  examenTimerInterval = setInterval(() => {
    examenSegundosRestantes--;
    const m = Math.floor(examenSegundosRestantes / 60).toString().padStart(2, "0");
    const s = (examenSegundosRestantes % 60).toString().padStart(2, "0");
    el.textContent = `${m}:${s}`;
    if (examenSegundosRestantes <= 0) {
      clearInterval(examenTimerInterval);
      document.getElementById("examen-form").requestSubmit();
    }
  }, 1000);
}

document.getElementById("examen-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearInterval(examenTimerInterval);

  const formData = new FormData(e.target);
  const respuestas = [];
  for (const [key, value] of formData.entries()) {
    respuestas.push({ pregunta_id: parseInt(key.replace("pregunta-", ""), 10), opcion: value });
  }

  try {
    const resultado = await apiFetch(ENDPOINTS.examenResponder, {
      method: "POST",
      body: {
        examen_id: examenIdActual,
        materia_id: parseInt(examenMateriaActual, 10),
        fecha_inicio: examenFechaInicio,
        respuestas,
      },
    });
    const porcentaje = resultado.porcentaje ?? resultado.calificacion ?? 0;
    const aprobo = resultado.aprobado ?? porcentaje >= 80;

    document.getElementById("examen-form").classList.add("hidden");
    document.getElementById("examen-timer").classList.add("hidden");
    const resCard = document.getElementById("examen-resultado");
    resCard.classList.remove("hidden");
    document.getElementById("resultado-porcentaje").textContent = `${porcentaje}%`;
    document.getElementById("resultado-texto").textContent = aprobo
      ? "¡Aprobado! Ya puedes recibir estudiantes en esta materia."
      : "No aprobaste. Esta materia queda bloqueada 4 meses antes de reintentar.";
  } catch (err) {
    alert(err.message);
  }
});

// ---------- chat ----------
let chatActivo = null;
let chatPolling = null;

async function cargarConversaciones() {
  const select = document.getElementById("select-chat");
  const empty = document.getElementById("chat-empty");
  const box = document.getElementById("chat-box");
  const btnFinalizar = document.getElementById("btn-finalizar-asesoria");
  try {
    const solicitudes = await apiFetch(ENDPOINTS.misSolicitudesAsesor);
    const lista = (Array.isArray(solicitudes) ? solicitudes : solicitudes.solicitudes || []).filter(
      (s) => (s.estado ?? (s.aceptar === true ? "aceptada" : "")) === "aceptada"
    );
    if (lista.length === 0) {
      empty.classList.remove("hidden");
      box.classList.add("hidden");
      select.classList.add("hidden");
      btnFinalizar.classList.add("hidden");
      return;
    }
    empty.classList.add("hidden");
    box.classList.remove("hidden");
    select.classList.remove("hidden");
    btnFinalizar.classList.remove("hidden");
    select.innerHTML = lista
      .map((s) => `<option value="${s.id}">${s.materia?.nombre ?? s.materia_id} — ${s.estudiante?.nombre ?? ""}</option>`)
      .join("");
    chatActivo = lista[0].id;
    abrirChat(chatActivo);
    select.onchange = () => {
      chatActivo = select.value;
      abrirChat(chatActivo);
    };
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

async function abrirChat(solicitudId) {
  if (chatPolling) clearInterval(chatPolling);
  await refrescarMensajes(solicitudId);
  chatPolling = setInterval(() => refrescarMensajes(solicitudId), 4000);
}

async function refrescarMensajes(solicitudId) {
  const cont = document.getElementById("chat-messages");
  try {
    const mensajes = await apiFetch(ENDPOINTS.chatMensajes(solicitudId));
    const lista = Array.isArray(mensajes) ? mensajes : mensajes.mensajes || [];
    cont.innerHTML = lista
      .map((m) => `<div class="chat-msg ${m.emisor_id === session.id ? "mine" : "theirs"}">${m.texto}</div>`)
      .join("");
    cont.scrollTop = cont.scrollHeight;
  } catch (err) {
    console.warn(err.message);
  }
}

document.getElementById("chat-enviar").addEventListener("click", async () => {
  const input = document.getElementById("chat-input");
  const texto = input.value.trim();
  if (!texto || !chatActivo) return;
  input.value = "";
  try {
    await apiFetch(ENDPOINTS.chatMensajes(chatActivo), { method: "POST", body: { texto } });
    refrescarMensajes(chatActivo);
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("btn-finalizar-asesoria").addEventListener("click", async () => {
  if (!chatActivo) return;
  if (!confirm("¿Dar por finalizada esta asesoría?")) return;
  try {
    await apiFetch(ENDPOINTS.finalizarAsesoria(chatActivo), { method: "PUT" });
    alert("Asesoría finalizada.");
    cargarConversaciones();
  } catch (err) {
    alert(err.message);
  }
});

// ---------- quejas y sugerencias ----------
let mostrandoArchivadasQuejasAsesor = false;

async function cargarMisQuejas() {
  const tbody = document.querySelector("#tabla-mis-quejas tbody");
  const empty = document.getElementById("mis-quejas-empty");
  const btnToggle = document.getElementById("btn-toggle-archivadas-quejas-asesor");
  try {
    const quejas = await apiFetch(`${ENDPOINTS.misQuejas}?archivadas=${mostrandoArchivadasQuejasAsesor}`);
    const lista = Array.isArray(quejas) ? quejas : quejas.quejas || [];
    tbody.innerHTML = "";
    if (btnToggle) {
      btnToggle.textContent = mostrandoArchivadasQuejasAsesor ? "Ver activas" : "Ver archivadas";
    }
    if (lista.length === 0) {
      empty.textContent = mostrandoArchivadasQuejasAsesor
        ? "No tienes quejas o sugerencias archivadas."
        : "Todavía no has enviado ninguna queja o sugerencia.";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((q) => {
      const badgeClass = q.estatus === "atendida" ? "badge-ok" : "badge-pending";
      const tr = document.createElement("tr");
      const accion = mostrandoArchivadasQuejasAsesor
        ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="desarchivarQuejaPropia(${q.id})">Desarchivar</button>`
        : q.estatus === "atendida"
          ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.78rem;" onclick="archivarQuejaPropia(${q.id})">Archivar</button>`
          : "";
      tr.innerHTML = `<td>${q.tipo === "sugerencia" ? "Sugerencia" : "Queja"}</td>
        <td>${q.mensaje}</td>
        <td><span class="badge ${badgeClass}">${q.estatus}</span></td>
        <td>${q.respuesta_admin ? q.respuesta_admin : "<span style='color:var(--text-muted)'>Sin respuesta todavía</span>"}</td>
        <td>${accion}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

function toggleArchivadasQuejasAsesor() {
  mostrandoArchivadasQuejasAsesor = !mostrandoArchivadasQuejasAsesor;
  cargarMisQuejas();
}

async function archivarQuejaPropia(id) {
  try {
    await apiFetch(ENDPOINTS.archivarQuejaPropia(id), { method: "PUT" });
    cargarMisQuejas();
  } catch (err) {
    alert(err.message);
  }
}

async function desarchivarQuejaPropia(id) {
  try {
    await apiFetch(ENDPOINTS.desarchivarQuejaPropia(id), { method: "PUT" });
    cargarMisQuejas();
  } catch (err) {
    alert(err.message);
  }
}

document.getElementById("btn-enviar-queja").addEventListener("click", async () => {
  const msg = document.getElementById("queja-msg");
  const mensaje = document.getElementById("queja-mensaje").value.trim();
  if (!mensaje) return;
  try {
    await apiFetch(ENDPOINTS.quejas, {
      method: "POST",
      body: { tipo: document.getElementById("queja-tipo").value, mensaje },
    });
    msg.textContent = "Enviado. El administrador lo revisará pronto.";
    msg.className = "form-msg show ok";
    document.getElementById("queja-mensaje").value = "";
    cargarMisQuejas();
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

cargarSolicitudes();
// ---------- mis comentarios (calificaciones recibidas) ----------
async function cargarMisComentarios() {
  const resumen = document.getElementById("mis-comentarios-resumen");
  const lista = document.getElementById("mis-comentarios-lista");
  const empty = document.getElementById("mis-comentarios-empty");
  empty.classList.add("hidden");
  resumen.textContent = "";
  lista.innerHTML = "Cargando...";
  try {
    const comentarios = await apiFetch(ENDPOINTS.misComentariosAsesor);
    const datos = Array.isArray(comentarios) ? comentarios : comentarios.comentarios || [];
    if (datos.length === 0) {
      lista.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    const promedio = datos.reduce((suma, c) => suma + Number(c.estrellas || 0), 0) / datos.length;
    resumen.textContent = `⭐ ${promedio.toFixed(1)} de promedio (${datos.length} calificación${datos.length === 1 ? "" : "es"})`;
    lista.innerHTML = datos
      .map(
        (c, idx) => `
      <div style="padding:0.8rem 0; ${idx > 0 ? "border-top:1px solid rgba(255,255,255,0.08);" : ""}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>${c.estudiante || "Estudiante anónimo"}</strong>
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