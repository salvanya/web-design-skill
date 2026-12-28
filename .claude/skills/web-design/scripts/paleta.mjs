#!/usr/bin/env node
// Paleta por ángulo áureo a partir de un color, con contraste ya verificado.
//   node paleta.mjs "#0f8a7e"
const hex = (process.argv[2] || '').replace('#', '');
if (!/^[0-9a-f]{6}$/i.test(hex)) { console.error('Uso: node paleta.mjs "#rrggbb"'); process.exit(1); }
const aHsb = h => { const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b);
  const H = !d ? 0 : M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(H * 60 + 360) % 360, M ? d / M : 0, M]; };
const aRgb = ([h, s, v]) => [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); });
const aHex = c => '#' + aRgb(c).map(v => v.toString(16).padStart(2, '0')).join('');
const lum = c => { const [r, g, b] = aRgb(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const [h, s, b] = aHsb(hex), blanco = [0, 0, 1], resta = (h - 137.5 + 360) % 360;
// El violeta es la firma de la web generada: si el acento cae ahí, se gira para el otro lado.
const violeta = resta > 235 && resta < 300 && s >= .15, hAc = violeta ? (h + 137.5) % 360 : resta;
const paleta = { principal: [h, s, b], acento: [hAc, s, .95], claro: [h, s * .382, .81], oscuro: [h, s, b * .382] };
// Neutros con el mismo matiz: es lo que hace que los grises "peguen" con la marca.
const neutros = { fondo: [h, .015, .985], superficie: [h, .005, 1], linea: [h, .05, .88], 'texto-suave': [h, .16, .40], texto: [h, .30, .14] };
// Baja brillo hasta que se lea sobre el fondo; si no alcanza, el color no sirve para texto.
const paraTexto = c => { let [H, S, B] = c; while (cr([H, S, B], neutros.fondo) < 4.5 && B > 0) B -= .01; return [H, S, B]; };
console.log(':root {');
for (const [k, c] of Object.entries({ ...paleta, 'principal-texto': paraTexto(paleta.principal), 'acento-texto': paraTexto(paleta.acento), ...neutros })) {
  const w = cr(c, blanco), o = cr(c, neutros.texto);
  console.log(`  --${k}: ${aHex(c)};`.padEnd(32) + `/* con blanco ${w.toFixed(1)}, con texto oscuro ${o.toFixed(1)}: ${w >= 4.5 ? 'texto blanco encima' : o >= 4.5 ? 'texto oscuro encima' : 'no poner texto normal encima'} */`);
}
console.log('}');
if (violeta) console.log('\nEl acento caía en violeta, así que se sumaron 137,5° en lugar de restarlos.');
if (s < .15) console.log('\nOjo: el color de entrada casi no tiene saturación, así que el acento va a salir apagado. Elegí un acento a mano.');
