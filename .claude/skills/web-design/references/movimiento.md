# Movimiento

## Primero: ¿hace falta?

Animar se justifica si responde a una de estas preguntas: ¿de dónde salió esto?, ¿a dónde fue?, ¿se registró lo que hice?, ¿qué cambió?, ¿estoy avanzando o volviendo? Si no responde ninguna, es decoración y tiene que ganarse el lugar.

| Frecuencia de uso | Cuánto animar |
|---|---|
| Cientos de veces por día (atajos, escribir, navegar una tabla) | Nada, o menos de 100ms |
| Varias veces por día (menús, pestañas, hover) | 100 a 220ms, sutil |
| De vez en cuando (modales, paneles, avisos) | 220 a 320ms |
| Una vez (alta, pago, bienvenida, hero) | Hasta 600ms, con carácter |

## Valores

| Token | Valor | Para |
|---|---|---|
| `--t-press` | 90ms | Pulsar |
| `--t-exit` | 140ms | Cerrar, ocultar |
| `--t-enter` | 220ms | Menú, tooltip, cambio de icono |
| `--t-surface` | 320ms | Modal, panel, cambio de tamaño |
| `--t-emphasis` | 520ms | Momento único |
| `--t-stagger` | 40ms | Entre hermanos, con un total menor a 300ms |

| Curva | Para |
|---|---|
| `--ease-out` `cubic-bezier(.22,1,.36,1)` | Casi todo, también cerrar menús, modales y paneles |
| `--ease-ios` `cubic-bezier(.32,.72,0,1)` | Paneles y hojas que recorren mucha distancia |
| `--ease-in-out` | Algo que ya está en pantalla y se traslada |
| `--ease-in` | Caídas y lo que se va sin volver: un aviso descartado, un elemento eliminado |
| `--ease-spring` | Entradas y respuesta al dedo. Nunca al cerrar |
| `linear` | Solo giros continuos, brillos en bucle y lo que sigue al mouse o al scroll |

Escala de partida: .95 a .98. Desplazamiento: 4 a 12px, salvo paneles completos. Blur: 2 a 4px, para disimular un cruce.

## Patrones

- **Entrar y salir no son simétricos.** La salida es más corta y recorre menos. Un cierre nunca lleva retraso. Tampoco lleva `--ease-in` si se puede reabrir a mitad de camino: arranca lento y se siente como demora. `auditar.mjs` marca lo que abre y cierra con la misma duración (`cierre-lento`).
- **Hover:** condicionarlo a `@media (hover: hover)` cuando mueve cosas. En pantallas táctiles queda pegado después del toque.
- **Interrumpir:** las transiciones CSS se redirigen solas desde donde están; los `@keyframes` arrancan de cero. Para estados que van y vienen usar transiciones, `Animation.reverse()` o resortes, no keyframes.
- **Gestos:** al soltar cuenta la velocidad, no solo la distancia. Pasado un límite se ofrece resistencia (receta `hoja`).
- **El control no se mueve bajo el dedo.** El aviso que aparece al usarlo (error, "Copiado", ayuda) tiene su lugar reservado con `min-height` o un ancho fijo. Si no, empuja al botón justo cuando se lo aprieta (receta `mantener-confirmar`).
- **Tooltips:** 250ms de espera para el primero, cero para los siguientes. La espera deja cruzar la barra sin tapar lo que hay detrás.
- **Menús que abren al pasar el mouse, y todo submenú:** el camino más corto hacia una opción es en diagonal y pisa la fila de al lado. Mientras el mouse se dirige a lo que se abrió, no se cierra ni cambia; si se detiene unos 120ms en otra fila, cambia. No reemplazarlo por una demora fija, que hace lento todo el menú (receta `submenu`).
- **Iconos que cambian de estado:** si el segundo es el primero girado, `rotate`. Si comparten líneas, como menú y cerrar, `icon-morph`. Si son de línea y distintos, `icon-forma`. Con relleno o varios colores, `icon-swap`. Interpolar dos `d` con CSS solo sirve si tienen los mismos comandos en el mismo orden; si no, salta.
- **Scroll:** cada elemento aparece una sola vez, y no todas las secciones. El contenido tiene que verse aunque falle el JS. No secuestrar el scroll.

## Rendimiento

La meta es la frecuencia de la pantalla: 60 cuadros por segundo o más. Si no se llega, simplificar o sacar la animación. Un piso de 24 cuadros, como a veces se recomienda, ya se ve entrecortado en una interfaz.

- `transform` y `opacity` son baratos. `filter: blur()` lo es en elementos chicos y por poco tiempo.
- `width`, `height`, `top` y `margin` recalculan la página. Alternativas: `transform`, `grid-template-rows: 0fr → 1fr` para acordeones, FLIP (receta `ordenar`) o View Transitions. En un elemento chico y aislado, como un indicador, animar `width` es aceptable.
- `will-change` solo mientras se anima. Canvas y bucles se pausan fuera de pantalla con `IntersectionObserver`.
- En `pointermove` y `scroll`, leer medidas una vez y escribir en `requestAnimationFrame`.

## Movimiento reducido

`prefers-reduced-motion: reduce` no quiere decir "sin nada". Se sacan desplazamientos, escalas, parallax y rebotes; quedan opacidad y color. Los autoplay se detienen. No usar el truco global `* { animation: none !important }`: deja invisible lo que arranca en opacidad cero y no avisa a los `transitionend`.

## Principios con nombre

| Nombre | Qué implica |
|---|---|
| Fitts | Lo importante, grande y cerca. Blanco táctil de 44px; 24px como mínimo absoluto |
| Hick | Cada opción extra demora la decisión. Recortar el menú, destacar un plan |
| Doherty | El sistema responde en menos de 400ms. La reacción visual al toque, en menos de 100ms |
| Von Restorff | Lo distinto se recuerda. Un solo elemento distinto por pantalla |
| Pico y final | Se recuerdan el mejor momento y el cierre. Invertir ahí (receta `success-check`) |
| Ceguera al cambio | Un cambio sin señal no se ve (receta `resaltar-cambio`) |
| Labor illusion | Mostrar el trabajo hace más llevadera la espera. Solo con pasos reales: inventar demoras es engañar |
| Anticipación | Un gesto breve en contra antes de saltar da peso (receta `like`) |
| Squash and stretch, exageración | Dosis mínima en interfaces (receta `press`); más libertad en juegos y marcas lúdicas |

## Esperas

| Demora | Mostrar |
|---|---|
| Menos de 150ms | Nada |
| 150ms a 1s | Señal en el propio control (receta `boton-estado`) |
| 1 a 10s | Esqueleto con la forma final (receta `skeleton`) o los pasos (`pasos-honestos`) |
| Más de 10s | Progreso medible (receta `boton-progreso`), y poder irse y volver |

Cuando el servidor casi siempre acepta, actualizar al instante y revertir con un aviso si falla (receta `like`).
