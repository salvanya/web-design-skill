#!/usr/bin/env node
// Revisión estática del código: señales de diseño descuidado. Son candidatos, no sentencias.
//   node auditar.mjs [carpeta] [--json]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';

const raiz = resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || '.');
const SALTEAR = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor', 'public/build', '__pycache__']);
const EXT = new Set(['.css', '.scss', '.html', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro', '.mdx', '.php', '.njk', '.liquid']);
const CONFIG = /^(?:_headers|vercel\.json|netlify\.toml)$/; // pueden mandar noindex por cabecera
const archivos = [];
(function recorrer(p) {
  const s = statSync(p);
  if (s.isFile()) { if ((EXT.has(extname(p)) || CONFIG.test(basename(p))) && s.size < 600_000 && !/\.min\.|\.d\.ts$|\.(test|spec)\./.test(p)) archivos.push(p); return; }
  for (const e of readdirSync(p, { withFileTypes: true })) if (!e.name.startsWith('.') && !SALTEAR.has(e.name)) { try { recorrer(join(p, e.name)); } catch {} }
})(raiz);

// [id, gravedad, expresión, qué pasa, arreglo o receta]
const REGLAS = [
  ['foco-borrado', 'alta', /outline:\s*(?:none|0)\b|(?<![\w-])outline-none\b/g, 'Se quita el anillo de foco', 'dejar :focus-visible con 2px y offset'],
  ['zoom-bloqueado', 'alta', /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?!\d)/g, 'No deja hacer zoom', 'quitar la restricción del viewport'],
  ['clic-en-div', 'alta', /<(?:div|span|li)\b(?![^>]*\brole=)[^>]*\bon-?[cC]lick/g, 'Elemento no interactivo con clic', 'usar button o a'],
  ['link-vacio', 'alta', /href=(?:["']#["']|\{["']#["']\}|["']javascript:)/g, 'Link que no lleva a ningún lado', 'destino real, o button si es una acción'],
  ['transition-all', 'media', /transition:\s*all\b|(?<![\w-])transition-all\b/g, 'Anima todo, también lo que no querés', 'nombrar propiedades: transform, opacity'],
  ['anima-layout', 'media', /transition(?:-property)?:[^;{}]*\b(?:width|height|top|left|right|bottom|margin|padding)\b/g, 'Anima propiedades de layout', 'transform, grid-template o FLIP (receta ordenar)'],
  ['curva-lineal', 'media', /transition:[^;{}]*\blinear\b(?!\()|(?<![\w-])ease-linear\b/g, 'Curva lineal en una transición', '--ease-out (tokens.css)'],
  ['duracion-larga', 'media', /transition(?:-duration)?:[^;{}]*?(?<![\d.])(?:[6-9]\d\dms|[1-9]\d{3,}ms|0?\.[6-9]\d*s|[1-9](?:\.\d+)?s)|(?<![\w-])duration-(?:700|1000)\b/g, 'Transición de 600ms o más', '140 a 320ms para interfaz'],
  ['alto-vh', 'media', /(?<![\w-])(?:min-)?height:\s*100vh|(?<![\w-])(?:min-)?h-screen\b/g, 'Salta en el celular al esconderse la barra', '100svh / min-h-svh'],
  ['escala-cero', 'baja', /scale\(0\)|(?<![\w-])scale-0\b/g, 'Aparece desde la nada', 'partir de .95 con opacidad (receta menu)'],
  ['degradado-cliche', 'media', /from-(?:purple|violet|indigo|fuchsia)-\d+[^"'`]*\bto-(?:blue|pink|purple|cyan|indigo|violet|fuchsia)-\d+|linear-gradient\([^;]*#(?:667eea|764ba2|8b5cf6|6366f1|a855f7)/gi, 'Degradado violeta típico de IA', 'colores de la marca (references/color.md)'],
  ['sombra-dura', 'baja', /box-shadow:[^;{}]*rgba?\(0[, ]+0[, ]+0[,/ ]+(?:0?\.[3-9]|[3-9]\d%)|(?<![\w-])shadow-2xl\b/g, 'Sombra negra y pesada', 'receta sombra-capas'],
  ['borde-gris-fijo', 'baja', /border(?:-\w+)?:\s*[\d.]+px\s+solid\s+#(?:ccc|ddd|eee|e5e7eb|d1d5db)\b/gi, 'Borde gris opaco', 'receta borde-translucido'],
  ['fuente-fina', 'media', /font-weight:\s*[123]00\b|(?<![\w-])font-(?:thin|extralight|light)\b/g, 'Peso fino: ilegible en texto chico', '400 o más por debajo de 18px'],
  ['texto-relleno', 'alta', /lorem ipsum|your (?:company|text|tagline) here/gi, 'Texto de relleno', 'escribir el texto real'],
  ['cliche-texto', 'baja', /\b(?:unlock the power|supercharge your|seamless(?:ly)?|next[- ]level|revolutioni[sz]e|llev[aá] .{0,30}al siguiente nivel|potenci[aá] tu|soluciones integrales)\b/gi, 'Frase hecha', 'decir qué hace el producto, concreto'],
  ['emoji-icono', 'baja', /<(?:h[1-6]|span|div|i)\b[^>]*>\s*(?:🚀|✨|⚡|🔥|💡|🎯|🔒|📊|🌟|💎|🎨|🛡️?)/gu, 'Emoji en lugar de icono', 'un solo set de iconos SVG'],
  ['imagen-sin-alt', 'alta', /<img\b(?![^>]*\balt\s*=)(?![^>]*\{\.\.\.)[^>]*>/g, 'Imagen sin alt', 'describirla, o alt="" si es decorativa'],
];
// Relativa a donde se corre; si el proyecto está afuera, relativa a la carpeta revisada.
const ruta = f => { const r = relative(process.cwd(), f); return (r.startsWith('..') || /^[a-z]:/i.test(r) ? relative(raiz, f) || basename(f) : r).replaceAll('\\', '/'); };
const hallazgos = [], todo = []; const usos = { radios: new Map(), sombras: new Map(), tamaños: new Map(), hex: new Map(), grises: new Map() };
const contar = (m, k) => m.set(k, (m.get(k) || 0) + 1);
for (const f of archivos) {
  // Los comentarios se vacían sin mover las líneas.
  const src = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' ')), rel = ruta(f);
  todo.push([rel, src, (relative(raiz, f) || basename(f)).replaceAll('\\', '/')]);
  for (const [id, gravedad, re, problema, arreglo] of REGLAS) for (const m of src.matchAll(re)) {
    if (id === 'foco-borrado' && /focus-visible:(?:ring|outline)|focus:ring/.test(src.slice(Math.max(0, m.index - 300), m.index + 300))) continue;
    hallazgos.push({ id, gravedad, problema, arreglo, donde: `${rel}:${src.slice(0, m.index).split('\n').length}${id === 'cliche-texto' ? ` "${m[0]}"` : ''}` });
  }
  for (const m of src.matchAll(/border-radius:\s*([\d.]+(?:px|rem))/g)) contar(usos.radios, m[1]);
  for (const m of src.matchAll(/(?<![\w-])rounded(?:-(?:sm|md|lg|xl|2xl|3xl))?(?![\w-])/g)) contar(usos.radios, m[0]);
  for (const m of src.matchAll(/box-shadow:\s*([^;}]+)/g)) contar(usos.sombras, m[1].trim());
  for (const m of src.matchAll(/font-size:\s*([\d.]+(?:px|rem|em))/g)) contar(usos.tamaños, m[1]);
  for (const m of src.matchAll(/(?<![\w-])text-(?:xs|sm|base|lg|[2-9]?xl|\[\d+px\])(?![\w-])/g)) contar(usos.tamaños, m[0]);
  for (const m of src.matchAll(/(?<![&\w])#(?:[0-9a-f]{6}|[0-9a-f]{3})\b(?!-)/gi)) contar(usos.hex, m[0].toLowerCase());
  for (const m of src.matchAll(/-(slate|gray|zinc|neutral|stone)-\d{2,3}\b/g)) contar(usos.grises, m[1]);
}
// Abrir y cerrar con la misma duración, de más de 200ms: al cerrar, la demora se nota.
const vars = new Map(todo.flatMap(([, s]) => [...s.matchAll(/(--[\w-]+)\s*:\s*([\d.]+m?s)\b/g)].map(m => [m[1], m[2]])));
const ms = v => { const t = v.replace(/var\((--[\w-]+)[^()]*\)/g, (_, n) => vars.get(n) || '').match(/(?<![\w.-])(\d*\.?\d+)(m?s)\b/); return t ? t[1] * (t[2] === 's' ? 1000 : 1) : 0; };
const partir = t => t.split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean);
const duracion = d => Math.max(0, ...[...d.matchAll(/(?<![\w-])transition(?:-duration)?\s*:\s*([^;]+)/g)].flatMap(m => partir(m[1]).map(ms)));
const ABIERTO = /\.(?:is-)?(?:open(?:ed)?|abiert[oa])(?![\w-])|\[open\]|:popover-open|\[data-(?:state|open)=["']?(?:open|true)["']?\]|\[aria-hidden=["']?false["']?\]/g;
const AMBIGUO = /\.(?:is-)?(?:active|show|visible)(?![\w-])/g; // también son carruseles o apariciones por scroll: solo cuentan si el nombre dice que es una superficie
const SUPERFICIE = /menu|modal|dialog|drop|drawer|popover|panel|sheet|overlay|sidebar|toast|cajon|hoja/i;
const OCULTO = /(?<![\w-])opacity\s*:\s*0?\.?0+\s*(?:;|$)|visibility\s*:\s*hidden|translate[XY3d]*\s*[(:][^;]*100%/, VISTO = /(?<![\w-])opacity\s*:\s*(?:1|\.\d*[1-9]|0\.\d*[1-9])|visibility\s*:\s*visible|(?:transform|translate)\s*:\s*(?:none|0|translate[XY3d]*\(0)/;
function reglasCss(css) { // selectores ya resueltos, con anidado
  const pila = [{ sel: [''], d: '' }], fin = []; let t = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i], tope = pila.at(-1);
    if (c === '{') {
      const s = t.trim(), at = s.startsWith('@');
      const sel = at ? tope.sel : tope.sel.flatMap(p => partir(s).map(h => h.includes('&') ? h.replaceAll('&', p) : `${p} ${h}`.trim()));
      pila.push({ sel, d: '', i: i - t.trimStart().length, inicio: tope.inicio || /^@starting-style/.test(s) }); t = '';
    } else if (c === '}') { tope.d += t; t = ''; if (pila.length > 1) { pila.pop(); if (!tope.inicio) fin.push(tope); } }
    else { t += c; if (c === ';') { tope.d += t; t = ''; } }
  }
  return fin.filter(r => r.d.trim()).flatMap(r => r.sel.map(sel => ({ sel: sel.replace(/\s+/g, ' '), d: r.d, i: r.i })));
}
// Etiqueta JSX completa desde su "<", sin cortar en los ">" que estén dentro de llaves.
const etiqueta = (s, i) => { let n = 0, j = i; for (; j < s.length && j < i + 4000; j++) { if (s[j] === '{') n++; else if (s[j] === '}') n--; else if (s[j] === '>' && !n) break; } return s.slice(i, j); };
const llaves = (s, i) => { let n = 0, j = i; for (; j < s.length; j++) { if (s[j] === '{') n++; else if (s[j] === '}' && !--n) break; } return s.slice(i, j + 1); };
for (const [rel, src] of todo) {
  const lento = (i, que, t) => hallazgos.push({ id: 'cierre-lento', gravedad: 'media', problema: 'Abre y cierra a la misma velocidad', arreglo: 'cerrar en unos 140ms (--t-exit; receta menu)', donde: `${rel}:${src.slice(0, i).split('\n').length} "${que}" ${Math.round(t)}ms` });
  const bloques = /\.s?css$/.test(rel) ? [[0, src]] : [...src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => [m.index + m[0].indexOf('>') + 1, m[1]]);
  for (const [desde, css] of bloques) {
    const reglas = reglasCss(css.replace(/#\{[^}]*\}/g, m => 'x'.repeat(m.length))), vistos = new Set();
    for (const r of reglas) {
      const base = r.sel.replace(ABIERTO, '').replace(SUPERFICIE.test(r.sel) ? AMBIGUO : /$^/, '').trim();
      if (base === r.sel || !VISTO.test(r.d) || vistos.has(base)) continue;
      const cola = base.split(' ').at(-1), iguales = reglas.filter(x => x.sel === base || x.sel === cola);
      if (!iguales.some(x => OCULTO.test(x.d)) || reglas.some(x => x.sel === r.sel && /(?<![\w-])transition/.test(x.d))) continue;
      const con = iguales.filter(x => duracion(x.d) > 200)[0];
      if (con) { vistos.add(base); lento(desde + con.i, con.sel, duracion(con.d)); }
    }
  }
  // Tailwind: una sola duration-* para las dos ramas de un condicional.
  for (const m of src.matchAll(/\?\s*(["'`])([^"'`]*)\1\s*:\s*(["'`])([^"'`]*)\3/g)) {
    const ramas = [m[2], m[4]], cerca = src.slice(Math.max(0, src.lastIndexOf('className', m.index)), m.index + m[0].length + 200).split(/[>\n]\s*</)[0];
    const d = cerca.match(/(?<![\w:-])duration-\[?(\d+)/);
    if (d && +d[1] > 200 && !ramas.some(x => /duration-/.test(x)) && ramas.some(x => /(?<![\w-])(?:opacity-0|invisible|-?translate-[xy]-full)(?![\w-])/.test(x)) && ramas.some(x => /(?<![\w-])(?:opacity-100|visible|translate-[xy]-0)(?![\w-])/.test(x))) lento(m.index, d[0], +d[1]);
  }
  // Motion: exit sin transition propia hereda la de la entrada.
  for (const m of src.matchAll(/<(?:motion|m)\.\w+/g)) {
    const e = etiqueta(src, m.index), s = e.search(/\bexit=\{\{/), t = e.search(/\stransition=\{\{/);
    if (s < 0 || t < 0 || /transition/.test(llaves(e, e.indexOf('{', s)))) continue;
    const d = llaves(e, e.indexOf('{', t)).match(/\bduration:\s*(\d*\.?\d+)/);
    if (d && d[1] > 0.2) lento(m.index, m[0].slice(1), d[1] * 1000);
  }
}
// Pasar a negrita al elegir o al pasar el mouse: si están en fila, los vecinos se corren.
const ELEGIDO = /:hover|:focus-visible|\[aria-(?:selected|current|pressed)[^\]]*\]|\[data-(?:state|active|selected)[^\]]*\]|\.(?:is-)?(?:active|activ[oa]|selected|current)(?![\w-])/g, pesoDe = d => { const m = d.match(/(?<![\w-])font-weight\s*:\s*(\d+|bold|normal)/); return m && (m[1] === 'bold' ? 700 : m[1] === 'normal' ? 400 : +m[1]); };
for (const [rel, src] of todo) {
  const corre = (i, que) => hallazgos.push({ id: 'negrita-corre', gravedad: 'baja', problema: 'Pasa a negrita y, si está en fila, corre a los vecinos', arreglo: 'reservar el ancho (receta tipografia-fina) o cambiar solo el color', donde: `${rel}:${src.slice(0, i).split('\n').length} "${que}"` });
  const bloques = /\.s?css$/.test(rel) ? [[0, src]] : [...src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => [m.index + m[0].indexOf('>') + 1, m[1]]);
  for (const [desde, css] of bloques) { const reglas = reglasCss(css.replace(/#\{[^}]*\}/g, m => 'x'.repeat(m.length)));
    for (const r of reglas) { const base = r.sel.replace(ELEGIDO, ''), peso = pesoDe(r.d); if (base === r.sel || !peso || peso < 600) continue;
      const normal = Math.max(0, ...reglas.filter(x => x.sel === base).map(x => pesoDe(x.d) || 0)); if (normal >= peso || reglas.some(x => x.sel.startsWith(base) && /::?(?:after|before)$/.test(x.sel) && /content\s*:\s*attr\(/.test(x.d))) continue; corre(desde + r.i, r.sel); } }
  for (const m of src.matchAll(/(?<![\w-])(?:hover|aria-(?:selected|current)|data-(?:active|selected)|(?:data|aria)-\[[^\]]+\]):font-(?:semibold|bold)\b/g)) corre(m.index, m[0]);
}
// noindex que puede haber quedado del sitio de prueba. No cuenta en páginas que no van en buscadores ni si depende del entorno.
const NOINDEX = /<meta\b(?=[^>]*\bname\s*=\s*["'{]*(?:robots|googlebot|bingbot)\b)(?=[^>]*\bcontent\s*=\s*["'{`]*[^"'>]*\b(?:noindex|(?<!:\s*)none)\b)[^>]*>|\brobots["']?\s*:\s*(?:["'`][^"'`\n]*\b(?:noindex|(?<!:\s*)none)\b|\{[^}]*\bindex\s*:\s*false)|\bname\s*:\s*["']robots["']\s*,\s*content\s*:\s*["'`][^"'`\n]*\b(?:noindex|(?<!:\s*)none)\b|x-robots-tag["'`\s,:=]*(?:value["']?\s*[:=]\s*)?["'`]?[^"'`\n]*\b(?:noindex|(?<!:\s*)none)\b/gi;
const PRIVADA = /(?:^|[/._[(-])(?:40\d|50\d|_?error|not-found|admin|panel|dashboard|login|ingresar|registro|signup|sign-?in|cuenta|account|checkout|carrito|cart|gracias|thanks?|thank-you|preview|draft|borrador)(?=[/._\])-]|$)/i;
const ENTORNO = /process\.env|import\.meta\.env|\bis_?(?:prod|dev|preview|staging)|NODE_ENV|VERCEL_ENV/i;
for (const [rel, src, desdeRaiz] of todo) if (!PRIVADA.test(desdeRaiz)) for (const m of src.matchAll(NOINDEX)) {
  const linea = src.slice(src.lastIndexOf('\n', m.index) + 1, m.index);
  if (/(?<!:)\/\//.test(linea) || ENTORNO.test(src.slice(Math.max(0, m.index - 150), m.index + m[0].length))) continue;
  hallazgos.push({ id: 'noindex-olvidado', gravedad: 'alta', problema: 'Pide no aparecer en los buscadores', arreglo: 'quitarlo si la página es pública (references/buscadores.md)', donde: `${rel}:${src.slice(0, m.index).split('\n').length}` });
}
// Dirección canónica: página por página en HTML suelto; con plantillas o componentes, alcanza con que el proyecto la ponga en algún lado.
const CABEZA = /<html\b|<head\b|export const metadata|<Head\b|<svelte:head|useHead\(/;
const publicas = todo.filter(([, s, r]) => CABEZA.test(s) && !PRIVADA.test(r) && !s.match(NOINDEX));
const suelta = ([rel, s]) => /\.html$/.test(rel) && !/\{\{|\{%|<%|<div id=["'](?:root|app)["']>\s*<\/div>/.test(s);
const PONE_CANONICA = /\brel["']?\s*[=:,]\s*\{?["'`]?canonical|\balternates["']?\s*:\s*\{[^}]*\bcanonical|<\w[^<>]*\bcanonical(?:url)?\s*=|rel_canonical|wp_head\(/i;
const canonica = donde => hallazgos.push({ id: 'sin-canonica', gravedad: 'media', problema: 'Falta la dirección canónica', arreglo: '<link rel="canonical"> con la dirección completa en cada página pública (references/buscadores.md)', donde });
for (const t of publicas) if (suelta(t) && !/\brel\s*=\s*["']?canonical/i.test(t[1])) canonica(t[0]);
if (publicas.some(t => !suelta(t)) && !todo.some(t => !suelta(t) && PONE_CANONICA.test(t[1]))) canonica('todo el proyecto');
const junto = todo.map(t => t[1]).join('\n'), falta = (cond, id, gravedad, problema, arreglo) => cond && hallazgos.push({ id, gravedad, problema, arreglo, donde: 'todo el proyecto' });
const hayHtml = CABEZA.test(junto);
if (archivos.length) {
  falta(/@keyframes|transition:|animate-|motion\/react|framer-motion|gsap/.test(junto) && !/prefers-reduced-motion|motion-reduce:|motion-safe:|reducedMotion|useReducedMotion/.test(junto), 'sin-movimiento-reducido', 'alta', 'Hay animaciones y nadie respeta prefers-reduced-motion', 'references/movimiento.md');
  falta(!/focus-visible/.test(junto), 'sin-focus-visible', 'media', 'No hay estilos :focus-visible propios', 'definir uno global');
  falta(hayHtml && !/og:image|openGraph|ogImage|opengraph-image/.test(junto), 'sin-imagen-social', 'media', 'Falta la imagen para compartir', 'og:image de 1200x630');
  falta(hayHtml && !/name=["']description|description:/.test(junto), 'sin-descripcion', 'media', 'Falta meta description', 'una frase por página');
  falta(/<html\b(?![^>]*\blang)/.test(junto), 'sin-idioma', 'alta', '<html> sin lang', 'lang="es"');
  falta(/<(?:table|td)\b/i.test(junto) && !/tabular-nums/.test(junto), 'numeros-proporcionales', 'baja', 'Tablas sin dígitos tabulares', 'receta tipografia-fina');
  falta(/<h1\b/i.test(junto) && !/text-wrap:\s*balance|text-balance/.test(junto), 'titulos-sin-balance', 'baja', 'Los títulos pueden dejar una palabra sola', 'text-wrap: balance');
  falta(usos.radios.size > 5, 'muchos-radios', 'media', `${usos.radios.size} radios distintos: ${[...usos.radios.keys()].slice(0, 8).join(', ')}`, 'quedarse con 3');
  falta(usos.sombras.size > 5, 'muchas-sombras', 'media', `${usos.sombras.size} sombras distintas`, 'quedarse con 3 (tokens.css)');
  falta(usos.tamaños.size > 9, 'muchos-tamaños', 'media', `${usos.tamaños.size} tamaños de texto`, 'escala de 6 a 8 (references/fundamentos.md)');
  falta(usos.hex.size > 24, 'colores-sueltos', 'media', `${usos.hex.size} colores hex distintos`, 'pasarlos a variables');
  falta(usos.grises.size > 1, 'grises-mezclados', 'media', `Familias de gris mezcladas: ${[...usos.grises].map(([k, n]) => `${k} (${n})`).join(', ')}`, 'elegir una sola');
}
const orden = ['alta', 'media', 'baja'], grupos = {};
for (const h of hallazgos) (grupos[h.id] ??= { ...h, donde: [] }).donde.push(h.donde);
const lista = Object.values(grupos).sort((a, b) => orden.indexOf(a.gravedad) - orden.indexOf(b.gravedad) || b.donde.length - a.donde.length);
if (process.argv.includes('--json')) console.log(JSON.stringify({ archivos: archivos.length, hallazgos: lista }, null, 1));
else {
  console.log(`${archivos.length} archivos revisados en ${raiz}`);
  if (!lista.length) console.log(archivos.length ? 'Sin señales en el código. Falta mirar la página (ver.mjs).' : 'No encontré archivos de interfaz.');
  for (const g of lista) { const u = [...new Set(g.donde)]; console.log(`[${g.gravedad}] ${g.id} x${g.donde.length}: ${g.problema}. Arreglo: ${g.arreglo}\n    ${u.slice(0, 6).join('  ')}${u.length > 6 ? `  y ${u.length - 6} más` : ''}`); }
}
