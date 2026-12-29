# Fundamentos

Índice: dirección · jerarquía · alineación y espacio · tipografía · forma y profundidad · celular · estados · formularios · textos · base técnica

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
- El espacio agrupa: el título va más cerca de su texto que de la sección anterior, más o menos la mitad.
- Entre secciones, `clamp(48px, 8vw, 112px)`. No todas iguales: el ritmo parejo aburre.
- Texto corrido entre 45 y 75 caracteres (`max-width: 65ch`), alineado a la izquierda. Centrar solo bloques de hasta tres líneas.
- Usar `gap` en el contenedor en lugar de márgenes en cada hijo.
- **Icono junto a texto:** mide lo mismo que el interlineado (`width: 1lh; height: 1lh`) y va a 8px. Con texto de 14/20, un icono de 20. Así queda centrado con el primer renglón aunque el texto ocupe dos. Si el interlineado es 1, como en muchos botones, fijar el tamaño a mano.
- **Botón:** el doble de aire a los costados que arriba y abajo. 12 y 24px, con un interlineado de 20, dan 44px de alto, que es el mínimo cómodo para el dedo; la acción principal, 48. Con el mismo aire en los cuatro lados parece una caja apretada.
- **Menú lateral:** el título de cada grupo arranca donde arrancan los iconos, no donde arranca la caja del hover. La caja sobresale hacia afuera y el contenido comparte un solo borde, también con el buscador.
- **Centrado óptico:** triángulos, flechas y mayúsculas en insignias se corrigen a ojo (receta `centrado-optico`).

## Tipografía

- Una o dos familias. Si son dos, que contrasten de verdad. Revisar que tengan tildes, ñ y dígitos tabulares.
- Seis a ocho tamaños. Por ejemplo 14, 16, 18, 22, 28, 36, 48, 64. Para títulos, `clamp()`.
- Interlineado: 1.5 a 1.6 en texto, 1.05 a 1.2 en títulos. Espaciado entre letras de -0.01 a -0.03em en títulos grandes, cero en texto.
- Cuerpo de 16px o más. Por debajo de 18px, peso 400 como mínimo: las finas se deshacen.
- `text-wrap: balance` en títulos y `pretty` en párrafos.
- Tablas, precios y contadores con `font-variant-numeric: tabular-nums`. Código con `slashed-zero`.
- Comillas tipográficas, y que cuelguen afuera del margen en citas destacadas.
- `white-space: nowrap` en botones y pestañas. Si no entra, el texto es largo: acortarlo.
- Fuentes propias en `woff2`, con `font-display: swap` y precarga solo de la del primer pantallazo. Si no se pueden sumar archivos, usar fuentes del sistema o un servicio externo, y avisar que la página pasa a depender de él.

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

- `lang`, `title` y `description` propios por página, `og:image` de 1200x630, favicon y `theme-color`.
- Un `h1` por página y niveles sin saltos. `button` para acciones y `a` para ir a otro lado.
- Contraste de 4.5:1 en texto y 3:1 en títulos grandes, iconos y bordes de campos.
- `alt` que describa, o vacío si la imagen decora. Botones de solo icono con `aria-label`.
- No bloquear el zoom.
