---
name: web-design
description: Toolbox de diseño web con recetas de código probadas, auditoría y criterios para que una web deje de verse genérica o "vibecodeada". Cubre layout, tipografía, color, espaciado, textos, animaciones, microinteracciones, transiciones y efectos grandes (parallax, 3D, partículas, scroll storytelling), y que la página se encuentre en Google y en respuestas de IA (SEO, AEO, GEO). Usala siempre que haya que crear, rediseñar, mejorar, pulir o revisar una landing, sitio, dashboard, app o componente de interfaz, aunque no se nombre la skill. También ante frases como "se ve barata", "parece hecha con IA", "dale onda", "animá esto", "mejorá el diseño", "make it look better", "polish the UI", "add micro-interactions", o cuando se pide por nombre un efecto (tabs, modal, skeleton, tilt, shared element, tooltip, confetti, shimmer, grain, stagger, ripple, stepper, switch, hold to confirm). No es para gráficos de datos, presentaciones ni lógica de backend.
argument-hint: "[auditar <url o carpeta> | recetas | qué querés mejorar]"
---

# Diseño web

Hay dos maneras de que una web se vea barata: los detalles descuidados (radios, sombras, contraste, saltos en el celular) y el movimiento torpe o ausente. Esta skill trae criterios para decidir y código probado para resolver ambas.

Los comandos de abajo usan `${CLAUDE_SKILL_DIR}`, la carpeta de esta skill. Los scripts piden Node 22 o superior y no instalan nada.

## Elegir el camino

| Situación | Qué hacer |
|---|---|
| Ya existe la web y piden mejorarla | **Auditar y proponer**. No editar hasta que elijan |
| Piden un cambio puntual ("animá las pestañas") | Hacerlo directo: el pedido ya es la aprobación. No ampliar el alcance |
| Hay que crear algo nuevo | **Construir** |
| Quieren ver opciones | Pasarles la ruta de `assets/recetas/index.html` para que la abran en el navegador: es una galería interactiva y el nombre en verde de cada receta es el que te tienen que decir. Para verlas todas en una sola página: `node "${CLAUDE_SKILL_DIR}/scripts/showcase.mjs" <salida.html>` |

## Auditar y proponer

La persona quiere decidir qué se toca. Por eso la primera respuesta es una propuesta, sin archivos modificados.

1. **Entender** qué hace el sitio, para quién y cuál es la acción principal. Leer los estilos, tokens y componentes existentes. El sistema de diseño del proyecto manda sobre los valores de esta skill.
2. **Revisar el código**: `node "${CLAUDE_SKILL_DIR}/scripts/auditar.mjs" <carpeta>`
3. **Mirar la página**, con el servidor del proyecto levantado o un archivo local:
   `node "${CLAUDE_SKILL_DIR}/scripts/ver.mjs" <url> --anchos 375,1280 --out <carpeta temporal>`
   Devuelve capturas y mediciones (contraste, scroll horizontal, botones partidos o con aire desparejo, radios, blancos táctiles). Abrir las capturas y mirarlas: jerarquía, alineación y personalidad no se miden. Repetir con lo que está escondido abierto (menú, modal, error de formulario): `--js "document.querySelector('.abrir').click()" --nombre modal`. Si la página pide sesión, usar el navegador del agente y evaluar ahí `scripts/inspeccion.js`.
4. **Probar la acción principal** de punta a punta: que el formulario envíe, que los links lleven a algún lado. Una web linda que pierde contactos sigue rota, y ningún script lo detecta.
5. **Descartar lo que no aplica.** Los scripts señalan candidatos. Un anillo de foco reemplazado por otro no es un error, y un texto sobre una capa hermana puede figurar con mal contraste sin tenerlo.
6. **Proponer** con este formato y terminar el turno:

