// Efectos festivos de Año Nuevo: fuegos artificiales y cuenta regresiva.
// Script clásico (sin módulos). Respeta prefers-reduced-motion.
(function () {
    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const META = new Date(2027, 0, 1, 0, 0, 0); // 1 de enero de 2027, hora local
    const COLORES = ["#FFD700", "#B8860B", "#FFFFFF", "#3b82f6", "#ff6b5c"];
    const MAX_PARTICULAS = 250;

    // ---------- Cuenta regresiva ----------
    const contador = document.getElementById("contador-ano-nuevo");
    let celebrado = false;

    function actualizarContador() {
        if (!contador) return;
        const diff = META - new Date();
        if (diff <= 0) {
            contador.textContent = "¡Feliz Año Nuevo 2027! 🎆";
            celebrado = true;
            return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        contador.textContent = `Faltan ${d}d ${h}h ${m}m ${s}s`;
    }

    actualizarContador();
    setInterval(actualizarContador, 1000);

    // ---------- Canvas de fuegos artificiales ----------
    if (reducirMovimiento) return;

    let canvas = document.getElementById("fuegos-artificiales");
    if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.id = "fuegos-artificiales";
        canvas.className = "fuegos-artificiales";
        document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext("2d");
    const particulas = [];
    let ancho = 0;
    let alto = 0;

    function ajustarTamano() {
        ancho = canvas.width = window.innerWidth;
        alto = canvas.height = window.innerHeight;
    }
    ajustarTamano();
    window.addEventListener("resize", ajustarTamano);

    function azar(min, max) {
        return min + Math.random() * (max - min);
    }

    function rafaga(x, y) {
        const cantidad = Math.floor(azar(40, 60));
        const color = COLORES[Math.floor(Math.random() * COLORES.length)];
        for (let i = 0; i < cantidad; i++) {
            if (particulas.length >= MAX_PARTICULAS) break;
            const angulo = (Math.PI * 2 * i) / cantidad;
            const velocidad = azar(1.5, 4.5);
            particulas.push({
                x,
                y,
                vx: Math.cos(angulo) * velocidad,
                vy: Math.sin(angulo) * velocidad,
                vida: 1,
                color: Math.random() < 0.7 ? color : COLORES[Math.floor(Math.random() * COLORES.length)],
                radio: azar(1.2, 2.6),
            });
        }
    }

    function rafagaAleatoria() {
        rafaga(azar(ancho * 0.15, ancho * 0.85), azar(alto * 0.1, alto * 0.5));
    }

    function dibujar() {
        ctx.clearRect(0, 0, ancho, alto);
        for (let i = particulas.length - 1; i >= 0; i--) {
            const p = particulas[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.04; // gravedad
            p.vx *= 0.99;
            p.vy *= 0.99;
            p.vida -= 0.012;
            if (p.vida <= 0) {
                particulas.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = p.vida;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(dibujar);
    }

    // Ráfaga inicial de bienvenida
    setTimeout(() => {
        for (let i = 0; i < 3; i++) setTimeout(rafagaAleatoria, i * 400);
    }, 300);

    // Ráfagas periódicas (se pausan con la pestaña oculta)
    function siguienteRafaga() {
        if (!document.hidden) {
            rafagaAleatoria();
            if (celebrado) rafagaAleatoria();
        }
        setTimeout(siguienteRafaga, azar(1500, 3000));
    }
    setTimeout(siguienteRafaga, 2000);

    // Botón opcional para celebrar
    document.getElementById("btn-celebrar")?.addEventListener("click", () => {
        for (let i = 0; i < 5; i++) setTimeout(rafagaAleatoria, i * 300);
    });

    requestAnimationFrame(dibujar);
})();
