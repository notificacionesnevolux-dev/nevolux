/* =========================================================
   NEVOLUX — cliente de API
   Endpoints verificados contra authRoutes, estudianteRoutes,
   asesorRoutes, solicitudRoutes, chatRoutes, asesoriaRoutes,
   examenRoutes, materiaRoutes, adminRoutes y quejaRoutes.
   ========================================================= */

// La URL base del backend viene de config.js (ver ese archivo para más
// detalles de por qué existe). config.js debe cargarse ANTES que este
// script en cada HTML.
const API_BASE = NEVOLUX_CONFIG.API_BASE;

const ENDPOINTS = {
  // auth
  login: "/auth/login",
  registroEstudiante: "/auth/registro/estudiante",
  registroAsesor: "/auth/registro/asesor",
  recuperarPassword: "/auth/recuperar",
  restablecerPassword: "/auth/restablecer",

  // materias
  materias: "/materias",

  // estudiante
  perfilEstudiante: "/estudiantes/perfil",
  passwordEstudiante: "/estudiantes/password",
  buscarAsesores: (materiaId) => `/estudiantes/asesores/${materiaId}`,
  fotoEstudiante: "/estudiantes/foto",
  solicitarPerfilAsesor: "/estudiantes/solicitar-asesor",

  // asesor
  perfilAsesor: "/asesores/perfil",
  passwordAsesor: "/asesores/password",
  horarios: "/asesores/horarios",
  horarioId: (id) => `/asesores/horarios/${id}`,
  segundaMateria: "/asesores/segunda-materia",
  fotoAsesor: "/asesores/foto",
  solicitarPerfilEstudiante: "/asesores/solicitar-estudiante",

  // solicitudes
  crearSolicitud: "/solicitudes",
  misSolicitudesEstudiante: "/solicitudes/estudiante",
  misSolicitudesAsesor: "/solicitudes/asesor",
  responderSolicitud: (id) => `/solicitudes/${id}/responder`,
  cancelarSolicitud: (id) => `/solicitudes/${id}/cancelar`,
  archivarSolicitudAsesor: (id) => `/solicitudes/${id}/archivar-asesor`,
  archivarSolicitudEstudiante: (id) => `/solicitudes/${id}/archivar-estudiante`,
  desarchivarSolicitudAsesor: (id) => `/solicitudes/${id}/desarchivar-asesor`,
  desarchivarSolicitudEstudiante: (id) => `/solicitudes/${id}/desarchivar-estudiante`,
  misSolicitudesArchivadasEstudiante: "/solicitudes/estudiante/archivadas",
  misSolicitudesArchivadasAsesor: "/solicitudes/asesor/archivadas",
  eliminarSolicitudEstudiante: (id) => `/solicitudes/${id}/estudiante`,
  eliminarSolicitudAsesor: (id) => `/solicitudes/${id}/asesor`,

  // asesorías activas
  finalizarAsesoria: (solicitudId) => `/asesorias/${solicitudId}/finalizar`,

  // chat
  chatMensajes: (solicitudId) => `/chat/${solicitudId}/mensajes`,

  // calificaciones
  calificarAsesoria: "/calificaciones",
  comentariosAsesor: (asesorId) => `/calificaciones/asesor/${asesorId}`,
  misComentariosAsesor: "/calificaciones/mis-comentarios",

  // examen (certificación de asesor)
  examenIniciar: "/examenes/iniciar",
  examenResponder: "/examenes/responder",
  misIntentosExamen: "/examenes/mis-intentos",

  // quejas y sugerencias
  quejas: "/quejas",
  misQuejas: "/quejas/mias",
  responderQueja: (id) => `/quejas/${id}/responder`,
  archivarQueja: (id) => `/quejas/${id}/archivar`,
  archivarQuejaPropia: (id) => `/quejas/${id}/archivar-propia`,
  desarchivarQuejaPropia: (id) => `/quejas/${id}/desarchivar-propia`,

  // notificaciones
  notificaciones: "/notificaciones",
  notificacionesNoLeidas: "/notificaciones/no-leidas",
  marcarNotificacionLeida: (id) => `/notificaciones/${id}/leer`,
  marcarTodasNotificacionesLeidas: "/notificaciones/leer-todas",
  eliminarNotificacion: (id) => `/notificaciones/${id}`,
  eliminarTodasNotificaciones: "/notificaciones/eliminar-todas",

  // admin
  adminEstudiantes: "/admin/estudiantes",
  adminEditarEstudiante: (id) => `/admin/estudiantes/${id}`,
  adminAsesores: "/admin/asesores",
  adminEditarAsesor: (id) => `/admin/asesores/${id}`,
  adminEliminarCuenta: (id) => `/admin/cuentas/${id}`,
  adminRestablecerPassword: (id) => `/admin/cuentas/${id}/password`,
  adminDeshabilitarCuenta: (id) => `/admin/cuentas/${id}/deshabilitar`,
  adminHabilitarCuenta: (id) => `/admin/cuentas/${id}/habilitar`,
  adminCuentasDeshabilitadas: "/admin/cuentas/deshabilitadas",
  adminRevisarAsesorMateria: (asesorMateriaId) => `/admin/asesor-materia/${asesorMateriaId}/revisar`,
  adminDetalleIntento: (asesorMateriaId) => `/admin/asesor-materia/${asesorMateriaId}/intento`,
  adminSolicitudesUsuario: (usuarioId) => `/admin/usuarios/${usuarioId}/solicitudes`,
  adminChatMensajes: (solicitudId) => `/admin/chat/${solicitudId}/mensajes`,
};

