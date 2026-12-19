/* =========================================================
   Itxaso Gurrea · chat.js
   Asistente de Pickaxe "Pregunta al Coach" como burbuja flotante
   en todas las páginas, con una etiqueta junto a la burbuja.

   Rendimiento: el programa de Pickaxe es muy pesado (unos 3 MB),
   así que no se descarga al abrir la página. Se carga la primera vez
   que la persona interactúa (mueve el ratón, toca la pantalla, usa la
   rueda o pulsa una tecla) o pulsa la etiqueta «Pregunta al Coach», que se ve desde
   el principio.
   ========================================================= */

(function () {
  const PICKAXE_ID = "deployment-eb1996a7-986f-4179-8712-5ac2fcd917f5";
  const PICKAXE_SCRIPT = "https://studio.pickaxe.co/api/embed/bundle.js";
  const PICKAXE_BUTTON = ".pickaxe-embed > button";
  // Sin "scroll": al abrir un enlace con «#» (por ejemplo /#sobre-mi) el navegador baja solo
  // hasta esa sección, y eso no es una interacción de la persona.
  const INTERACCIONES = ["pointermove", "pointerdown", "touchstart", "keydown", "wheel"];

  function init() {
    if (document.getElementById(PICKAXE_ID)) return;

    // Contenedor de Pickaxe (su script crea aquí la burbuja flotante)
    const embed = document.createElement("div");
    embed.id = PICKAXE_ID;
    document.body.appendChild(embed);

    // Etiqueta "Pregunta al Coach": visible desde el principio
    const label = document.createElement("button");
    label.type = "button";
    label.className = "chat-label";
    label.textContent = "Pregunta al Coach";
    label.setAttribute("aria-label", "Abrir el chat Pregunta al Coach");
    document.body.appendChild(label);
    document.body.classList.add("chat-ready");

    let cargado = false;
    let abrirAlCargar = false;

    function cargar() {
      if (cargado) return;
      cargado = true;
      INTERACCIONES.forEach((ev) => window.removeEventListener(ev, cargar, { passive: true }));
      const script = document.createElement("script");
      script.src = PICKAXE_SCRIPT;
      script.defer = true;
      document.body.appendChild(script);
    }

    // Abre el chat en cuanto la burbuja de Pickaxe existe
    function abrirCuandoEste() {
      const bubble = document.querySelector(PICKAXE_BUTTON);
      if (bubble) {
        abrirAlCargar = false;
        bubble.click();
      }
      return !!bubble;
    }

    const observer = new MutationObserver(() => {
      if (abrirAlCargar) abrirCuandoEste();
    });
    observer.observe(embed, { childList: true, subtree: true });

    INTERACCIONES.forEach((ev) => window.addEventListener(ev, cargar, { passive: true, once: true }));

    let open = false;
    const sync = () => document.body.classList.toggle("chat-open", open);

    // La burbuja de Pickaxe abre y cierra el chat: seguimos su estado
    document.addEventListener("click", (e) => {
      if (e.target.closest(PICKAXE_BUTTON)) {
        open = !open;
        sync();
      }
    });

    // La etiqueta abre el chat (cargando Pickaxe si aún no lo está)
    label.addEventListener("click", () => {
      if (abrirCuandoEste()) return;
      abrirAlCargar = true;
      cargar();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
