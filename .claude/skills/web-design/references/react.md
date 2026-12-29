# React, Tailwind y Motion

Primero mirar qué usa el proyecto. No sumar Motion para algo que resuelve una transición CSS.

| Necesidad | Usar |
|---|---|
| Hover, pulsar, foco, menús que quedan montados | CSS o clases de Tailwind |
| Animar algo **al desmontarse** | `AnimatePresence` |
| Que un elemento viaje de un lugar a otro | `layoutId` |
| Reordenar arrastrando | `Reorder` |
| Gestos con velocidad | `drag` y `onDragEnd` |
| Cambiar de página en el router | View Transitions, si el framework lo soporta |

Instalación: `npm i motion`, e importar de `motion/react`. En proyectos con `framer-motion` seguir con ese import: la API usada acá es la misma. En Next con App Router, los archivos que usan Motion llevan `"use client"`.

## Componentes listos en `assets/react/`

Probados con React 19, Motion 15 y Tailwind 4. Copiar los que hagan falta junto con `movimiento.ts`, y cambiar los colores por los del proyecto. El tema oscuro está en las variantes `dark:`, que en Tailwind siguen al sistema; con un control manual hay que redefinirlas con `@custom-variant dark`.

| Archivo | Equivale a la receta |
|---|---|
| `movimiento.ts` | `tokens.css`: tiempos, curvas y resortes |
| `Tabs.tsx` | `tabs` + `direccion` |
| `Modal.tsx` | `modal` |
| `TarjetaExpandible.tsx` | `elemento-compartido` |
| `ListaReordenable.tsx` | `reordenar` |
| `ListaDeshacer.tsx` | `deshacer` |
| `Contador.tsx` | `contador` |
| `BotonEstado.tsx` | `boton-estado` |
| `Hoja.tsx` | `hoja` |
| `PorPalabra.tsx` | `palabras` |

## Pasar una receta vanilla a React

- Las que son solo CSS (`press`, `tecla`, `relleno`, `checkbox`, `learn-more`, `avatares`, `mazo`, `skeleton`, todo `pulido`) se copian igual.
- Las que tienen JS: el código va en un `useEffect` con una `ref`, en lugar de `document.querySelector`, y devuelve una función que saca los listeners y observadores.
- Las clases de estado (`.abierto`) pasan a estado de React, reflejado en `data-*` o `aria-*`. En Tailwind: `data-[abierto=true]:scale-100`.
- Lo que cambia en cada cuadro no pasa por `useState`: `useMotionValue`, o escribir en la `ref`.

## Lo que más falla

- Envolver la app en `<MotionConfig reducedMotion="user">`. Sin eso Motion ignora la preferencia. Quita transformaciones y layout, pero no `height` ni `filter`: para eso está `useReducedMotion`.
- `AnimatePresence` tiene que quedar **afuera** del condicional, y cada hijo con una `key` estable. Con el índice como `key`, se anima el elemento equivocado.
- El `layoutId` es global. Con varias instancias, prefijarlo con `useId`.
- `layout` deforma radios y texto: poner `borderRadius` en `style` y `layout="position"` en los textos.
- Tailwind 4 escribe `translate`, `scale` y `rotate` como propiedades propias. `transition-[transform]` no las anima; usar `transition-transform`, que las incluye.
- En Tailwind los nombres de clase tienen que estar completos en el código: `` `bg-${color}-500` `` no se genera.
- Con Radix o shadcn, conservar sus componentes y animar por `data-[state=open]` y `data-[state=closed]`. Ya resuelven foco y teclado. Su variable `--radix-*-content-transform-origin` da el origen correcto del menú.
