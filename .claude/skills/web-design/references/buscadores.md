# Buscadores y respuestas de IA

Para páginas públicas que alguien tiene que encontrar. Un panel interno o una app con sesión no la necesita: ahí alcanza con `noindex`.

Índice: qué es cada sigla · que se pueda leer · contenido que se puede citar · título y descripción · datos estructurados · quién puede entrar · después del clic · lo que no hace falta · comprobar · fuentes

Revisado en diciembre de 2026. Los nombres de los robots y los resultados que muestra Google cambian seguido: ante la duda, abrir la fuente.

## Qué es cada sigla

Son cinco nombres para un mismo trabajo con distinto destino. No hay cinco listas de tareas: Google y Bing dicen que sus respuestas de IA salen del mismo índice que la búsqueda común.

| Sigla | Qué busca | Qué se hace en la página |
|---|---|---|
| SEO | Aparecer en los resultados | Que se pueda leer, título claro, links reales |
| AEO | Ser la respuesta destacada | La pregunta como subtítulo y la respuesta justo debajo |
| GEO | Que una IA la cite como fuente | Lo anterior, más datos propios y dejar entrar a los robots de búsqueda |
| AIO | Que el modelo ya conozca la marca | Poco: permitir o no el entrenamiento. El resto pasa fuera del sitio y nadie lo garantiza |
| SXO | Que quien llega haga algo | Página rápida, que cumple lo que prometía el resultado, con una acción clara |

Nada de esto asegura un puesto ni una cita. No prometerlo.

## Que se pueda leer

- **El texto importante viene en el HTML que manda el servidor.** Google ejecuta JavaScript, pero más tarde, y no todos los robots lo hacen. En React o Vue: generar la página en el servidor o al compilar.
- **Nada importante aparece recién con un clic.** Google no toca ni hace scroll. En pestañas, acordeones y modales el texto está en el HTML y solo se oculta. Lo que entra con el scroll también: la animación cambia cómo se ve, no si existe.
- Links con `<a href="/servicios">`. Un `div` con `onclick` o una ruta `#/servicios` no se siguen.
- Lista infinita: cada tramo con su propia dirección (`?pagina=2`) y links entre ellas.
- Una sola dirección por contenido, con `<link rel="canonical">` en el HTML. Si una página se muda, redirección 301.
- Una página que no existe responde 404, no un 200 que dice "no encontramos nada".
- `sitemap.xml` solo con las direcciones definitivas y `lastmod` verdadero.
- **`noindex` no se combina con `robots.txt`.** Si el robot no puede entrar, no llega a leer el `noindex`, y la dirección puede aparecer igual. Para esconder una página: dejarla entrar y poner `noindex`.
- Revisar que el `noindex` del sitio de prueba no haya pasado a producción. `auditar.mjs` lo busca en el código (`noindex-olvidado`), igual que la falta de `canonical` (`sin-canonica`).

## Contenido que se puede citar

- **Responder primero.** La definición, el precio o el plazo van arriba; la historia, después.
- Si la gente lo busca como pregunta, el subtítulo es esa pregunta y las dos primeras líneas la contestan completa. Solo con preguntas que los clientes hacen de verdad.
- Cada afirmación se entiende sola: "El envío a Rosario tarda 48 horas" y no "Tarda eso mismo".
- **Lo que solo este negocio puede decir** pesa más que cualquier ajuste técnico: precios, medidas, fotos propias, casos, cómo se trabaja. Un "7 consejos para…" lo puede escribir cualquiera. Si falta, pedirlo; no inventarlo.
- El mismo nombre para el negocio, los productos y los lugares en todo el sitio.
- Un tema por página, y una página por tema. No fabricar una por cada barrio o variante de la búsqueda: Google lo trata como spam.
- Los datos no van solo dentro de una imagen o un video. Los horarios, el menú y los precios son texto.
- Fecha de actualización a la vista cuando el dato vence, y cambiarla solo si cambió el contenido.

## Título y descripción

```html
<title>Service de aire acondicionado en Rosario | Clima Sur</title>
<meta name="description" content="Limpieza, carga de gas y reparación a domicilio. Turnos en 48 horas, de lunes a sábado.">
<link rel="canonical" href="https://www.example.com/service">
```

- El título dice qué es la página y termina con la marca. Nunca "Inicio" ni la misma palabra repetida. No hay un largo máximo: se corta según la pantalla, así que lo importante va primero.
- Un solo título grande por página, y que coincida con el `<title>`. Si dos compiten, Google puede tomar el equivocado.
- La descripción resume esa página con datos concretos. Google suele armar la suya con el texto visible, así que no reemplaza al contenido.

## Datos estructurados

Repiten en formato de máquina lo que ya se ve en la página. Sirven para los resultados con foto, precio u horario. Las respuestas de IA de Google no los exigen.

