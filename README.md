# web-design

Una skill de [Claude Code](https://claude.com/claude-code) para que las webs que hace dejen de verse genéricas. Le da al agente criterios de diseño, 118 recetas de animación y pulido visual, y scripts para revisar el resultado en un navegador.

Está escrita en español.

## Instalación

Cloná el repo y copiá la carpeta de la skill a tu carpeta personal, para tenerla en todos tus proyectos:

```bash
git clone https://github.com/salvanya/web-design-skill.git
mkdir -p ~/.claude/skills
cp -r web-design-skill/.claude/skills/web-design ~/.claude/skills/
```

En PowerShell:

```powershell
git clone https://github.com/salvanya/web-design-skill.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse web-design-skill\.claude\skills\web-design "$HOME\.claude\skills\"
```

Para usarla en un solo proyecto, copiala en el `.claude/skills/` de ese proyecto.

**Requisitos:** Node 22 o superior para los scripts, y Chrome, Chromium o Edge para las capturas. No hay que instalar paquetes. Si el navegador no está en la ruta habitual, indicala en la variable `CHROME_PATH`.

## Uso

En Claude Code:

```text
/web-design auditar http://localhost:3000
/web-design animá las pestañas del panel
/web-design recetas
```

- **Si la web ya existe**, primero la audita y te propone una lista numerada de cambios. No edita nada hasta que elegís.
- **Si pedís un cambio puntual**, lo hace directo.
- **Si es una web nueva**, la construye con los criterios de la skill.

## Galería de recetas

Abrí `assets/recetas/index.html`, dentro de la carpeta de la skill, para probar los efectos en vivo. El nombre en verde de cada receta es el que le pedís al agente.

Todas tienen tema claro y oscuro: la galería sigue el de tu sistema y se cambia con el botón redondo de arriba.

Para verlas todas juntas, abrí [`showcase.html`](showcase.html): es un solo archivo, con buscador. Si cambiás una receta, se rehace desde la raíz del repo con `node .claude/skills/web-design/scripts/showcase.mjs`.

Hay botones, navegación, tarjetas, listas, estados de carga, texto, gestos y efectos grandes como parallax, 3D, partículas y scroll storytelling. Están hechas con HTML, CSS y JavaScript, sin dependencias, y cada una indica cuándo usarla y, si corresponde, cuándo evitarla.

## Qué incluye

Todo está en `.claude/skills/web-design/`:

| Ruta | Contenido |
|---|---|
| `SKILL.md` | Las instrucciones que sigue el agente |
| `references/` | Guías de layout y tipografía, color, movimiento, efectos, buscadores, React y herramientas |
| `assets/recetas/` | Las 118 recetas y la galería |
| `assets/react/` | Componentes para React, Tailwind y Motion: modal, pestañas, listas reordenables y otros |
| `assets/tokens.css` | Duraciones, curvas y otros valores base |
| `scripts/` | Las herramientas de abajo |

Los scripts también se pueden usar sueltos, desde la carpeta de la skill:

```bash
node scripts/receta.mjs                    # lista las recetas
node scripts/receta.mjs modal              # imprime el código de una
node scripts/auditar.mjs ../mi-web/src     # busca señales de diseño descuidado en el código
node scripts/ver.mjs http://localhost:3000 # saca capturas y mide contraste y desbordes
node scripts/paleta.mjs "#0f766e"          # arma una paleta e indica qué texto se lee sobre cada color
```

## Compatibilidad

Las recetas se probaron en Chrome de escritorio, y los componentes con React 19, Motion 15 y Tailwind 4. Falta probarlas en Safari, Firefox y teléfonos reales.

## Licencia

[MIT](LICENSE)
