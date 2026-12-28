#!/usr/bin/env node
// Catálogo y extractor de recetas. Evita leer archivos enteros.
//   node receta.mjs                 lista todo
//   node receta.mjs buscar menú     filtra por texto
//   node receta.mjs press modal     imprime el código de esas recetas
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const dir = fileURLToPath(new URL('../assets/recetas/', import.meta.url));
const recetas = [];
for (const archivo of readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'index.html').sort()) {
  const html = readFileSync(join(dir, archivo), 'utf8');
  for (const m of html.matchAll(/<section data-receta="([^"]+)"([^>]*)>([\s\S]*?)<\/section><!--fin-->/g)) {
    const attr = n => (m[2].match(new RegExp(`data-${n}="([^"]*)"`)) || [])[1] || '';
    recetas.push({ id: m[1], archivo, nombre: attr('nombre'), usar: attr('usar'), evitar: attr('evitar'), cuerpo: m[3].trim() });
  }
}
const normal = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const listar = lista => {
  let grupo = '';
  for (const r of lista) {
    if (r.archivo !== grupo) console.log(`\n# ${(grupo = r.archivo)}`);
    console.log(`${r.id.padEnd(20)} ${r.nombre} | usar: ${r.usar}${r.evitar ? ` | evitar: ${r.evitar}` : ''}`);
  }
};
const args = process.argv.slice(2);
if (!args.length) listar(recetas);
else if (args[0] === 'buscar') {
  const t = normal(args.slice(1).join(' '));
  const hits = recetas.filter(r => normal([r.id, r.nombre, r.usar].join(' ')).includes(t));
  hits.length ? listar(hits) : console.log('Sin coincidencias. Corré el script sin argumentos para ver todo.');
} else for (const id of args) {
  const r = recetas.find(x => x.id === id);
  if (!r) { console.error(`No existe "${id}".`); process.exitCode = 1; continue; }
  console.log(`\n===== ${r.id}: ${r.nombre} (${r.archivo})\nUsar: ${r.usar}\nEvitar: ${r.evitar || 'sin contraindicación especial'}\n\n${r.cuerpo}`);
}