function getSession() {
  try {
    return JSON.parse(localStorage.getItem("nevolux_session") || "null");
  } catch {
    return null;
  }
}

function setSession(session) {
  localStorage.setItem("nevolux_session", JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem("nevolux_session");
}

/** Decodifica el payload de un JWT (sin verificar firma) solo para leer datos como rol/nombre/id. */
function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decodeURIComponent(escape(json)));
  } catch {
    return {};
  }
}

/**
 * Llama a la API. path es una ruta relativa a /api, por ejemplo "/materias".
 */
async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const session = getSession();
    if (session && session.token) headers["Authorization"] = `Bearer ${session.token}`;
    // El JWT trae el rol "original" de registro y no cambia al usar el boton
    // de "Cambiar a modo asesor/estudiante" (eso solo actualiza session.rol
    // en localStorage). Mandamos aqui el modo activo para que el backend
    // sepa en que dashboard esta la persona ahora mismo, no solo con que
    // rol se registro originalmente.
    if (session && session.rol) headers["X-Rol-Activo"] = session.rol;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error("No se pudo conectar con el servidor. ¿Está corriendo el backend?");
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => ({})) : null;

  if (res.status === 401) {
    // Un 401 solo significa "sesión expirada" si esta petición mandaba un
    // token (auth: true). Si auth es false (login, registro, recuperar
    // contraseña), un 401 es simplemente "credenciales incorrectas" y debe
    // mostrarse como error normal, no como si hubiera una sesión que expiro.
    if (auth) {
      clearSession();
      window.location.href = "/index.html";
      throw new Error("Sesión expirada");
    }
    throw new Error((data && (data.mensaje || data.message || data.error)) || "Correo o contraseña incorrectos.");
  }

  if (!res.ok) {
    throw new Error((data && (data.mensaje || data.message || data.error)) || `Error ${res.status}`);
  }

  // El backend envuelve las respuestas exitosas como { ok: true, data: ... }.
  // Desempaquetamos aquí para que el resto del código pueda usar directamente
  // el resultado (un array, un objeto, lo que sea) sin acordarse de ".data".
  if (data && typeof data === "object" && "ok" in data && "data" in data) {
    return data.data;
  }

  return data;
}

/**
 * Sube un archivo a un endpoint que espera multipart/form-data (como /estudiantes/foto
 * o /asesores/foto). No se puede usar apiFetch para esto porque esa función siempre
 * manda Content-Type: application/json.
 *
 * @param {string} path - ruta relativa a /api, ej. ENDPOINTS.fotoEstudiante
 * @param {File} file - el archivo (ej. de un <input type="file">)
 * @param {string} campo - nombre del campo que espera el backend (por defecto "foto")
 */
