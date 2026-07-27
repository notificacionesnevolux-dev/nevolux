const session = requireRole("estudiante");
if (session) document.getElementById("session-nombre").textContent = session.nombre || "Estudiante";

// ---------- doble rol: también asesor ----------
(function inicializarDobleRol() {
  const btnModoAsesor = document.getElementById("btn-modo-asesor");
  const btnSolicitar = document.getElementById("btn-solicitar-asesor");
  if (tieneRolDisponible("asesor")) {
    btnModoAsesor.classList.remove("hidden");
  } else {
    btnSolicitar.classList.remove("hidden");
  }
})();

const modalSolicitarAsesor = document.getElementById("modal-solicitar-asesor");

async function cargarMateriasParaSolicitarAsesor() {
  const select = document.getElementById("sa-materia");
  try {
    const materias = await apiFetch(ENDPOINTS.materias);
    const lista = Array.isArray(materias) ? materias : materias.materias || [];
    select.innerHTML = lista.map((m) => `<option value="${m.id}">${m.nombre}</option>`).join("");
  } catch (err) {
    select.innerHTML = `<option>${err.message}</option>`;
  }
}

document.getElementById("btn-solicitar-asesor").addEventListener("click", () => {
  document.getElementById("solicitar-asesor-msg").textContent = "";
  document.getElementById("sa-curriculum").value = "";
  cargarMateriasParaSolicitarAsesor();
  modalSolicitarAsesor.style.display = "flex";
});
document.getElementById("modal-solicitar-asesor-cerrar").addEventListener("click", () => {
  modalSolicitarAsesor.style.display = "none";
});
document.getElementById("btn-confirmar-solicitar-asesor").addEventListener("click", async () => {
  const msg = document.getElementById("solicitar-asesor-msg");
  const materiaId = document.getElementById("sa-materia").value;
  const curriculum = document.getElementById("sa-curriculum").value.trim();
  if (!materiaId || !curriculum) {
    msg.textContent = "Elige una materia y describe tu currículum.";
    msg.className = "form-msg show error";
    return;
  }
  try {
    const resultado = await apiFetch(ENDPOINTS.solicitarPerfilAsesor, {
      method: "POST",
      body: { materia_id: parseInt(materiaId, 10), curriculum },
    });
    actualizarSesionConRoles({ token: resultado.token, roles: resultado.roles });
    modalSolicitarAsesor.style.display = "none";
    alert("¡Listo! Ya puedes cambiar a modo asesor. Ahí deberás presentar el examen de certificación de la materia antes de aparecer disponible para los estudiantes.");
    document.getElementById("btn-solicitar-asesor").classList.add("hidden");
    document.getElementById("btn-modo-asesor").classList.remove("hidden");
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

// ---------- navegación ----------
const views = ["solicitar", "perfil", "mis-solicitudes", "chat", "quejas"];
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    views.forEach((v) => document.getElementById(`view-${v}`).classList.add("hidden"));
    document.getElementById(`view-${item.dataset.view}`).classList.remove("hidden");
    if (item.dataset.view === "perfil") cargarFotoPerfil();
    if (item.dataset.view === "mis-solicitudes") cargarSolicitudes();
    if (item.dataset.view === "chat") cargarConversaciones();
    if (item.dataset.view === "quejas") cargarMisQuejas();
  });
});

