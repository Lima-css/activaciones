// Alterna entre modo oscuro y claro. Por defecto: oscuro (aspecto actual).
// El modo oscuro es la hoja #dark-theme-css; en modo claro se desactiva.
(function () {
    const CLAVE = "tema";
    const estilo = document.getElementById("dark-theme-css");
    let tema = "oscuro";

    try {
        tema = localStorage.getItem(CLAVE) || "oscuro";
    } catch (e) { /* almacenamiento no disponible */ }

    function aplicar() {
        if (estilo) estilo.disabled = tema !== "oscuro";
        document.documentElement.dataset.tema = tema;
        const boton = document.getElementById("btn-tema");
        if (boton) {
            const oscuro = tema === "oscuro";
            boton.querySelector(".material-symbols-outlined").textContent = oscuro ? "light_mode" : "dark_mode";
            boton.title = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
        }
    }

    aplicar();

    document.addEventListener("DOMContentLoaded", () => {
        aplicar();
        document.getElementById("btn-tema")?.addEventListener("click", () => {
            tema = tema === "oscuro" ? "claro" : "oscuro";
            try { localStorage.setItem(CLAVE, tema); } catch (e) { /* ignorar */ }
            aplicar();
        });
    });
})();
