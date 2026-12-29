# Efectos grandes

Un efecto por sitio, elegido por lo que ayuda a entender o a sentir. Se propone antes de hacerlo. La pregunta que decide: **si lo saco, ¿la persona pierde información o ganas?** Si no pierde nada, no va.

| Efecto (receta) | Sirve para | Negocios | No usarlo si |
|---|---|---|---|
| `parallax` | Imaginar cómo es estar en un lugar | Viajes, hoteles, arquitectura | La página es para trabajar o leer |
| `video-expandible` | Entrar en una escena: de tarjeta a pantalla completa | Hoteles, inmobiliarias, producto, moda | No hay un video o una foto que lo merezca |
| `tipografia-cinetica` | Clavar una sola ventaja | Lanzamientos | Hay más de una frase para decir |
| `escena-3d` | Mirar desde todos lados algo cuya forma decide la compra | Muebles, calzado, tecnología | Dos fotos alcanzan |
| `despiece` | Mostrar que lo de adentro vale | Relojes, audio, herramientas | El producto es un servicio |
| `storytelling` | Explicar algo complejo paso a paso | Software, salud, finanzas | Se explica en una frase |
| `galeria-acordeon` | Elegir a dónde entrar o comparar de 3 a 6 estilos | Turismo, interiorismo, moda, portfolios | Una franja angosta de la foto no se entiende |
| `carrusel-profundidad` | Mirar una serie con orden, de a una foto | Fotografía, producto, moda, museos | Hay que comparar las fotos entre sí |
| `muro-deriva` | Mostrar cantidad y variedad de un vistazo | Estudios, comunidades, archivos, catálogos | Hay menos de 10 fotos o se busca algo puntual |
| `galeria-curva` | Demostrar oficio digital | Estudios creativos | Vienen a buscar algo puntual |
| `navegacion-jugable` | Conocer una marca jugando | Entretenimiento, portfolios | Alguien llega con apuro |
| `particulas` | Mostrar cómo muchos forman un sistema | Datos, redes, logística | Los puntos no representan nada |
| `agua` | Transmitir calma o frescura | Spas, termas, bienestar | El sitio es para hacer trámites |

Efectos medianos que también definen carácter, uno por pantalla: `tilt`, `holo`, `dos-caras`, `relieve`, `metal`, `spotlight`, `rim-glow`, `cometa`, `especular`, `borde-degradado`, `fondo-vivo`, `texto-degradado`, `texto-destello`, `magnetico`, `dial`, `carpeta`, `dock`, `gooey`, `disolver`, `confetti`.

## Condiciones para todos

- El contenido existe en el HTML. El efecto lo acompaña, no lo reemplaza.
- Con movimiento reducido hay una versión quieta y completa.
- El título y el botón principal aparecen antes que el efecto. Lo pesado se carga cuando está por verse.
- En celulares modestos no se traba. Si se traba, va una imagen fija.
- Nunca se secuestra el scroll ni se tapa el cursor.

## 3D con modelos reales

La receta `escena-3d` usa CSS y sirve para cajas y libros. Para un producto con volumen hace falta un modelo `.glb` (optimizado, idealmente menos de 3 MB) y `<model-viewer>`, que ya resuelve giro, zoom, realidad aumentada y accesibilidad:

```html
<!-- npm i @google/model-viewer, e importar con import('@google/model-viewer') cuando esté por verse -->
<model-viewer src="/silla.glb" poster="/silla.webp" alt="Silla Tero en guatambú, vista de frente"
  camera-controls touch-action="pan-y" shadow-intensity="0.6" style="width:100%;aspect-ratio:4/3"></model-viewer>
```

Three.js o React Three Fiber se justifican con escenas propias, varios objetos o lógica. Si no hay modelo, decirlo: no simular el producto con formas geométricas.

## Avanzar con el scroll

Las recetas escriben el progreso en `--p` con un poco de JS, que funciona en todos los navegadores. `animation-timeline: view()` hace lo mismo sin JS, pero hay que verificar el soporte actual y dejarlo dentro de `@supports`.
