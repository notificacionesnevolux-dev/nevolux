// public/js/notificaciones.js
// Compartido entre dashboard-estudiante.html, dashboard-asesor.html y dashboard-admin.html.
// Requiere que el HTML tenga: #btn-notificaciones, #notif-badge, #notif-panel, #notif-lista

// Mapa de tipo de notificacion -> data-view a la que hay que navegar al hacer click.
// Si un tipo no existe en el panel actual (por ejemplo "chat" no existe en admin),
// simplemente no se encuentra el nav-item y no pasa nada.
const NOTIF_VISTA_POR_TIPO = {
  nueva_solicitud: "solicitudes",       // panel asesor
  solicitud_aceptada: "chat",           // panel estudiante
  solicitud_rechazada: "mis-solicitudes", // panel estudiante
  nueva_queja: "quejas",                // panel admin
};

function navegarANotificacion(tipo) {
  const vista = NOTIF_VISTA_POR_TIPO[tipo];
  if (!vista) return;
  const navItem = document.querySelector(`.nav-item[data-view="${vista}"]`);
  if (navItem) navItem.click();
}

async function actualizarBadgeNotificaciones() {
  const badge = document.getElementById("notif-badge");
  if (!badge) return;
  try {
    const data = await apiFetch(ENDPOINTS.notificacionesNoLeidas);
    const total = (data && data.total) || 0;
    if (total > 0) {
      badge.textContent = total > 9 ? "9+" : total;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  } catch (err) {
    console.warn(err.message);
  }
}

async function cargarNotificaciones() {
  const lista = document.getElementById("notif-lista");
  if (!lista) return;
  try {
    const notifs = await apiFetch(ENDPOINTS.notificaciones);
    const arr = Array.isArray(notifs) ? notifs : notifs.notificaciones || [];
    if (arr.length === 0) {
      lista.innerHTML = `<div style="padding:0.8rem; color:var(--text-muted); font-size:0.82rem;">No tienes notificaciones.</div>`;
      return;
    }
    lista.innerHTML = arr
      .map((n) => {
        const fecha = n.creado_en ? new Date(n.creado_en).toLocaleString("es-MX") : "";
        const esClickeable = !!NOTIF_VISTA_POR_TIPO[n.tipo];
        return `<div class="notif-item" data-tipo="${n.tipo}" data-id="${n.id}" style="position:relative; padding:0.6rem 1.6rem 0.6rem 0.2rem; border-bottom:1px solid rgba(255,255,255,0.08); ${n.leida ? "opacity:0.55;" : ""} ${esClickeable ? "cursor:pointer;" : ""}">
          <button class="notif-borrar" data-id="${n.id}" title="Borrar" style="position:absolute; top:0.4rem; right:0.1rem; background:none; border:none; color:var(--text-muted); font-size:0.95rem; line-height:1; cursor:pointer; padding:0.15rem 0.35rem;">×</button>
          <div style="font-size:0.82rem;">${n.mensaje}</div>
          <div style="font-size:0.7rem; color:var(--text-muted); margin-top:0.2rem;">${fecha}</div>
        </div>`;
      })
      .join("");

    lista.querySelectorAll(".notif-item").forEach((el) => {
      el.addEventListener("click", () => {
        navegarANotificacion(el.dataset.tipo);
        const panel = document.getElementById("notif-panel");
        if (panel) panel.classList.add("hidden");
      });
    });

    lista.querySelectorAll(".notif-borrar").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        try {
          await apiFetch(ENDPOINTS.eliminarNotificacion(id), { method: "DELETE" });
          await cargarNotificaciones();
          actualizarBadgeNotificaciones();
        } catch (err) {
          console.warn(err.message);
        }
      });
    });
  } catch (err) {
    lista.innerHTML = `<div style="padding:0.8rem; color:var(--text-muted); font-size:0.82rem;">${err.message}</div>`;
  }
}

function asegurarBotonBorrarTodas() {
  const boton = document.getElementById("notif-borrar-todas");
  if (!boton || boton.dataset.bind === "1") return;
  boton.dataset.bind = "1";

  boton.addEventListener("click", async (e) => {
    e.stopPropagation();
    try {
      await apiFetch(ENDPOINTS.eliminarTodasNotificaciones, { method: "DELETE" });
      await cargarNotificaciones();
      actualizarBadgeNotificaciones();
    } catch (err) {
      console.warn(err.message);
    }
  });
}

function initNotificaciones() {
  const btn = document.getElementById("btn-notificaciones");
  const panel = document.getElementById("notif-panel");
  if (!btn || !panel) return;

  asegurarBotonBorrarTodas();

  btn.addEventListener("click", async (e) => {
    e.stopPropagation();
    const abierto = !panel.classList.contains("hidden");
    if (abierto) {
      panel.classList.add("hidden");
      return;
    }
    panel.classList.remove("hidden");
    await cargarNotificaciones();
    try {
      await apiFetch(ENDPOINTS.marcarTodasNotificacionesLeidas, { method: "PUT" });
      actualizarBadgeNotificaciones();
    } catch (err) {
      console.warn(err.message);
    }
  });

  document.addEventListener("click", (e) => {
    if (!panel.classList.contains("hidden") && !panel.contains(e.target) && e.target !== btn) {
      panel.classList.add("hidden");
    }
  });

  actualizarBadgeNotificaciones();
  setInterval(actualizarBadgeNotificaciones, 8000);
}

initNotificaciones();