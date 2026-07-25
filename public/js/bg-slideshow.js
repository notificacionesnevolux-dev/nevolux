/* =========================================================
   NEVOLUX — slideshow de fondo
   Cicla las imágenes dentro de #bg-slideshow cada 8 segundos,
   con un cruce (crossfade) suave manejado por CSS (transition
   de opacity en .bg-slide, ver styles.css).
   ========================================================= */
(function () {
  const container = document.getElementById("bg-slideshow");
  if (!container) return;

  const slides = container.querySelectorAll(".bg-slide");
  if (slides.length <= 1) return;

  let index = 0;
  const INTERVALO_MS = 8000; // 8 segundos por imagen

  setInterval(() => {
    slides[index].classList.remove("active");
    index = (index + 1) % slides.length;
    slides[index].classList.add("active");
  }, INTERVALO_MS);
})();