| Página | Tipo |
|---|---|
| Inicio | `WebSite` con `name` y `url`: define el nombre que se muestra en los resultados |
| Empresa sin local | `Organization` |
| Local a la calle | El más preciso de `LocalBusiness`: `Restaurant`, `Dentist`, `HairSalon` |
| Producto | `Product` con precio y disponibilidad |
| Nota | `Article` con autor y fecha |
| Página interna | `BreadcrumbList` |

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "La Esquina",
  "url": "https://www.example.com/",
  "telephone": "+54 341 555 0100",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "San Martín 100",
    "addressLocality": "Rosario",
    "addressRegion": "Santa Fe",
    "addressCountry": "AR"
  },
  "openingHoursSpecification": [{
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    "opens": "19:00",
    "closes": "23:30"
  }]
}
</script>
```

- Solo datos reales y visibles en la página. Reemplazar todos los del ejemplo.
- **Reseñas del propio negocio:** mostrarlas está bien, pero no dan estrellas en Google, tampoco con un widget. No marcarlas con `aggregateRating`.
- A un local a la calle le conviene además tener su ficha en Google Business Profile. Eso lo hace el dueño: decírselo.

## Quién puede entrar

Buscar y entrenar son permisos distintos. Sin reglas, entran todos. Bloquear el entrenamiento es decisión del dueño del sitio: preguntar, no elegir por él.

| Empresa | Para aparecer en sus respuestas | Para entrenar | Cuando una persona lo pide |
|---|---|---|---|
| Google | `Googlebot` | `Google-Extended` | — |
| Microsoft | `Bingbot` | — | — |
| OpenAI | `OAI-SearchBot` | `GPTBot` | `ChatGPT-User` |
| Anthropic | `Claude-SearchBot` | `ClaudeBot` | `Claude-User` |
| Perplexity | `PerplexityBot` | — | `Perplexity-User` |

El guion quiere decir que las fuentes de abajo no nombran un robot para eso. Los de la última columna pueden ignorar `robots.txt`, salvo el de Anthropic, que dice respetarlo.

Aparecer en todos y no aportar al entrenamiento:

```
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
Disallow: /

User-agent: *
Allow: /

Sitemap: https://www.example.com/sitemap.xml
```

- `Google-Extended` no afecta la búsqueda ni sus respuestas de IA, pero sí saca al sitio de las fuentes que consulta la app de Gemini.
- Las respuestas de IA de Google se controlan aparte, en la configuración de Search Console. Conviene confirmar que el sitio esté incluido.
- `nosnippet` y `max-snippet` también limitan lo que la IA puede usar. En Bing, `noarchive` deja la página fuera de Copilot.
- **El firewall manda más que `robots.txt`.** Cloudflare y similares pueden frenar a estos robots aunque el archivo los permita.

## Después del clic

- La primera pantalla confirma lo que prometía el resultado, con las mismas palabras, y muestra la acción principal.
- Metas de velocidad, medidas en visitas reales (al menos 3 de cada 4): contenido principal en 2,5 s (LCP), respuesta al toque en 200 ms (INP) y saltos de hasta 0,1 (CLS). Cómo lograrlo: [Base técnica](fundamentos.md#base-técnica).
- Sin cartel que tape toda la página al entrar. Una franja chica sí. Los avisos que exige la ley van encima del contenido, no en otra dirección.
- El botón Atrás vuelve de donde se vino. Sumar pasos falsos al historial para retener a alguien es spam para Google.
- **Agentes que navegan por una persona** leen el HTML, el árbol de accesibilidad y capturas. Les sirve lo mismo que a un lector de pantalla: `button` y `a` reales, cada `label` unido a su campo y ninguna capa transparente encima de lo que se toca.

## Lo que no hace falta

| Se recomienda mucho | Qué pasa en realidad |
|---|---|
| `llms.txt` | Google no lo usa: ni suma ni resta. Puede servir para otras herramientas, como documentación técnica |
| `FAQPage` para ganar espacio en Google | Dejó de mostrarse el 7 de mayo de 2026. Las preguntas visibles siguen siendo útiles |
| `HowTo` | Google tampoco lo muestra |
| Partir el texto en pedacitos o escribir "para la IA" | Google dice que no hace falta |
| Pagar o sembrar menciones en foros y wikis | Google dice que ayuda menos de lo que parece, y bloquea el spam |
| Texto escondido con órdenes para la IA | Bing puede bajar o sacar la página |

## Comprobar

`auditar.mjs` lee el código, no el sitio publicado: no ve un `noindex` que agregue el servidor o el alojamiento. Por eso, con la página en línea:

```bash
curl -s https://www.example.com/ | grep -c "una frase importante"               # 0: el texto depende de JavaScript
curl -s -o /dev/null -w "%{http_code}\n" https://www.example.com/no-existe-123  # tiene que dar 404
curl -sI https://www.example.com/ | grep -i x-robots-tag                        # sin noindex
curl -s https://www.example.com/ | grep -i 'name="robots"'                      # sin noindex
curl -s https://www.example.com/robots.txt
```

Después, con el sitio publicado:

- [Prueba de resultados enriquecidos](https://search.google.com/test/rich-results) para los datos estructurados, y [validator.schema.org](https://validator.schema.org/) para `WebSite`, que la primera no revisa.
- [PageSpeed Insights](https://pagespeed.web.dev/) para la velocidad.
- Search Console y Bing Webmaster Tools: piden la cuenta del dueño. Dejarlos anotados en "Necesito de vos".

Al entregar, separar lo que se comprobó de lo que recién se sabrá cuando los buscadores vuelvan a pasar, que puede llevar días o semanas.

## Fuentes

- Google: [respuestas de IA](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [controles](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), [JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [carga diferida](https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading), [títulos](https://developers.google.com/search/docs/appearance/title-link), [datos estructurados vigentes](https://developers.google.com/search/docs/appearance/structured-data/search-gallery), [reseñas](https://developers.google.com/search/docs/appearance/structured-data/review-snippet), [spam](https://developers.google.com/search/docs/essentials/spam-policies), [cambios](https://developers.google.com/search/updates)
- Microsoft: [pautas de Bing y Copilot](https://www.bing.com/webmasters/help/webmasters-guidelines-30fba23a)
- Robots: [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518), [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- web.dev: [velocidad](https://web.dev/articles/vitals), [sitios para agentes](https://web.dev/articles/ai-agent-site-ux)