```markdown
**Diagnóstico:** una o dos frases con lo que más pesa.

### Arreglos (no cambian la personalidad)
| # | Qué se nota hoy | Cambio | Dónde |
|---|---|---|---|
| 1 | En el celular la página se corre de costado | La grilla pasa a una columna | `index.html:15` |

### Movimiento
(misma tabla; en Cambio, nombrar la receta)

### Decisiones tuyas (sí cambian la personalidad)
| # | Opción | Qué gana y qué cuesta |

Mi recomendación: hacer 1 a 5 y 8.

**Necesito de vos:** (solo si falta algo: destino de un formulario, fotos, un dato)

¿Cuáles aplico?
```

La numeración sigue de una tabla a la otra, para poder elegir por número. Primero lo que no funciona, después lo que más nota quien visita, con un máximo de unas doce filas. Un hallazgo repetido en veinte archivos es una sola fila. La columna "Qué se nota hoy" describe lo que ve una persona, no la propiedad CSS.

7. **Aplicar solo lo elegido** y verificar (más abajo).

## Siempre, aunque no lo pidan

No son opciones de estilo: es la forma correcta de hacer esas piezas. Van en todo lo que se construye o se toca, y si faltan en una web que se audita, entran en Arreglos. Solo cede ante un sistema de diseño del proyecto que ya defina otra cosa.

