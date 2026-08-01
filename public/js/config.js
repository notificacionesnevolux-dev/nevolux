/* =========================================================
   NEVOLUX — configuración del frontend
   Este archivo cumple el rol de "variable de entorno" para el
   frontend. Como este proyecto es HTML/JS plano (sin bundler
   como Vite o Webpack), el navegador no puede leer un archivo
   .env directamente — por eso la URL base del backend se define
   aquí, en un solo lugar, en vez de calcularse repartida por el
   código.

   Para cambiar de entorno (por ejemplo al desplegar en Railway o
   Render), solo hay que editar la línea de abajo. No se necesita
   tocar ningún otro archivo del proyecto.
   ========================================================= */

const NEVOLUX_CONFIG = {
  // En localhost/127.0.0.1 el backend corre en el puerto 4000.
  // En producción, frontend y backend se sirven desde el mismo
  // origen, así que basta con la ruta relativa "/api".
  API_BASE:
    window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "http://localhost:4000/api"
      : "/api",
};