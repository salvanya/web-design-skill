# Herramientas externas

Son opcionales. Instalar paquetes o skills cambia el entorno: proponerlo y esperar el sí.

## transitions.dev

Librería de Jakub Antalik con 66 transiciones para interfaces (51 gratis y 15 Pro, a diciembre de 2026) en CSS y React. Conviene cuando hace falta una que no está acá: estrellas, paginación, avisos apilados, estados de agentes de IA.

```bash
npx transitions-dev list                          # catálogo
npx transitions-dev add card-resize               # trae una transición gratuita
npx transitions-agent                             # nota de 0 a 100 para las animaciones del proyecto; corre local
npx skills add Jakubantalik/transitions.dev       # instala sus skills en el agente
```

- `transitions-agent` complementa a `auditar.mjs`: aquel mira solo movimiento, con más detalle.
- `transitions-agent fix` propone cambios de código. Presentarlos como cualquier otra propuesta.
- Licencia: uso libre en proyectos propios y comerciales. No se puede redistribuir la colección, así que no copiar sus archivos dentro de esta skill. Las Pro piden plan pago; si las usa una empresa, el plan Business.

## Cuándo sumar otra cosa

| Necesidad | Opción |
|---|---|
| Modelos 3D de producto | `@google/model-viewer` |
| Escenas 3D propias | `three`, o `@react-three/fiber` en React |
| Líneas de tiempo largas con scroll | `gsap` con ScrollTrigger |
| Componentes accesibles en React | shadcn/ui, Radix o Base UI |
| Iconos | Un solo set (ver abajo) |
| Muchos iconos de línea que se transforman, en React, Vue o Svelte | `morphicons` (MIT). Para uno o dos alcanza con la receta `icon-forma` |

## Elegir los iconos

Lucide viene por defecto con shadcn/ui, y con su trazo de 2px muchas aplicaciones terminan iguales. Bajarlo a 1.5 cambia más que pasar a otro set parecido.

| Set | Conviene para |
|---|---|
| Lucide | Uso general. Trazo ajustable con `strokeWidth` |
| Phosphor | Un mismo dibujo en seis pesos, de fino a dos tonos: `regular` en la aplicación y `duotone` en la landing |
| Heroicons | Interfaces con Tailwind que usan pocos iconos |
| Tabler | El más grande: cuando hace falta algo poco común, como un autoelevador |
| Iconoir | Línea más liviana, de 1.5: lectura, notas, marcas editoriales |

Antes de instalar, verificar la versión y la licencia actuales. Si el proyecto ya tiene una librería para eso, usar esa.