| Pieza | Regla | Código |
|---|---|---|
| Botón | El mismo aire visible en los cuatro lados: `costado = arriba + (1lh - 1cap) / 2`. Rellenos en `em`. El icono, a la misma distancia de arriba que del costado | `boton-medidas` |
| Menú con otro nivel, o que abre al pasar el mouse | No se cierra ni cambia mientras el mouse va en diagonal hacia lo que abrió | `submenu` |
| Texto | Los estilos base de [fundamentos.md](references/fundamentos.md#tipografía), una vez por proyecto | `tipografia-fina` |
| Texto que pasa a negrita | El ancho de la negrita ya está reservado: los vecinos no se corren | `tipografia-fina` |
| Icono que cambia de estado | Nunca un corte seco. Se transforma si son de línea; se funde si tienen relleno | `icon-morph`, `icon-forma`, `icon-swap` |
| Tabla | Sin líneas verticales, palabras a la izquierda, números a la derecha y una sola columna en negrita | [fundamentos.md](references/fundamentos.md#tablas) |
| Página que bloquea el scroll o cambia de alto | El lugar de la barra está reservado: `scrollbar-gutter: stable` en `html` | [fundamentos.md](references/fundamentos.md#base-técnica) |
| Menú con iconos y nombres | El icono, con el grosor de la letra y menos brillo; pleno solo en la sección activa | `menu-compacto` |
| Modo oscuro | El texto lleva un paso menos de peso, sin bajar de 400 en texto chico | [color.md](references/color.md#modo-oscuro) |
| Atajo de teclado a la vista | Va en `kbd`, en `em`, y no abre el renglón | `tecla-atajo` |

## Construir

1. Leer [fundamentos.md](references/fundamentos.md) y, si no hay marca definida, [color.md](references/color.md).
2. Antes del código, definir en pocas líneas: acción principal, tono en tres adjetivos concretos, tipografía, paleta y **un** recurso con personalidad. Si dos direcciones muy distintas son igual de razonables, preguntar; si no, elegir y contarlo al final.
3. Construir con textos reales y con todos los estados: vacío, cargando, error, éxito, foco y texto largo. Si la página es pública, seguir [buscadores.md](references/buscadores.md) desde acá: que el texto llegue en el HTML no se agrega al final.
4. Sumar movimiento al final y solo donde informe algo.
5. Verificar.

Un efecto grande (parallax, 3D, partículas, canvas) se propone antes de hacerlo: pesa y define el sitio.

## Usar las recetas

```bash
node "${CLAUDE_SKILL_DIR}/scripts/receta.mjs"               # catálogo: cuándo usar y cuándo evitar
node "${CLAUDE_SKILL_DIR}/scripts/receta.mjs" buscar menu   # filtrar, en español o inglés
node "${CLAUDE_SKILL_DIR}/scripts/receta.mjs" tabs modal    # código completo de esas recetas
```

Pedir solo las que hacen falta. No leer los HTML enteros.

- Cada receta es HTML, CSS y JS sin dependencias. Las variables `--t-*`, `--ease-*`, `--r-*` y `--elev-*` están en `assets/tokens.css`: copiarlas una vez o reemplazarlas por los tokens del proyecto. `--acento`, `--hoja`, `--tinta`, `--papel`, `--suave`, `--linea`, `--mal`, `--bien` y `--sobre-acento` (el texto encima de los cuatro de color) son colores de la demo y van siempre reemplazados por los del proyecto.
- Todas traen tema claro y oscuro. Donde el color cambia dice `light-dark(claro, oscuro)`, y vale el claro mientras el proyecto no declare `color-scheme`. Si el proyecto tiene modo oscuro, ver cómo conectarlo en [color.md](references/color.md); si no lo tiene, dejar solo el primer valor.
- Adaptar nombres y estructura al proyecto. Lo que no se toca es el comportamiento: teclado, `aria-*`, interrupción y movimiento reducido.
- Un formulario en un modal combina `modal`, `error-shake` y `boton-estado`. Si todavía no hay adónde enviar, decirlo en la pantalla en lugar de fingir el éxito.
- En React, leer [react.md](references/react.md): hay componentes listos en `assets/react/` para lo que cambia de verdad (salidas, elementos compartidos, reordenar). Las recetas que son solo CSS se usan igual.

## Reglas que ordenan todo

Los valores y las razones completas están en [movimiento.md](references/movimiento.md).

- **Frecuencia:** cuanto más se usa algo, menos se anima. Un atajo que se usa cien veces por día no lleva animación; un pago aprobado sí.
- **Rápido para entrar, más rápido para salir.** 220 a 320ms al abrir y cerca de 140ms al cerrar. Arranque veloz y aterrizaje suave, nunca lineal.
- **El origen importa.** Lo que se abre crece desde donde se tocó. Lo que se expande es el mismo elemento, no un reemplazo.
- **Todo se puede interrumpir.** Si alguien se arrepiente a mitad de camino, la interfaz responde en el acto.
- **Un protagonista por pantalla.** Si todo se mueve o todo resalta, nada lo hace.
- **Quien pide menos movimiento lo recibe.** Se sacan los desplazamientos y quedan los cambios de opacidad.

## Verificar antes de entregar

1. Correr `ver.mjs` en 320, 375, 768 y 1280, y mirar las capturas: una columna mal ubicada no aparece en ninguna medición. Con movimiento nuevo, correrlo también con `--calmo`; si hay modo oscuro, con `--oscuro`.
2. Que no queden `scrollHorizontal`, `contrasteBajo`, `botonesPartidos` ni errores de consola causados por el cambio.
3. Probar lo interactivo con teclas reales: `--teclas "Tab*3,Enter,Escape"` informa el foco en cada paso. En formularios, probar también el error del servidor, el doble envío y volver a abrir después de cerrar.
4. Correr los tests, tipos o lint que tenga el proyecto.
5. Contar qué cambió, qué no se pudo comprobar y qué quedó sin hacer.

## Qué leer según la tarea

| Tarea | Archivo |
|---|---|
| Layout, jerarquía, tipografía, espaciado, celular, formularios, textos, estados | [references/fundamentos.md](references/fundamentos.md) |
| Paleta, neutros, contraste, degradados, grano, modo oscuro | [references/color.md](references/color.md) |
| Tiempos, curvas, qué animar, rendimiento, psicología | [references/movimiento.md](references/movimiento.md) |
| Que la encuentren en Google y la citen las IA: SEO, AEO, GEO, AIO, SXO | [references/buscadores.md](references/buscadores.md) |
| Elegir un efecto grande según el negocio | [references/efectos.md](references/efectos.md) |
| React, Tailwind, Motion | [references/react.md](references/react.md) |
| Librerías y skills externas | [references/herramientas.md](references/herramientas.md) |
