# Fundamentos

Índice: dirección · jerarquía · alineación y espacio · paneles de trabajo · tablas · tipografía · forma y profundidad · celular · estados · formularios · textos · base técnica

## Dirección

Lo que delata a una web generada es la suma de decisiones por defecto: Inter, degradado violeta, hero centrado con dos botones, tres tarjetas iguales con icono, emojis, todo redondeado al máximo, "llevá tu negocio al siguiente nivel". Ninguna es un pecado por separado. El problema es que nadie las eligió.

Para salir de ahí, partir del tema. Un taller de muebles tiene maderas, medidas, planos y nombres de herramientas; una clínica tiene turnos, profesionales y horarios. De ese mundo salen la paleta, las fotos, el vocabulario y la estructura. Después, elegir **un** recurso con personalidad (una tipografía con carácter, una foto enorme, un dato en vivo, un efecto) y dejar que lo demás acompañe callado.

Evitar también el reemplazo de moda, porque termina igual de genérico: fondo crema, serif con cursiva y acento terracota.

## Jerarquía

- Una sola acción principal por pantalla. La secundaria se ve secundaria: sin relleno, o como link.
- Entrecerrar los ojos frente a la captura. Lo primero que se distingue tiene que ser lo más importante.
- Se destaca con tamaño, peso, color o espacio. Con uno o dos alcanza. Bajar lo demás suele rendir más que agrandar lo importante.
- En la primera pantalla se entiende qué es, para quién y qué hacer.
- **Precio:** en una grilla de productos no compite con el nombre: mismo color, peso normal y un tamaño más chico, sin bajar de 14px. En planes, ofertas y pago es al revés, porque es lo que se vino a mirar. Nunca esconderlo.
- No todo va en tarjetas. Espacio y una línea separan igual y ensucian menos.

## Alineación y espacio

- **Dos o tres ejes verticales** en toda la página. Encabezado, títulos, tablas y pie arrancan del mismo borde. Muchos sangrados distintos es lo que más se nota sin que nadie sepa nombrarlo.
- Escala de espacio única: 4, 8, 12, 16, 24, 32, 48, 64, 96. Nada de 13 o 27px.
- El espacio agrupa: el título va más cerca de su texto que de la sección anterior, más o menos la mitad. Entre grupos que solo se separan con espacio, al menos el doble que adentro: 8 y 16, o 12 y 24. Si la distancia es la misma, no se ven grupos.
- **Si no entra, sacar algo** antes de achicar los espacios. Menos cosas con aire se ven mejor que todas apretadas.
- Entre secciones, `clamp(48px, 8vw, 112px)`. No todas iguales: el ritmo parejo aburre.
- Texto corrido entre 45 y 75 caracteres (`max-width: 65ch`), alineado a la izquierda. Centrar solo bloques de hasta tres líneas.
- Usar `gap` en el contenedor en lugar de márgenes en cada hijo.
- **Icono junto a texto:** mide lo mismo que el interlineado (`width: 1lh; height: 1lh`) y va a 8px. Con texto de 14/20, un icono de 20. Así queda centrado con el primer renglón aunque el texto ocupe dos. Si el interlineado es 1, fijar el tamaño a mano.
- **Botón:** el mismo aire visible en los cuatro lados. El renglón ya trae espacio arriba y abajo de las letras, así que con el mismo relleno en todos lados parece apretado, y con el doble a los costados, estirado. Se suma al costado justo lo que falta: `padding-inline: calc(var(--py) + (1lh - 1cap) / 2)`. Con `--py: .75em` e interlineado 1.25, un texto de 16 da 44px de alto, el mínimo cómodo para el dedo; la acción principal, `.875em` y 48. Si el alto es fijo, es `calc((alto - 1cap) / 2)`. No escribir los costados a mano: al cambiar el tamaño del texto quedan mal.
- **Icono en un botón:** mide `1lh` y lleva un margen negativo de `calc(var(--py) - var(--px))` del lado del borde. Así queda a la misma distancia de arriba que del costado (receta `boton-medidas`).
- **Menú lateral:** el título de cada grupo arranca donde arrancan los iconos, no donde arranca la caja del hover. La caja sobresale hacia afuera y el contenido comparte un solo borde, también con el buscador.
- **Icono y texto en un menú:** con el mismo peso y el mismo brillo compiten. El grosor del trazo se iguala al de la letra y se baja el brillo del icono, a un 65%, sin perder el contraste de 3:1. El de la sección activa va pleno. En un menú cerrado, solo con iconos, van plenos todos.
- **Menú que se achica:** barra, encabezado y contenido se mueven con un solo valor. Los iconos no cambian de lugar y los nombres solo se desvanecen (receta `menu-compacto`).
- **Centrado óptico:** triángulos, flechas y mayúsculas en insignias se corrigen a ojo (receta `centrado-optico`).

