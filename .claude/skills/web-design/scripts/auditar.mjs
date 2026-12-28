#!/usr/bin/env node
// Revisión estática del código: señales de diseño descuidado. Son candidatos, no sentencias.
//   node auditar.mjs [carpeta] [--json]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';

const raiz = resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || '.');
const SALTEAR = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor', 'public/build', '__pycache__']);
const EXT = new Set(['.css', '.scss', '.html', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro', '.mdx', '.php', '.njk', '.liquid']);
const archivos = [];
(function recorrer(p) {
  const s = statSync(p);
  if (s.isFile()) { if (EXT.has(extname(p)) && s.size < 600_000 && !/\.min\.|\.d\.ts$|\.(test|spec)\./.test(p)) archivos.push(p); return; }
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
  todo.push([rel, src]);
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
const junto = todo.map(t => t[1]).join('\n'), falta = (cond, id, gravedad, problema, arreglo) => cond && hallazgos.push({ id, gravedad, problema, arreglo, donde: 'todo el proyecto' });
const hayHtml = /<html\b|<head\b|export const metadata|<Head\b|<svelte:head|useHead\(/.test(junto);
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
