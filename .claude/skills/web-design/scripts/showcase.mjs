#!/usr/bin/env node
// Arma una sola página autónoma con todas las recetas funcionando.
//   node showcase.mjs [salida.html]     (por defecto, showcase.html en la carpeta actual)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url)), leer = f => readFileSync(assets + f, 'utf8').replaceAll('\r\n', '\n');
const GRUPOS = [['botones', 'Botones'], ['iconos-estados', 'Iconos y estados'], ['numeros', 'Números'], ['texto', 'Texto'], ['navegacion', 'Navegación'], ['superficies', 'Menús y modales'], ['tarjetas', 'Tarjetas e imágenes'], ['listas', 'Listas'], ['carga', 'Carga'], ['gestos', 'Gestos'], ['pulido', 'Pulido visual'], ['galerias', 'Galerías'], ['efectos-3d', '3D'], ['efectos-canvas', 'Canvas'], ['efectos-scroll', 'Scroll']];
// Cómo se dispara cada una. Lo que no figura se activa con un toque.
const GESTO = {
  'Pasá el mouse': 'learn-more boton-expandible magnetico borde-degradado especular relleno letras galeria-acordeon agua tooltip dock foco-escena tilt spotlight mazo avatares recorrer-serie lista-viva holo relieve metal puntaje texto-degradado texto-destello',
  'Se mueve sola': 'rim-glow cometa shimmer matriz muro-deriva', 'Mantené apretado': 'tecla mantener-confirmar', 'Arrastrá': 'escena-3d deslizar-confirmar slider-magnetico elastico segmentado rueda dial hoja reordenar fila-deslizable galeria-curva carrusel-profundidad carrusel',
  'Usá las flechas': 'navegacion-jugable', 'Escribí': 'codigo', 'Compará': 'boton-medidas radio-concentrico borde-translucido sombra-capas centrado-optico grano degradado-suave tipografia-fina tecla-atajo', 'Bajá por la página': 'parallax video-expandible tipografia-cinetica despiece storytelling',
};
const gesto = id => Object.keys(GESTO).find(g => GESTO[g].split(' ').includes(id)) || 'Tocá';
const ANCHO = { doble: 'submenu menu-compacto boton-medidas radio-concentrico borde-translucido sombra-capas centrado-optico grano degradado-suave tipografia-fina grupo-opacidad tecla-atajo elemento-compartido spotlight fondo-vivo holo marca-estado elastico cometa dos-caras relieve metal dial', entero: 'escena-3d galeria-acordeon muro-deriva galeria-curva carrusel-profundidad carpeta particulas agua navegacion-jugable carrusel', libre: 'parallax video-expandible tipografia-cinetica despiece storytelling' };
const ancho = id => Object.keys(ANCHO).find(a => ANCHO[a].split(' ').includes(id)) || '';
const REPETIR = { 'success-check': '.repetir-ok', palabras: '.repetir-p', mascara: '.repetir-m' }; // se ven una vez: se repiten al entrar en pantalla

const archivos = readdirSync(assets + 'recetas').filter(f => f.endsWith('.html') && f !== 'index.html').map(f => f.slice(0, -5));
for (const f of archivos) if (!GRUPOS.some(([g]) => g === f)) GRUPOS.push([f, f]);
let total = 0, extra = '';
const grupos = GRUPOS.filter(([f]) => archivos.includes(f)).map(([f, titulo]) => {
  const html = leer(`recetas/${f}.html`), RE = /<section data-receta="([^"]+)"([^>]*)>([\s\S]*?)<\/section><!--fin-->/g;
  extra += [...html.replace(RE, '').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n'); // estilos compartidos de la página
  const tarjetas = [...html.matchAll(RE)].map(([, id, attrs, cuerpo]) => {
    const attr = n => (attrs.match(new RegExp(`data-${n}="([^"]*)"`)) || [])[1] || '';
    const [, h2] = cuerpo.match(/<h2>([\s\S]*?)\s*<code>/), [, p] = cuerpo.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/);
    // Cada script busca solo dentro de su tarjeta: así dos recetas pueden usar la misma clase.
    const vivo = cuerpo.replace(/<h2>[\s\S]*?<\/h2>\s*<p>[\s\S]*?<\/p>/, '').replace(/(<script type="module">)([\s\S]*?)(<\/script>)/g, (_, a, js, z) => `${a}const __r = document.getElementById('${id}');\n${js.replace(/document\.querySelector/g, '__r.querySelector')}${z}`);
    total++;
    return `<article id="${id}" class="mu-ficha ${ancho(id) && 'mu-' + ancho(id)}" data-busca="${[h2, id, attr('nombre'), attr('usar')].join(' ').replace(/<[^>]+>/g, '')}"${REPETIR[id] ? ` data-repetir="${REPETIR[id]}"` : ''}>
<div class="mu-escena">${vivo.trim()}</div>
<div class="mu-pie"><h3>${h2}</h3><span class="mu-gesto">${gesto(id)}</span><button class="mu-copiar" aria-label="Copiar el nombre ${id}">${id}</button><p>${attr('usar').replace(/^./, c => c.toUpperCase())}.</p>
<details><summary>Detalles</summary><p>${p}</p>${attr('evitar') ? `<p><strong>Evitar:</strong> ${attr('evitar')}.</p>` : ''}</details></div>
</article>`;
  });
  return { f, titulo, n: tarjetas.length, html: `<section class="mu-grupo" id="g-${f}" aria-labelledby="t-${f}"><h2 id="t-${f}">${titulo}</h2><div class="mu-grilla">\n${tarjetas.join('\n')}\n</div></section>` };
});