## Paneles de trabajo

Un tablero se ve caro por el espaciado, no por el color. Pocas medidas, repetidas en todos lados:

| Pieza | Medida de partida |
|---|---|
| Menú lateral | 240 a 256px de ancho, con 16 de margen interno |
| Fila de menú o de lista | 32px de alto con mouse; 44 con `@media (pointer: coarse)` |
| Tarjeta | 16 adentro y 12 entre tarjetas, en las dos direcciones |
| Controles | 32px de alto con icono de 16; insignias de 24 |

- Todas las filas del menú con el mismo alto, también el buscador: el ojo baja sin frenarse.
- Dos o tres columnas y una sola separación entre todas las piezas.
- Un solo elemento lleva borde de color o relleno fuerte: lo próximo que hay que hacer. Así se sabe por dónde empezar.
- Cada color significa una cosa y la misma en el menú, las tarjetas y el gráfico ([color.md](color.md)).

## Tablas

- Sin líneas verticales ni una caja por celda: alcanza con una línea fina entre filas.
- Palabras a la izquierda y números a la derecha, con los mismos decimales. El encabezado se alinea como su columna. Nada centrado.
- Una sola columna en negrita, la que se vino a buscar. Las demás, en peso normal.
- Códigos, teléfonos y fechas no se suman ni se comparan por tamaño: van a la izquierda, como texto.

```css
table { border-collapse: collapse; font-variant-numeric: tabular-nums; }
th, td { padding: 10px 12px; border-bottom: 1px solid var(--linea); text-align: start; }
.numero { text-align: end; }        /* en el th y en los td de la columna */
```

## Tipografía

