# Color

Si el proyecto ya tiene colores, se usan esos. Lo que sigue es para cuando no hay paleta o faltan piezas.

## Armar una paleta desde un color

`node "${CLAUDE_SKILL_DIR}/scripts/paleta.mjs" "#12b3a4"` aplica este método, devuelve variables CSS y dice qué texto se lee sobre cada color:

| Rol | Cálculo en HSB, partiendo del principal |
|---|---|
| Acento | Matiz − 137,5° (ángulo áureo), brillo 95%. Si cae en violeta, el script suma en lugar de restar |
| Claro | Saturación × 0,382, brillo 81% |
| Oscuro | Brillo × 0,382 |
| Neutros | Mismo matiz con saturación muy baja |

Es un buen punto de partida, no una garantía: el brillo HSB no mide cuánto se lee un color. El acento suele salir demasiado claro para texto blanco, y por eso el script agrega variantes `-texto`. Mirar el resultado puesto en la página y ajustar.

## Reparto

- Alrededor de 60% neutro, 30% secundario y 10% acento. El acento se guarda para la acción principal.
- **Una sola familia de grises**, teñida hacia el matiz de la marca. Mezclar `slate`, `gray` y `zinc` es de lo más común en webs generadas.
- Texto principal casi negro, no `#000`. Dos niveles de texto alcanzan: principal y suave.
- Verde, rojo y ámbar solo para estados, y siempre acompañados de texto o icono.
- **Un color, un significado.** Si el azul es "respondido", lo es en el menú, en la tarjeta y en el gráfico, y no se usa para otra cosa. Si un color no significa nada, va en gris.
- Nombrar por función (`--texto-suave`, `--superficie`), no por color.

## Contraste

4.5:1 para texto; 3:1 desde 24px, o desde 18,7px en negrita, y para iconos y bordes de campos. `ver.mjs` lo mide sobre fondos lisos. Sobre fotos y degradados hay que mirarlo: `contrasteAMano` lista los textos que están en ese caso; medir contra el punto más desfavorable del fondo. Se resuelven con un velo de curva suave (receta `degradado-suave`).

## Degradados

- Entre colores vecinos. Si cruzan media rueda, el centro se ensucia; `linear-gradient(in oklch, …)` ayuda.
- Con curva, no lineales: varias paradas intermedias evitan el corte visible.
- Los fondos grandes y oscuros muestran franjas. Grano SVG con `feTurbulence` en un pseudo elemento, `mix-blend-mode: overlay` y opacidad cercana a .5 (receta `grano`). Debajo del texto, nunca encima. Sobre fondos claros, bajar a .15 o .25.
- El violeta a azul en diagonal es la firma de la web generada. Usarlo solo si es la marca.

## Modo oscuro

- No es invertir. Fondo gris muy oscuro con matiz, texto cerca del 90% de blanco y acentos menos saturados.
- La altura se muestra aclarando la superficie: sobre negro las sombras casi no se ven.
- **El texto claro sobre oscuro parece más grueso** que el mismo texto al revés. Bajarle un paso: de 700 a 600, de 600 a 500, de 500 a 400. Nunca menos de 400 en texto chico. Con una fuente variable alcanza con unos 30 a 50 puntos. Mirar los dos temas uno al lado del otro.
- Un acento claro ya no admite texto blanco encima: el color de ese texto también cambia (`--sobre-acento` en las recetas).
- Lo que se distinguía por ser más blanco que su fondo (la pestaña activa, un menú) necesita aclararse o un filo de 1px.
- Los tintes translúcidos salen del texto, `color-mix(in srgb, var(--tinta) 8%, transparent)`, y sirven en los dos temas.
- Declarar `color-scheme: light dark` en `:root` para que campos y barras acompañen. Eso también activa el segundo valor de `light-dark(claro, oscuro)`, que es como están escritas las recetas. Para un control manual, fijar `color-scheme: light` o `dark` en `html`; en un contenedor cambia solo esa parte.
- Si el proyecto maneja el tema con una clase, alcanza con `.dark { color-scheme: dark; }` y `:root { color-scheme: light; }`. `light-dark()` acepta colores, no imágenes ni sombras enteras, y necesita navegadores desde mediados de 2024. Para anteriores, pasar los segundos valores a un bloque aparte.
- Con variables por función, cambia solo un bloque. No agregar modo oscuro si no lo pidieron: proponerlo. Para el control, receta `interruptor`.
