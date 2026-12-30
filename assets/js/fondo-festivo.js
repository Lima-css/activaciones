// Fondo festivo: copos de nieve y confeti dorado/plateado cayendo.
// Script clásico (sin módulos). Respeta prefers-reduced-motion y pausa con la pestaña oculta.
(function () {
    "use strict";

    var COLOR_ORO = "#d4af37";
    var COLOR_PLATA = "#c0c0c0";
    var CANTIDAD_ESCRITORIO = 70;
    var CANTIDAD_MOVIL = 30;
    var UMBRAL_MOVIL = 768;

    function iniciar() {
        try {
            // No ejecutar si el usuario prefiere movimiento reducido.
            if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                return;
            }
            if (!document.body || typeof window.requestAnimationFrame !== "function") {
                return;
            }

            var canvas = document.createElement("canvas");
            canvas.id = "fondo-festivo";
            canvas.setAttribute("aria-hidden", "true");
            canvas.style.position = "fixed";
            canvas.style.top = "0";
            canvas.style.left = "0";
            canvas.style.width = "100%";
            canvas.style.height = "100%";
            canvas.style.pointerEvents = "none";
            canvas.style.zIndex = "-1";
            document.body.appendChild(canvas);

            var ctx = canvas.getContext("2d");
            if (!ctx) {
                canvas.parentNode.removeChild(canvas);
                return;
            }

            var ancho = 0;
            var alto = 0;
            var dpr = 1;
            var particulas = [];
            var rafId = null;
            var ultimoTiempo = 0;
            var tiempo = 0;

            function azar(min, max) {
                return min + Math.random() * (max - min);
            }

            function cantidadObjetivo() {
                return window.innerWidth <= UMBRAL_MOVIL ? CANTIDAD_MOVIL : CANTIDAD_ESCRITORIO;
            }

            function colorConAlpha(hex, alpha) {
                var r = parseInt(hex.slice(1, 3), 16);
                var g = parseInt(hex.slice(3, 5), 16);
                var b = parseInt(hex.slice(5, 7), 16);
                return "rgba(" + r + "," + g + "," + b + "," + alpha.toFixed(3) + ")";
            }

            function crearParticula(desdeArriba) {
                // ~60% nieve, ~40% confeti
                var esNieve = Math.random() < 0.6;
                var base = {
                    x: azar(0, ancho || window.innerWidth),
                    y: desdeArriba ? azar(-40, -5) : azar(0, alto || window.innerHeight),
                    fase: azar(0, Math.PI * 2),
                    frecuencia: azar(0.6, 1.6),
                    amplitud: azar(8, 28),
                    rotacion: azar(0, Math.PI * 2),
                    velocidadRotacion: azar(-1.5, 1.5)
                };
                if (esNieve) {
                    base.tipo = "nieve";
                    base.radio = azar(1.2, 3.2);
                    base.vy = azar(18, 48);
                    base.alpha = azar(0.45, 0.9);
                    base.color = "rgba(255,255,255," + base.alpha.toFixed(3) + ")";
                } else {
                    var r = Math.random();
                    var hex = r < 0.45 ? COLOR_ORO : (r < 0.8 ? COLOR_PLATA : "#ffffff");
                    base.tipo = "confeti";
                    base.ancho = azar(3, 7);
                    base.alto = azar(5, 11);
                    base.vy = azar(30, 75);
                    base.alpha = hex === "#ffffff" ? azar(0.35, 0.7) : azar(0.55, 0.95);
                    base.color = colorConAlpha(hex, base.alpha);
                }
                return base;
            }

            function poblar() {
                var total = cantidadObjetivo();
                particulas = [];
                for (var i = 0; i < total; i++) {
                    particulas.push(crearParticula(false));
                }
            }

            function ajustarTamano() {
                dpr = Math.min(window.devicePixelRatio || 1, 2);
                ancho = window.innerWidth;
                alto = window.innerHeight;
                canvas.width = Math.max(1, Math.floor(ancho * dpr));
                canvas.height = Math.max(1, Math.floor(alto * dpr));
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                if (particulas.length !== cantidadObjetivo()) {
                    poblar();
                }
            }

            var resizeTimer = null;
            function alRedimensionar() {
                if (resizeTimer) clearTimeout(resizeTimer);
                resizeTimer = setTimeout(function () {
                    resizeTimer = null;
                    ajustarTamano();
                }, 150);
            }

            function dibujarParticula(p) {
                var balanceo = Math.sin(tiempo * p.frecuencia + p.fase) * p.amplitud;
                var x = p.x + balanceo;
                if (x < -30) x += ancho + 60;
                else if (x > ancho + 30) x -= ancho + 60;

                if (p.tipo === "nieve") {
                    ctx.globalAlpha = p.alpha;
                    ctx.fillStyle = "#ffffff";
                    ctx.beginPath();
                    ctx.arc(x, p.y, p.radio, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.save();
                    ctx.translate(x, p.y);
                    ctx.rotate(p.rotacion);
                    ctx.fillStyle = p.color;
                    ctx.fillRect(-p.ancho / 2, -p.alto / 2 * Math.abs(Math.cos(p.rotacion * 1.3)) - 0.5, p.ancho, p.alto * Math.abs(Math.cos(p.rotacion * 1.3)) + 1);
                    ctx.restore();
                }
            }

            function actualizar(delta) {
                for (var i = 0; i < particulas.length; i++) {
                    var p = particulas[i];
                    p.y += p.vy * delta;
                    if (p.tipo === "confeti") {
                        p.rotacion += p.velocidadRotacion * delta;
                    }
                    if (p.y > alto + 20) {
                        particulas[i] = crearParticula(true);
                    }
                }
            }

            function frame(ahora) {
                rafId = null;
                if (document.hidden) return;
                if (!ultimoTiempo) ultimoTiempo = ahora;
                var delta = Math.min((ahora - ultimoTiempo) / 1000, 0.05);
                ultimoTiempo = ahora;
                tiempo += delta;

                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.clearRect(0, 0, ancho, alto);
                actualizar(delta);
                for (var i = 0; i < particulas.length; i++) {
                    dibujarParticula(particulas[i]);
                }
                ctx.globalAlpha = 1;
                rafId = window.requestAnimationFrame(frame);
            }

            function iniciarAnimacion() {
                if (rafId !== null || document.hidden) return;
                ultimoTiempo = 0;
                rafId = window.requestAnimationFrame(frame);
            }

            function detenerAnimacion() {
                if (rafId !== null) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }

            ajustarTamano();
            poblar();
            window.addEventListener("resize", alRedimensionar);
            document.addEventListener("visibilitychange", function () {
                if (document.hidden) {
                    detenerAnimacion();
                } else {
                    iniciarAnimacion();
                }
            });

            iniciarAnimacion();
        } catch (e) {
            // Sin errores visibles si algo no está disponible.
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
})();