- Una o dos familias. Si son dos, que contrasten de verdad. Revisar que tengan tildes, ñ y dígitos tabulares.
- Seis a ocho tamaños. Por ejemplo 14, 16, 18, 22, 28, 36, 48, 64. Para títulos, `clamp()`.
- Interlineado: 1.5 a 1.6 en texto, 1.05 a 1.2 en títulos. Espaciado entre letras de -0.01 a -0.03em en títulos grandes, cero en texto.
- Cuerpo de 16px o más. Por debajo de 18px, peso 400 como mínimo: las finas se deshacen. En modo oscuro, un paso menos de peso ([color.md](color.md#modo-oscuro)).
- `text-wrap: balance` en títulos y `pretty` en párrafos.
- Tablas, precios y contadores con `font-variant-numeric: tabular-nums`. Código con `slashed-zero`.
- Comillas tipográficas, y que cuelguen afuera del margen en citas destacadas.
- `white-space: nowrap` en botones y pestañas. Si no entra, el texto es largo: acortarlo.
- Fuentes propias en `woff2`, con `font-display: swap` y precarga solo de la del primer pantallazo. Si no se pueden sumar archivos, usar fuentes del sistema o un servicio externo, y avisar que la página pasa a depender de él.

Estilos base, una vez por proyecto:

```css
h1, h2, h3 { text-wrap: balance; }
p, li { text-wrap: pretty; }
a { text-underline-offset: .2em; }                    /* el subrayado no corta la g ni la p */
sup, sub { position: relative; font-size: .7em; line-height: 0; vertical-align: baseline; }
sup { top: -.5em; } sub { bottom: -.25em; }           /* no abren el renglón */
table { font-variant-numeric: tabular-nums; }
code { font-variant-numeric: slashed-zero; }
```

Según el caso:

- **Etiquetas en mayúsculas o con serif, dentro de una caja:** quedan altas, porque la fuente guarda lugar para la "g". `text-box: trim-both cap alphabetic` lo recorta. Va en el texto y no en el contenedor `flex`, donde no hace nada. Con ese recorte el relleno pasa a ser igual en los cuatro lados. Funciona en navegadores desde agosto de 2026.
- **Negrita al pasar o al elegir:** corre a los vecinos. Reservar el ancho con una copia invisible, o cambiar el color en lugar del peso.
- **Siglas en medio de un párrafo:** `font-variant-caps: all-small-caps`, si la fuente trae versalitas.
- **Columnas de menos de 40 caracteres:** `hyphens: auto`, que necesita `lang="es"` en `html`. No en títulos ni botones.
- **Títulos de tarjetas:** a dos o tres renglones con `line-clamp`, para que la grilla no quede despareja. El título completo tiene que verse al entrar.
- **Nombres de archivo:** se cortan en el medio. El final y la extensión distinguen un archivo de otro (receta `subida`).

Código de estos detalles: receta `tipografia-fina`.

## Forma y profundidad

- Tres radios en todo el sitio. **Interior = exterior menos relleno** (receta `radio-concentrico`).
- Bordes con transparencia, no un gris fijo (`borde-translucido`).
- Tres niveles de sombra, cada uno con tres o cuatro capas chicas, teñidas con el matiz del fondo (`sombra-capas`). La luz viene siempre de arriba.
- Un filo claro de 1px arriba da volumen a botones llenos.
- Elegir borde o sombra según el caso. Los dos juntos y fuertes ensucian.
- Lo que se superpone y se atenúa, se atenúa como grupo: opacidad en el contenedor (`grupo-opacidad`).
- Iconos de un solo set, con el mismo grosor de trazo y parecido al de la letra que acompañan: 1.5px con texto de peso 400 o 500, 2px con 600 o más. El trazo se achica con el icono: uno de 2px dibujado a 24 queda en 1.3 si se muestra a 16. Cuál elegir: [herramientas.md](herramientas.md).
- "+", "−" y "×" también van dibujados: como letras quedan fuera de centro, y se nota más si giran. Los emojis cambian según el sistema.

## Celular

- Diseñar a 375px y comprobar también 320px. Nunca scroll horizontal de la página: tablas y código se desplazan dentro de su propio contenedor.
- `100svh` en lugar de `100vh`, para que nada salte cuando se esconde la barra. `100dvh` solo en capas a pantalla completa.
- Grillas con `repeat(auto-fit, minmax(min(100%, 260px), 1fr))`: se acomodan sin media queries.
- Hijos de flex y grid con texto largo necesitan `min-width: 0`.
- Imágenes con `width` y `height` o `aspect-ratio`, así la página no salta al cargar.
- Campos con texto de 16px o más: con menos, iOS hace zoom. Usar `type`, `inputmode` y `autocomplete` correctos.
- Nada depende del hover. Acción principal al alcance del pulgar y `env(safe-area-inset-bottom)` en barras fijas.
- Carruseles con borde difuso para avisar que sigue (receta `carrusel`).

## Estados

Cada pieza interactiva tiene reposo, hover, foco, pulsado, deshabilitado y cargando. Cada vista tiene vacío, cargando, error, parcial y lleno.

- **Foco:** `:focus-visible { outline: 2px solid; outline-offset: 2px }`. No sacarlo, ni animarlo.
- **Hover:** el contraste se cuida también acá. Con texto blanco el fondo se oscurece; si se aclara, el texto se pierde.
- **Error:** decir qué pasó y cómo seguir, junto al campo. Color más icono o texto, nunca color solo.
- **Vacío:** qué va a haber ahí y un botón para empezar.
- **Borrar:** si se puede deshacer, sin confirmación y con "Deshacer" (receta `deshacer` en una lista, `fila-deslizable` si en el celular cada fila tiene varias acciones, `mecha` en un botón suelto). Si no se puede, confirmación que nombre lo que se pierde; si además se hace seguido, mantener apretado (receta `mantener-confirmar`).
- Probar con un nombre larguísimo, cero elementos y mil elementos.

## Formularios

- **No pedir lo que ya se sabe.** "Usar la dirección de entrega", ya marcado, reemplaza seis campos. Lo que no hace falta para este paso se pide después o no se pide.
- **Muchas opciones:** mostrar las dos o tres que elige casi todo el mundo y dejar el resto detrás de "Ver los 8 horarios". Una puede venir marcada si es la que le conviene a la persona. Nunca marcar de antemano algo que suma un costo o da un permiso.
- Una sola columna. La etiqueta va arriba del campo y siempre visible: el texto de ejemplo desaparece al escribir.
- El ancho del campo anticipa el dato: un código postal no ocupa toda la fila.
- Si casi todo es obligatorio, señalar lo opcional.
- El error se marca al salir del campo o al enviar, no mientras se escribe (receta `error-shake`). Al enviar, el foco va al primero con error y no se borra nada de lo escrito.
- No dejar el botón de enviar apagado sin explicación: que se pueda tocar y diga qué falta.
- **Varios archivos:** avance y resultado de cada uno, y reintentar solo el que falló (receta `subida`).

## Textos

- Concreto antes que grandilocuente. "Tomá pedidos desde la mesa" dice más que "Potenciá tu gastronomía".
- El botón dice qué pasa al tocarlo: "Crear cuenta", "Descargar PDF". No "Enviar" ni "Click acá".
- **Herramientas con icono y nombre a la vista.** Solos van los que todo el mundo reconoce: buscar, cerrar, reproducir. Un tooltip no alcanza, porque en el celular no aparece.
- Lo que se elige con los ojos se muestra: un filtro, una plantilla o un color llevan miniatura además del nombre.
- La misma acción se llama igual en el botón, el título y la confirmación.
- La urgencia se escribe ("Vence hoy a las 18"), no se pinta de rojo.
- No inventar testimonios, clientes, métricas ni premios. Si falta el dato, avisar y dejar el hueco señalado.
- Respetar el idioma y el tratamiento (vos, tú, usted) que ya usa el sitio.

## Base técnica

- **Barra de scroll:** `html { scrollbar-gutter: stable; }` si la página bloquea el scroll al abrir un modal, o si cambia de alto al filtrar o cambiar de pestaña. Sin eso, la barra aparece o desaparece y todo se corre unos píxeles al costado. Reemplaza al `padding-right` calculado con JavaScript. En celulares y donde la barra flota sobre el contenido no cambia nada. En las páginas cortas queda una franja vacía del color de fondo de `html`.
- `lang`, `title` y `description` propios por página, `og:image` de 1200x630, favicon y `theme-color`.
- Un `h1` por página y niveles sin saltos. `button` para acciones y `a` para ir a otro lado.
- Contraste de 4.5:1 en texto y 3:1 en títulos grandes, iconos y bordes de campos.
- `alt` que describa, o vacío si la imagen decora. Botones de solo icono con `aria-label`.
- No bloquear el zoom.
- Si la página es pública, sumar lo de [buscadores.md](buscadores.md).
- **Imágenes:** en AVIF o WebP y del tamaño en que se ven, con `srcset` y `sizes`. Las de más abajo llevan `loading="lazy"`; la principal nunca, y suma `fetchpriority="high"`.
- **JavaScript:** lo que no hace falta en la primera pantalla (mapas, videos, 3D, chats) se carga cuando se acerca o cuando lo tocan. Antes de sumar una librería, ver si alcanza con CSS.
