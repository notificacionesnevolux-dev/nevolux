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
    if (item.dataset.view === "perfil") cargarFotoPerfil();
    if (item.dataset.view === "mis-solicitudes") cargarSolicitudes();
    if (item.dataset.view === "chat") cargarConversaciones();
    if (item.dataset.view === "quejas") { cargarMisQuejas(); cargarSolicitudesParaQueja(); }
    // En celular, al elegir una opción se oculta el menú y se muestra solo
    // el contenido con el botón de regresar. En computadora no aplica.
    if (window.matchMedia("(max-width: 900px)").matches) {
      document.querySelector(".app-shell").classList.add("mobile-contenido-activo");
      window.scrollTo(0, 0);
    }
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
    document.getElementById("perfil-cuatrimestre").textContent = perfil.cuatrimestre || "—";
    document.getElementById("perfil-carrera").textContent = perfil.carrera || "—";
  } catch (err) {
    ["perfil-nombre", "perfil-ap", "perfil-am", "perfil-nacimiento", "perfil-cuatrimestre", "perfil-carrera"]
      .forEach((id) => { document.getElementById(id).textContent = "No se pudo cargar"; });
    mostrarErrorVista("view-perfil", "No se pudo cargar tu perfil: " + err.message);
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
      tr.innerHTML = `<td data-label="Nombre">${nombreCompleto || a.nombre}</td>
        <td data-label="Carrera">${a.carrera ?? "—"}</td>
        <td data-label="Cuatrimestre">${a.cuatrimestre ?? "—"}</td>
        <td data-label="Currículum" style="color:var(--text-muted); font-size:0.85rem;">${a.curriculum ?? "—"}</td>
        <td data-label="Disponibilidad">${horariosHtml}</td>
        <td data-label="Calificación">${calificacionHtml}</td>
        <td data-label=""><button class="btn btn-primary" style="padding:0.4rem 0.9rem; font-size:0.82rem;"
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
      tr.innerHTML = `<td data-label="Materia">${s.materia?.nombre ?? s.materia_id ?? "—"}</td>
        <td data-label="Asesor">${s.asesor?.nombre ?? "—"}</td>
        <td data-label="Estado"><span class="badge ${badgeClass}">${estado}</span></td>
        <td data-label="">${acciones}</td>`;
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
let conversacionesCache = [];

// Texto tipo "hace 2 h" / "hace 3 días" a partir de una fecha ISO, para que
// se vea de un vistazo hace cuanto fue esa conversacion.
function tiempoRelativo(fechaIso) {
  if (!fechaIso) return "";
  const ahora = Date.now();
  const entonces = new Date(fechaIso).getTime();
  const segundos = Math.floor((ahora - entonces) / 1000);
  if (segundos < 60) return "hace un momento";
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias < 30) return `hace ${dias} día${dias === 1 ? "" : "s"}`;
  const meses = Math.floor(dias / 30);
  if (meses < 12) return `hace ${meses} mes${meses === 1 ? "" : "es"}`;
  const anios = Math.floor(meses / 12);
  return `hace ${anios} año${anios === 1 ? "" : "s"}`;
}

function renderizarListaChat() {
  const cont = document.getElementById("chat-list");
  cont.innerHTML = conversacionesCache
    .map(
      (s) => `
      <div class="chat-list-item ${s.id == chatActivo ? "active" : ""}" data-id="${s.id}">
        <span class="chat-list-name">${s.asesor?.nombre ?? "Asesor"}</span>
        <span class="chat-list-subject">${s.materia?.nombre ?? s.materia_id}${
          s.estado === "finalizada" ? ' · <em style="font-style:normal; opacity:0.8;">Finalizada</em>' : ""
        }</span>
        ${s.creado_en ? `<span class="chat-list-time" style="display:block; font-size:0.72rem; color:var(--text-muted); margin-top:0.1rem;">${tiempoRelativo(s.creado_en)}</span>` : ""}
      </div>`
    )
    .join("");
  cont.querySelectorAll(".chat-list-item").forEach((el) => {
    el.addEventListener("click", () => {
      chatActivo = el.dataset.id;
      renderizarListaChat();
      actualizarPanelSegunConversacion();
      abrirChat(chatActivo);
    });
  });
}

// Actualiza el titulo y habilita/deshabilita lo necesario segun si la
// conversacion seleccionada ya esta finalizada (solo lectura) o sigue activa.
function actualizarPanelSegunConversacion() {
  const conv = conversacionesCache.find((s) => s.id == chatActivo);
  const finalizada = conv?.estado === "finalizada";

  document.getElementById("chat-panel-title").textContent = conv
    ? `${conv.materia?.nombre ?? conv.materia_id} — ${conv.asesor?.nombre ?? ""}${finalizada ? " (Finalizada)" : ""}`
    : "—";

  const input = document.getElementById("chat-input");
  const btnEnviar = document.getElementById("chat-enviar");
  const btnFinalizar = document.getElementById("btn-finalizar-asesoria");

  input.disabled = finalizada;
  btnEnviar.disabled = finalizada;
  input.placeholder = finalizada ? "Esta asesoría ya fue finalizada." : "Escribe un mensaje...";
  // "Finalizar asesoria" solo tiene sentido si sigue activa; "Archivar" sigue
  // disponible siempre, incluso en conversaciones ya finalizadas.
  btnFinalizar.classList.toggle("hidden", finalizada);
}

let mostrandoArchivadasChat = false;

// El boton "Ver archivadas" del panel de Chat no existe en el HTML original;
// lo creamos una sola vez justo arriba de la lista de conversaciones, igual
// que se hace con otros elementos dinamicos en este archivo.
function obtenerBtnToggleArchivadasChat() {
  let btn = document.getElementById("btn-toggle-archivadas-chat");
  if (!btn) {
    // Se inserta ANTES de "chat-layout" (no dentro), porque ese contenedor
    // se oculta por completo cuando no hay conversaciones que mostrar. Asi
    // el boton sigue visible incluso si archivaste tu unica conversacion y
    // la lista de activas queda vacia.
    const layout = document.getElementById("chat-layout");
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "btn-toggle-archivadas-chat";
    btn.className = "btn btn-ghost";
    btn.style.cssText = "width:100%; margin-bottom:0.8rem; padding:0.5rem 0.8rem; font-size:0.85rem;";
    btn.textContent = "Ver archivadas";
    btn.addEventListener("click", () => {
      mostrandoArchivadasChat = !mostrandoArchivadasChat;
      chatActivo = null;
      cargarConversaciones();
    });
    layout.parentElement.insertBefore(btn, layout);
  }
  return btn;
}

async function cargarConversaciones() {
  const layout = document.getElementById("chat-layout");
  const empty = document.getElementById("chat-empty");
  const btnArchivar = document.getElementById("btn-archivar-chat");
  const btnToggleArchivadasChat = obtenerBtnToggleArchivadasChat();
  try {
    const endpoint = mostrandoArchivadasChat ? ENDPOINTS.misSolicitudesArchivadasEstudiante : ENDPOINTS.misSolicitudesEstudiante;
    const solicitudes = await apiFetch(endpoint);
    conversacionesCache = (Array.isArray(solicitudes) ? solicitudes : solicitudes.solicitudes || []).filter(
      (s) => ["aceptada", "finalizada"].includes(s.estado ?? (s.aceptar === true ? "aceptada" : ""))
    );
    btnToggleArchivadasChat.textContent = mostrandoArchivadasChat ? "Ver conversaciones activas" : "Ver archivadas";
    if (conversacionesCache.length === 0) {
      empty.textContent = mostrandoArchivadasChat ? "No tienes conversaciones archivadas." : "Todavía no has solicitado ningún asesor.";
      empty.classList.remove("hidden");
      layout.classList.add("hidden");
      chatActivo = null;
      return;
    }
    empty.classList.add("hidden");
    layout.classList.remove("hidden");
    btnArchivar.classList.remove("hidden");
    btnArchivar.textContent = mostrandoArchivadasChat ? "Desarchivar conversación" : "Archivar conversación";
    // Si la conversacion activa ya no esta en la lista (se archivo, etc.),
    // o todavia no hay ninguna seleccionada, se toma la primera.
    if (!chatActivo || !conversacionesCache.some((s) => s.id == chatActivo)) {
      chatActivo = conversacionesCache[0].id;
    }
    renderizarListaChat();
    actualizarPanelSegunConversacion();
    abrirChat(chatActivo);
  } catch (err) {
    empty.textContent = err.message;
    empty.classList.remove("hidden");
    layout.classList.add("hidden");
  }
}

document.getElementById("btn-archivar-chat").addEventListener("click", async () => {
  if (!chatActivo) return;
  if (mostrandoArchivadasChat) {
    try {
      await apiFetch(ENDPOINTS.desarchivarSolicitudEstudiante(chatActivo), { method: "PUT" });
      chatActivo = null;
      cargarConversaciones();
    } catch (err) {
      alert(err.message);
    }
    return;
  }
  if (!confirm('¿Archivar esta conversación? Dejará de aparecer aquí, pero no se borra: podrás verla dando click en "Ver archivadas" y desarchivarla cuando quieras.')) return;
  try {
    await apiFetch(ENDPOINTS.archivarSolicitudEstudiante(chatActivo), { method: "PUT" });
    chatActivo = null;
    cargarConversaciones();
  } catch (err) {
    alert(err.message);
  }
});

document.getElementById("btn-eliminar-chat").addEventListener("click", async () => {
  if (!chatActivo) return;
  if (!confirm("¿Eliminar este chat? Solo desaparecerá de tu historial; el asesor lo seguirá viendo hasta que él también decida eliminarlo. Esta acción no se puede deshacer de tu lado.")) return;
  try {
    await apiFetch(ENDPOINTS.eliminarSolicitudEstudiante(chatActivo), { method: "DELETE" });
    chatActivo = null;
    cargarConversaciones();
  } catch (err) {
    alert(err.message);
  }
});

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
    limpiarErrorVista("view-chat");
  } catch (err) {
    // No borramos los mensajes ya mostrados; solo avisamos que se perdió la
    // conexión, para no dejar al usuario chateando "en el vacío" sin saberlo.
    mostrarErrorVista("view-chat", "Se perdió la conexión con el chat: " + err.message);
  }
}

async function enviarMensajeChat() {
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
}

document.getElementById("chat-enviar").addEventListener("click", enviarMensajeChat);

document.getElementById("chat-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    enviarMensajeChat();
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

// El selector de "conversacion relacionada" no existe en el HTML original; lo
// creamos una sola vez justo antes del textarea del mensaje. Es un dropdown
// custom (no un <select> nativo) para poder mostrar el estado de cada
// conversación con un badge de color y así distinguirlas cuando se repite
// la misma materia/asesor varias veces. Solo se muestra cuando el select
// "queja-alcance" está en "conversacion", para que quede claro que ese caso
// es distinto de una queja general sobre la aplicación.
function obtenerSelectSolicitudQueja() {
  let input = document.getElementById("queja-solicitud");
  if (!input) {
    const textarea = document.getElementById("queja-mensaje");

    const label = document.createElement("label");
    label.id = "queja-solicitud-label-campo";
    label.setAttribute("for", "queja-solicitud-trigger");
    label.textContent = "¿Cuál conversación?";
    label.style.display = "block";
    label.style.marginTop = "0.75rem";

    const wrap = document.createElement("div");
    wrap.id = "queja-solicitud-wrap";
    wrap.style.position = "relative";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = "queja-solicitud-trigger";
    trigger.className = "btn btn-ghost";
    trigger.style.cssText = "width:100%; display:flex; align-items:center; justify-content:space-between; text-align:left; padding:0.6rem 0.9rem;";
    trigger.innerHTML = `<span id="queja-solicitud-label">Selecciona una conversación...</span><span>▾</span>`;

    const panel = document.createElement("div");
    panel.id = "queja-solicitud-panel";
    panel.className = "card hidden";
    panel.style.cssText = "position:absolute; top:105%; left:0; width:100%; max-height:280px; overflow-y:auto; z-index:50; padding:0.3rem 0.3rem 0.8rem;";

    input = document.createElement("input");
    input.type = "hidden";
    input.id = "queja-solicitud";
    input.value = "";

    wrap.appendChild(trigger);
    wrap.appendChild(panel);
    wrap.appendChild(input);

    textarea.parentElement.insertBefore(label, textarea);
    textarea.parentElement.insertBefore(wrap, textarea);

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      panel.classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
      if (!panel.classList.contains("hidden") && !panel.contains(e.target) && e.target !== trigger) {
        panel.classList.add("hidden");
      }
    });

    // Oculto por default: solo se revela cuando eligen "Queja sobre una
    // conversación" en el select de alcance (ver actualizarAlcanceQueja).
    label.classList.add("hidden");
    wrap.classList.add("hidden");
  }
  return input;
}

function seleccionarSolicitudQueja(id, texto) {
  document.getElementById("queja-solicitud").value = id;
  document.getElementById("queja-solicitud-label").textContent = texto;
  document.getElementById("queja-solicitud-panel").classList.add("hidden");
}

// Muestra u oculta el selector de conversación según el select
// "queja-alcance". Al ocultarlo, limpia la selección previa para no
// mandar un solicitud_id "fantasma" en una queja marcada como general.
function actualizarAlcanceQueja() {
  const alcance = document.getElementById("queja-alcance")?.value || "app";
  const label = document.getElementById("queja-solicitud-label-campo");
  const wrap = document.getElementById("queja-solicitud-wrap");
  const input = document.getElementById("queja-solicitud");
  if (!label || !wrap) return;
  if (alcance === "conversacion") {
    label.classList.remove("hidden");
    wrap.classList.remove("hidden");
  } else {
    label.classList.add("hidden");
    wrap.classList.add("hidden");
    document.getElementById("queja-solicitud-panel")?.classList.add("hidden");
    if (input) input.value = "";
    const triggerLabel = document.getElementById("queja-solicitud-label");
    if (triggerLabel) triggerLabel.textContent = "Selecciona una conversación...";
  }
}

document.getElementById("queja-alcance")?.addEventListener("change", actualizarAlcanceQueja);

function badgeClassPorEstado(estado) {
  if (estado === "aceptada") return "badge-ok";
  if (estado === "finalizada") return "badge-info";
  if (estado === "rechazada" || estado === "cancelada") return "badge-block";
  return "badge-pending";
}

async function cargarSolicitudesParaQueja() {
  obtenerSelectSolicitudQueja();
  actualizarAlcanceQueja();
  const panel = document.getElementById("queja-solicitud-panel");
  try {
    const solicitudes = await apiFetch(ENDPOINTS.misSolicitudesEstudiante);
    const lista = Array.isArray(solicitudes) ? solicitudes : solicitudes.solicitudes || [];

    if (lista.length === 0) {
      panel.innerHTML = `<div style="padding:0.6rem 0.7rem; color:var(--text-muted); font-size:0.85rem;">Todavía no tienes conversaciones.</div>`;
      return;
    }

    // La lista ya viene ordenada por fecha (mas reciente primero); mostramos
    // solo las mas recientes para no saturar el selector.
    const opciones = lista
      .slice(0, 8)
      .map((s) => {
        const estado = s.estado ?? "pendiente";
        const materia = s.materia?.nombre ?? s.materia_id ?? "—";
        const asesor = s.asesor?.nombre ?? "—";
        const texto = `${materia} — ${asesor}`;
        const fecha = s.creado_en
          ? new Date(s.creado_en).toLocaleString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
          : "";
        return `<div class="notif-item" data-id="${s.id}" data-texto="${texto.replace(/"/g, "&quot;")}"
            style="padding:0.6rem 0.7rem; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:0.6rem;">
          <div>
            <div>${texto}</div>
            ${fecha ? `<div style="font-size:0.72rem; color:var(--text-muted); margin-top:0.15rem;">${fecha}</div>` : ""}
          </div>
          <span class="badge ${badgeClassPorEstado(estado)}" style="flex-shrink:0;">${estado}</span>
        </div>`;
      })
      .join("");

    panel.innerHTML = opciones;

    panel.querySelectorAll("[data-id]").forEach((el) => {
      el.addEventListener("click", () => {
        seleccionarSolicitudQueja(el.dataset.id, el.dataset.texto);
      });
    });
  } catch (err) {
    panel.innerHTML = `<div style="padding:0.6rem 0.7rem; color:var(--text-muted); font-size:0.85rem;">No se pudieron cargar tus conversaciones: ${err.message}</div>`;
  }
}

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
      tr.innerHTML = `<td data-label="Tipo">${q.tipo === "sugerencia" ? "Sugerencia" : "Queja"}</td>
        <td data-label="Mensaje">${q.mensaje}</td>
        <td data-label="Estado"><span class="badge ${badgeClass}">${q.estatus}</span></td>
        <td data-label="Respuesta">${q.respuesta_admin ? q.respuesta_admin : "<span style='color:var(--text-muted)'>Sin respuesta todavía</span>"}</td>
        <td data-label="">${accion}</td>`;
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

  const alcance = document.getElementById("queja-alcance")?.value || "app";
  const solicitudSeleccionada = document.getElementById("queja-solicitud")?.value || null;

  if (alcance === "conversacion" && !solicitudSeleccionada) {
    msg.textContent = "Elige a cuál conversación se refiere tu queja o sugerencia.";
    msg.className = "form-msg show error";
    return;
  }

  try {
    await apiFetch(ENDPOINTS.quejas, {
      method: "POST",
      body: {
        tipo: document.getElementById("queja-tipo").value,
        mensaje,
        solicitud_id: alcance === "conversacion" ? solicitudSeleccionada : null,
      },
    });
    msg.textContent = "Enviado. El administrador lo revisará pronto.";
    msg.className = "form-msg show ok";
    document.getElementById("queja-mensaje").value = "";
    document.getElementById("queja-alcance").value = "app";
    actualizarAlcanceQueja();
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