// ---------- mi perfil / foto ----------
async function cargarFotoPerfil() {
  const preview = document.getElementById("perfil-foto-preview");
  const placeholder = document.getElementById("perfil-foto-placeholder");
  try {
    const perfil = await apiFetch(ENDPOINTS.perfilEstudiante);
    if (perfil && perfil.foto_perfil) {
      preview.src = resolverUrlArchivo(perfil.foto_perfil);
      preview.style.display = "block";
      placeholder.style.display = "none";
    } else {
      preview.style.display = "none";
      placeholder.style.display = "flex";
    }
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
    await apiFetch(ENDPOINTS.passwordEstudiante, { method: "PUT", body: { password_actual, password_nueva } });
    msg.textContent = "Contraseña actualizada.";
    msg.className = "form-msg show ok";
    document.getElementById("perfil-pass-actual").value = "";
    document.getElementById("perfil-pass-nueva").value = "";
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

document.getElementById("perfil-foto-input").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const msg = document.getElementById("perfil-foto-msg");
  msg.className = "form-msg";
  try {
    const perfil = await apiUpload(ENDPOINTS.fotoEstudiante, file, "foto");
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

// ---------- paso 1: materias ----------
async function cargarMaterias() {
  const select = document.getElementById("select-materia");
  try {
    const materias = await apiFetch(ENDPOINTS.materias);
    const lista = Array.isArray(materias) ? materias : materias.materias || [];
    select.innerHTML =
      `<option value="">Selecciona una materia...</option>` +
      lista.map((m) => `<option value="${m.id}">${m.nombre}</option>`).join("");
    select.onchange = () => cargarAsesoresDeMateria(select.value);
  } catch (err) {
    select.innerHTML = `<option>${err.message}</option>`;
  }
}

// ---------- paso 2: asesores aprobados de esa materia ----------
async function cargarAsesoresDeMateria(materiaId) {
  const tbody = document.querySelector("#tabla-asesores tbody");
  const empty = document.getElementById("asesores-empty");
  tbody.innerHTML = "";
  if (!materiaId) {
    empty.textContent = "Selecciona una materia para ver a sus asesores.";
    empty.classList.remove("hidden");
    return;
  }
  try {
    const asesores = await apiFetch(ENDPOINTS.buscarAsesores(materiaId));
    const lista = Array.isArray(asesores) ? asesores : asesores.asesores || [];
    if (lista.length === 0) {
      empty.textContent = "Todavía no hay asesores aprobados para esta materia.";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((a) => {
      const tr = document.createElement("tr");
      const nombreCompleto = [a.nombre, a.apellido_paterno, a.apellido_materno].filter(Boolean).join(" ");
      const totalCal = Number(a.calificacion_total || 0);
      const promedioCal = Number(a.calificacion_promedio || 0);
      const calificacionHtml = totalCal > 0
        ? `⭐ ${promedioCal.toFixed(1)} <span style="color:var(--text-muted); font-size:0.78rem;">(${totalCal})</span>
           <button class="btn btn-ghost" style="display:block; margin-top:0.3rem; padding:0.2rem 0.6rem; font-size:0.72rem;" onclick="verComentariosAsesor(${a.asesor_id})">Ver comentarios</button>`
        : `<span style="color:var(--text-muted); font-size:0.8rem;">Sin calificaciones</span>`;
      const horariosHtml = a.horarios
        ? `<span style="font-size:0.8rem;">${a.horarios.split(" | ").join("<br>")}</span>`
        : `<span style="color:var(--text-muted); font-size:0.8rem;">Sin horarios registrados</span>`;
      tr.innerHTML = `<td>${nombreCompleto || a.nombre}</td>
        <td>${a.carrera ?? "—"}</td>
        <td>${a.cuatrimestre ?? "—"}</td>
        <td style="color:var(--text-muted); font-size:0.85rem;">${a.curriculum ?? "—"}</td>
        <td>${horariosHtml}</td>
        <td>${calificacionHtml}</td>
        <td><button class="btn btn-primary" style="padding:0.4rem 0.9rem; font-size:0.82rem;"
            onclick="solicitarAsesor(${a.asesor_id}, ${materiaId})">Solicitar</button></td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

async function solicitarAsesor(asesorId, materiaId) {
  try {
    await apiFetch(ENDPOINTS.crearSolicitud, {
      method: "POST",
      body: { asesor_id: asesorId, materia_id: parseInt(materiaId, 10) },
    });
    alert("Solicitud enviada. Revisa 'Mis solicitudes' para ver el estado.");
  } catch (err) {
    alert(err.message);
  }
}

// ---------- mis solicitudes ----------
let mostrandoArchivadasEstudiante = false;

async function cargarSolicitudes() {
  const tbody = document.querySelector("#tabla-solicitudes tbody");
  const empty = document.getElementById("solicitudes-empty");
  const btnToggle = document.getElementById("btn-toggle-archivadas-estudiante");
  try {
    const endpoint = mostrandoArchivadasEstudiante ? ENDPOINTS.misSolicitudesArchivadasEstudiante : ENDPOINTS.misSolicitudesEstudiante;
    const solicitudes = await apiFetch(endpoint);
    const lista = Array.isArray(solicitudes) ? solicitudes : solicitudes.solicitudes || [];
    tbody.innerHTML = "";
    if (btnToggle) {
      btnToggle.textContent = mostrandoArchivadasEstudiante ? "Ver solicitudes activas" : "Ver archivadas";
    }
    if (lista.length === 0) {
      empty.textContent = mostrandoArchivadasEstudiante ? "No tienes solicitudes archivadas." : "Todavía no has solicitado ningún asesor.";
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
      const cancelable = estado === "pendiente" || estado === "aceptada";
      const esTerminal = estado === "finalizada" || estado === "rechazada" || estado === "cancelada";
      const tr = document.createElement("tr");
      const acciones = mostrandoArchivadasEstudiante
        ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="desarchivarSolicitud(${s.id})">Desarchivar</button>`
        : cancelable
          ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="cancelarSolicitud(${s.id})">Cancelar</button>`
          : esTerminal
          ? `<button class="btn btn-ghost" style="padding:0.35rem 0.8rem; font-size:0.8rem;" onclick="archivarSolicitud(${s.id})">Archivar</button>`
          : "";
      tr.innerHTML = `<td>${s.materia?.nombre ?? s.materia_id ?? "—"}</td>
        <td>${s.asesor?.nombre ?? "—"}</td>
        <td><span class="badge ${badgeClass}">${estado}</span></td>
        <td>${acciones}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
  }
}

function toggleArchivadasEstudiante() {
  mostrandoArchivadasEstudiante = !mostrandoArchivadasEstudiante;
  cargarSolicitudes();
}

async function cancelarSolicitud(id) {
  if (!confirm("¿Cancelar esta solicitud?")) return;
  try {
    await apiFetch(ENDPOINTS.cancelarSolicitud(id), { method: "PUT" });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);
  }
}

async function archivarSolicitud(id) {
  if (!confirm("¿Archivar esta solicitud? Dejará de verse en tu historial, pero no se borra.")) return;
  try {
    await apiFetch(ENDPOINTS.archivarSolicitudEstudiante(id), { method: "PUT" });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);
  }
}

async function desarchivarSolicitud(id) {
  try {
    await apiFetch(ENDPOINTS.desarchivarSolicitudEstudiante(id), { method: "PUT" });
    cargarSolicitudes();
  } catch (err) {
    alert(err.message);
  }
}

// ---------- chat ----------
let chatActivo = null;
let chatPolling = null;

async function cargarConversaciones() {
  const select = document.getElementById("select-chat");
  const empty = document.getElementById("chat-empty");
  const box = document.getElementById("chat-box");
  const btnFinalizar = document.getElementById("btn-finalizar-asesoria");
  try {
    const solicitudes = await apiFetch(ENDPOINTS.misSolicitudesEstudiante);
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
      .map((s) => `<option value="${s.id}">${s.materia?.nombre ?? s.materia_id} — ${s.asesor?.nombre ?? ""}</option>`)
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
    cargarConversaciones();
    abrirModalCalificar(chatActivo);
  } catch (err) {
    alert(err.message);
  }
});

// ---------- calificar asesoría ----------
let solicitudACalificar = null;
let estrellasSeleccionadas = 0;

function abrirModalCalificar(solicitudId) {
  solicitudACalificar = solicitudId;
  estrellasSeleccionadas = 0;
  document.getElementById("calificar-comentario").value = "";
  document.getElementById("calificar-msg").className = "form-msg";
  pintarEstrellas(0);
  document.getElementById("modal-calificar").style.display = "flex";
}

function pintarEstrellas(hasta) {
  document.querySelectorAll("#calificar-estrellas span").forEach((el) => {
    el.textContent = Number(el.dataset.valor) <= hasta ? "★" : "☆";
  });
}

document.querySelectorAll("#calificar-estrellas span").forEach((el) => {
  el.addEventListener("mouseenter", () => pintarEstrellas(Number(el.dataset.valor)));
  el.addEventListener("mouseleave", () => pintarEstrellas(estrellasSeleccionadas));
  el.addEventListener("click", () => {
    estrellasSeleccionadas = Number(el.dataset.valor);
    pintarEstrellas(estrellasSeleccionadas);
  });
});

document.getElementById("btn-omitir-calificacion").addEventListener("click", () => {
  document.getElementById("modal-calificar").style.display = "none";
});

document.getElementById("btn-enviar-calificacion").addEventListener("click", async () => {
  const msg = document.getElementById("calificar-msg");
  if (estrellasSeleccionadas < 1) {
    msg.textContent = "Selecciona al menos una estrella.";
    msg.className = "form-msg show error";
    return;
  }
  try {
    await apiFetch(ENDPOINTS.calificarAsesoria, {
      method: "POST",
      body: {
        solicitud_id: solicitudACalificar,
        estrellas: estrellasSeleccionadas,
        comentario: document.getElementById("calificar-comentario").value.trim(),
      },
    });
    document.getElementById("modal-calificar").style.display = "none";
    alert("¡Gracias por tu calificación!");
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "form-msg show error";
  }
});

// ---------- quejas y sugerencias ----------
let mostrandoArchivadasQuejasEstudiante = false;

async function cargarMisQuejas() {
  const tbody = document.querySelector("#tabla-mis-quejas tbody");
  const empty = document.getElementById("mis-quejas-empty");
  const btnToggle = document.getElementById("btn-toggle-archivadas-quejas-estudiante");
  try {
    const quejas = await apiFetch(`${ENDPOINTS.misQuejas}?archivadas=${mostrandoArchivadasQuejasEstudiante}`);
    const lista = Array.isArray(quejas) ? quejas : quejas.quejas || [];
    tbody.innerHTML = "";
    if (btnToggle) {
      btnToggle.textContent = mostrandoArchivadasQuejasEstudiante ? "Ver activas" : "Ver archivadas";
    }
    if (lista.length === 0) {
      empty.textContent = mostrandoArchivadasQuejasEstudiante
        ? "No tienes quejas o sugerencias archivadas."
        : "Todavía no has enviado ninguna queja o sugerencia.";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    lista.forEach((q) => {
      const badgeClass = q.estatus === "atendida" ? "badge-ok" : "badge-pending";
      const tr = document.createElement("tr");
      const accion = mostrandoArchivadasQuejasEstudiante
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

function toggleArchivadasQuejasEstudiante() {
  mostrandoArchivadasQuejasEstudiante = !mostrandoArchivadasQuejasEstudiante;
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

cargarMaterias();

// ---------- ver comentarios de un asesor (antes de solicitarlo) ----------
async function verComentariosAsesor(asesorId) {
  const modal = document.getElementById("modal-comentarios");
  const lista = document.getElementById("modal-comentarios-lista");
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

document.getElementById("modal-comentarios-cerrar").addEventListener("click", () => {
  document.getElementById("modal-comentarios").style.display = "none";
});