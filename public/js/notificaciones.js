// public/js/notificaciones.js
// Compartido entre dashboard-estudiante.html y dashboard-asesor.html.
// Requiere que el HTML tenga: #btn-notificaciones, #notif-badge, #notif-panel, #notif-lista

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
        return `<div style="padding:0.6rem 0.2rem; border-bottom:1px solid rgba(255,255,255,0.08); ${n.leida ? "opacity:0.55;" : ""}">
          <div style="font-size:0.82rem;">${n.mensaje}</div>
          <div style="font-size:0.7rem; color:var(--text-muted); margin-top:0.2rem;">${fecha}</div>
        </div>`;
      })
      .join("");
  } catch (err) {
    lista.innerHTML = `<div style="padding:0.8rem; color:var(--text-muted); font-size:0.82rem;">${err.message}</div>`;
  }
}

function initNotificaciones() {
  const btn = document.getElementById("btn-notificaciones");
  const panel = document.getElementById("notif-panel");
  if (!btn || !panel) return;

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