const pagina = `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Muestrario de la skill web-design</title>
<meta name="description" content="${total} animaciones y efectos para interfaces, funcionando en una sola página.">
<!-- Generado con scripts/showcase.mjs. No editar a mano: cambiar las recetas y volver a generarlo. -->
<script>
${leer('recetas/_tema.js')}</script>
<style>
${leer('tokens.css')}
${leer('recetas/_demo.css').replace(/@import[^;]+;/, '')}
${extra}
/* Página del muestrario */
:root { --pagina:light-dark(#fbfcfc, #0f1413); --papel:light-dark(#edf1ef, #181f1d); --hoja:light-dark(#fff, #242d2b); }
html { scroll-behavior:smooth; scroll-padding-top:24px; } @media (prefers-reduced-motion: reduce) { html { scroll-behavior:auto; } }
body { background:var(--pagina); }
.mu-marco { display:grid; grid-template-columns:216px minmax(0,1fr); gap:48px; max-width:1480px; margin:auto; padding:0 40px; }
.mu-lado { position:sticky; top:0; height:100svh; overflow:auto; margin:0 -6px 0 -12px; padding:40px 6px 24px 12px; font-size:.94rem; }
.mu-lado a { display:flex; justify-content:space-between; padding:7px 12px; margin-left:-12px; border-radius:8px; color:var(--suave); text-decoration:none; white-space:nowrap; }
.mu-lado a span { font-variant-numeric:tabular-nums; } .mu-lado a[aria-current] { color:var(--tinta); font-weight:600; background:var(--papel); } @media (hover: hover) { .mu-lado a:hover { color:var(--tinta); } }
.mu-arriba { display:flex; gap:8px; align-items:center; margin-bottom:20px; } .mu-arriba .ver-tema { position:static; }
.mu-buscar { flex:1; min-width:0; width:100%; padding:10px 14px; border:1.5px solid #7c8784; border-radius:10px; background:var(--hoja); color:inherit; font:inherit; font-size:16px; }
.mu-cuerpo { max-width:none; margin:0; padding:40px 0 120px; min-width:0; }
.mu-cuerpo > header { margin-bottom:56px; } .mu-cuerpo > header h1 { margin:0 0 14px; font-size:clamp(2.2rem,5vw,4rem); font-weight:700; line-height:1.02; letter-spacing:-.035em; max-width:16ch; } .mu-cuerpo > header p { margin:0; max-width:56ch; font-size:1.12rem; color:var(--suave); text-wrap:pretty; }
.mu-grupo { margin-bottom:48px; } .mu-grupo > h2 { margin:0 0 20px; font-size:1.6rem; line-height:1.15; letter-spacing:-.02em; }
.mu-grilla { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr)); gap:0 24px; }
.mu-ficha { display:grid; grid-row:span 2; grid-template:subgrid/minmax(0,1fr); min-width:0; /* escena y pie se alinean con los de su fila */ scroll-margin-top:24px; } .mu-ficha.mu-entero, .mu-ficha.mu-libre { grid-column:1/-1; } @media (min-width:1020px) { .mu-ficha.mu-doble { grid-column:span 2; } #g-pulido .mu-grilla { grid-template-columns:repeat(2,minmax(0,1fr)); } #g-pulido .mu-ficha { grid-column:auto; } }
.mu-escena { position:relative; display:grid; grid-template-columns:minmax(0,1fr); align-content:center; min-height:220px; padding:24px; border-radius:16px; background:var(--papel); } .mu-escena:is(:hover,:focus-within) { z-index:2; } /* lo que se abre pasa por encima de la ficha vecina */
.mu-ficha:not(.mu-doble,.mu-entero,.mu-libre) .demo { justify-content:center; } .mu-ficha .like-aviso { text-align:center; } .mu-libre .mu-escena { display:block; padding:0; background:none; --papel:var(--pagina); } .mu-libre { margin-bottom:56px; } .mu-libre .mu-pie { order:-1; padding:0 0 24px; }
.mu-pie { display:grid; grid-template-columns:1fr auto; gap:0 12px; align-items:baseline; align-content:start; padding:14px 0 40px; } .mu-pie h3 { margin:0; font-size:1rem; line-height:1.35; }
.mu-copiar { grid-column:1/-1; justify-self:start; min-height:26px; margin:0 0 2px -7px; padding:2px 7px; white-space:nowrap; border:0; border-radius:6px; background:none; color:var(--acento); font:500 .82rem/1.4 Consolas,ui-monospace,monospace; cursor:copy; text-align:left; } @media (hover: hover) { .mu-copiar:hover { background:var(--papel); } }
.mu-gesto { font-size:.86rem; color:var(--suave); white-space:nowrap; } .mu-pie > p, .mu-pie > details { grid-column:1/-1; font-size:.92rem; color:var(--suave); line-height:1.5; } .mu-pie p { margin:0; max-width:62ch; text-wrap:pretty; }
.mu-pie summary { width:max-content; padding:3px 0; cursor:pointer; color:var(--tinta); } .mu-pie details p { padding-bottom:6px; }
.mu-nada { padding:48px 0; color:var(--suave); } [hidden] { display:none !important; }
@media (max-width:860px) {
  .mu-marco { display:block; padding:0 16px; } .mu-cuerpo { padding-top:20px; } .mu-cuerpo > header { margin-bottom:36px; } html { scroll-padding-top:64px; } .mu-ficha { scroll-margin-top:64px; }
  .mu-lado { z-index:20; height:auto; margin:0 -16px; padding:8px 16px; display:flex; gap:4px; background:var(--pagina); border-bottom:1px solid var(--linea); scrollbar-width:none; } .mu-lado a { margin:0; padding:10px 12px; gap:6px; } .mu-arriba { margin:0 6px 0 0; } .mu-buscar { flex:0 0 150px; width:150px; } .mu-lado nav { display:flex; }
  .mu-escena { padding:24px 8px; } .relato .escenario { top:62px; }
}
</style>
<body>
<div class="mu-marco">
<aside class="mu-lado"><div class="mu-arriba tema-lugar"><input class="mu-buscar" type="search" placeholder="Buscar" aria-label="Buscar una animación"></div><nav aria-label="Categorías">${grupos.map(g => `<a href="#g-${g.f}">${g.titulo} <span>${g.n}</span></a>`).join('')}</nav></aside>
<main class="mu-cuerpo">
<header><h1>${total} animaciones y efectos, funcionando</h1><p>Tocá, arrastrá o pasá el mouse: cada ficha dice cómo se activa. El nombre en verde es el que le pedís al agente; un clic lo copia. Todas tienen versión clara y oscura: se cambia con el botón al lado del buscador.</p></header>
${grupos.map(g => g.html).join('\n')}
<p class="mu-nada" role="status" hidden></p>
</main></div>
<script type="module">
const fichas = [...document.querySelectorAll('.mu-ficha')], grupos = [...document.querySelectorAll('.mu-grupo')], links = [...document.querySelectorAll('.mu-lado a')], nada = document.querySelector('.mu-nada'), campo = document.querySelector('.mu-buscar');
const normal = s => s.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase();
const filtrar = () => { const t = normal(campo.value.trim()); let n = 0;
  for (const f of fichas) { f.hidden = !normal(f.dataset.busca).includes(t); n += !f.hidden; }
  grupos.forEach((g, i) => { const v = g.querySelectorAll('.mu-ficha:not([hidden])').length; g.hidden = links[i].hidden = !v; links[i].lastElementChild.textContent = v; });
  nada.hidden = n > 0; nada.textContent = n ? '' : \`No hay ninguna animación para "\${campo.value.trim()}".\`; dispatchEvent(new Event('scroll')); };
campo.addEventListener('input', () => { filtrar(); if (scrollY > 400) scrollTo({ top: 0, behavior: 'instant' }); });
document.addEventListener('click', async e => {
  if (e.target.closest('.mu-escena a[href^="#"]')) e.preventDefault(); // los links de las demos no saltan de lugar
  const b = e.target.closest('.mu-copiar'); if (!b || b.dataset.t) return; b.dataset.t = 1; const id = b.textContent;
  try { await navigator.clipboard.writeText(id); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => { b.textContent = id; delete b.dataset.t; }, 1200); });
const donde = new IntersectionObserver(es => es.forEach(e => { const a = links[grupos.indexOf(e.target)]; if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }), { rootMargin: '-20% 0px -75% 0px' }); grupos.forEach(g => donde.observe(g));
const alEntrar = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; alEntrar.unobserve(e.target); e.target.querySelector(e.target.dataset.repetir).click(); }), { threshold: .6 }); fichas.forEach(f => f.dataset.repetir && alEntrar.observe(f));
</script>
`;
const salida = resolve(process.argv[2] || 'showcase.html'); writeFileSync(salida, pagina);
console.log(`${total} recetas en ${salida} (${Math.round(pagina.length / 1024)} KB)`);