async function apiUpload(path, file, campo = "foto") {
  const headers = {};
  const session = getSession();
  if (session && session.token) headers["Authorization"] = `Bearer ${session.token}`;
  if (session && session.rol) headers["X-Rol-Activo"] = session.rol;
  // OJO: no se pone "Content-Type" a mano; el navegador arma el boundary
  // correcto de multipart/form-data solo si lo dejamos que lo haga él.

  const formData = new FormData();
  formData.append(campo, file);

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });
  } catch (err) {
    throw new Error("No se pudo conectar con el servidor. ¿Está corriendo el backend?");
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => ({})) : null;

  if (res.status === 401) {
    if (session && session.token) {
      clearSession();
      window.location.href = "/index.html";
      throw new Error("Sesión expirada");
    }
    throw new Error((data && (data.mensaje || data.message || data.error)) || "No autorizado.");
  }

  if (!res.ok) {
    throw new Error((data && (data.mensaje || data.message || data.error)) || `Error ${res.status}`);
  }

  if (data && typeof data === "object" && "ok" in data && "data" in data) {
    return data.data;
  }

  return data;
}

/**
 * Convierte una ruta relativa que devuelve el backend (ej. "/uploads/foto.jpg")
 * en una URL completa y correcta, sin importar si el frontend y el backend
 * corren en el mismo origen (producción) o en puertos distintos (local).
 */
function resolverUrlArchivo(ruta) {
  if (!ruta) return "";
  if (/^https?:\/\//i.test(ruta)) return ruta; // ya es absoluta
  const origenBackend = API_BASE.replace(/\/api$/, "");
  return `${origenBackend}${ruta}`;
}

/**
 * Protege una página de dashboard: redirige si no hay sesión o si esta
 * cuenta no tiene ese rol disponible. Un asesor con doble rol (también
 * estudiante) tiene `session.roles` con ambos valores, así que puede
 * entrar tanto a dashboard-asesor.html como a dashboard-estudiante.html.
 */
function requireRole(rolEsperado) {
  const session = getSession();
  if (!session || !session.token) {
    window.location.href = "/index.html";
    return null;
  }
  const roles = session.roles || [session.rol];
  if (rolEsperado && !roles.includes(rolEsperado)) {
    window.location.href = `/dashboard-${session.rol}.html`;
    return null;
  }
  // Al entrar a esta vista, esa pasa a ser el "modo" activo (para que
  // "Cerrar sesión" y demás recuerden en qué dashboard estaba la persona).
  if (rolEsperado && session.rol !== rolEsperado) {
    session.rol = rolEsperado;
    setSession(session);
  }
  return session;
}

/** true si la cuenta actual tiene ese perfil disponible (doble rol). */
function tieneRolDisponible(rol) {
  const session = getSession();
  if (!session) return false;
  const roles = session.roles || [session.rol];
  return roles.includes(rol);
}

/** Cambia de "Modo asesor" a "Modo estudiante" (o viceversa) y recarga el dashboard correspondiente. */
function cambiarModo(rolNuevo) {
  const session = getSession();
  if (!session) return;
  session.rol = rolNuevo;
  setSession(session);
  window.location.href = `/dashboard-${rolNuevo}.html`;
}

/** Guarda el token/roles nuevos que devuelve el backend tras activar un segundo perfil, sin perder la sesión actual. */
function actualizarSesionConRoles({ token, roles }) {
  const session = getSession() || {};
  session.token = token;
  session.roles = roles;
  setSession(session);
}

function logout() {
  clearSession();
  window.location.href = "/index.html";
}

/**
 * Muestra un mensaje de error visible arriba de una vista (para las cargas
 * automáticas al abrir una sección, donde antes el error solo se mandaba a
 * console.warn y el usuario no se enteraba de que algo falló).
 * Reutiliza el mismo banner si ya existe para no apilar mensajes repetidos
 * (importante en cosas que hacen polling, como el chat).
 *
 * @param {string} viewId - id del contenedor de la vista, ej. "view-perfil"
 * @param {string} mensaje - texto a mostrar
 */
function mostrarErrorVista(viewId, mensaje) {
  const contenedor = document.getElementById(viewId);
  if (!contenedor) return;
  let banner = contenedor.querySelector(".error-vista-banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.className = "form-msg show error error-vista-banner";
    banner.style.marginBottom = "0.8rem";
    contenedor.prepend(banner);
  }
  banner.textContent = mensaje;
}

/** Quita el banner de error de una vista, si lo hay (llamar al recuperar la conexión). */
function limpiarErrorVista(viewId) {
  const contenedor = document.getElementById(viewId);
  const banner = contenedor && contenedor.querySelector(".error-vista-banner");
  if (banner) banner.remove();
}