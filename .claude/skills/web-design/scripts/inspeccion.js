// Inspección en vivo. Es una expresión: pegarla en la consola, en el evaluador
// del navegador del agente, o dejar que la corra ver.mjs. Devuelve un objeto con candidatos.
(() => {
  const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const nombre = el => {
    const c = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.') : '';
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (c ? '.' + c : '') + (t ? ` "${t}"` : '');
  };
  // Canvas normaliza cualquier formato de color (oklch, color-mix) a RGBA.
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const memo = {};
  const rgba = c => memo[c] ??= (() => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; })();
  const sobre = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const lienzo = (() => { const e = document.createElement('i'); e.style.color = 'Canvas'; document.documentElement.append(e); const c = rgba(getComputedStyle(e).color); e.remove(); return c; })(); // blanco, o casi negro si la página usa color-scheme oscuro
  const fondo = el => {
    const capas = [];
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none') return null; // sobre imagen o degradado se mira a ojo
      const c = rgba(s.backgroundColor); if (c[3] > 0) capas.push(c); if (c[3] === 1) break;
    }
    return capas.reverse().reduce((b, c) => sobre(c, b), lienzo);
  };
  const todos = [...document.querySelectorAll('body *')].filter(visible);
  const out = { ancho: document.documentElement.clientWidth, scrollHorizontal: null, contrasteBajo: [], contrasteAMano: [], botonesPartidos: [], botonesDesparejos: [], blancosChicos: [], radiosNoConcentricos: [], textoFinoChico: [], lineasLargas: [], sinNombre: [], imagenesSinMedidas: [], h1: document.querySelectorAll('h1').length };

  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth + 1) out.scrollHorizontal = {
    sobra: doc.scrollWidth - doc.clientWidth,
    culpables: todos.filter(e => e.getBoundingClientRect().right > doc.clientWidth + 1 && ![...e.children].some(h => h.getBoundingClientRect().right > doc.clientWidth + 1)).slice(0, 5).map(nombre)
  };
  for (const el of todos) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect(), px = parseFloat(s.fontSize), peso = +s.fontWeight;
    const texto = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
    if (texto.length) {
      const b = fondo(el);
      if (!b) out.contrasteAMano.push(nombre(el));
      else if (!el.closest(':disabled,[aria-disabled=true],[aria-hidden=true],[inert]')) {
        const t = [...rgba(s.color)]; for (let e = el; e; e = e.parentElement) t[3] *= +getComputedStyle(e).opacity; // cuenta la opacidad heredada
        const c = contraste(sobre(t, b), b), min = px >= 24 || (px >= 18.66 && peso >= 700) ? 3 : 4.5;
        if (c < min) out.contrasteBajo.push(`${c.toFixed(2)} (mínimo ${min}) ${nombre(el)}`);
      }
      if (px < 18 && peso < 400) out.textoFinoChico.push(`${px}px/${peso} ${nombre(el)}`);
      if (el.tagName === 'P' && r.width / (px * 0.5) > 85) out.lineasLargas.push(`~${Math.round(r.width / (px * 0.5))} caracteres ${nombre(el)}`);
    }
    if (el.matches('a,button,input:not([type=hidden]),select,textarea,[role=button],[role=tab]')) {
      const enLinea = s.display === 'inline';
      const z = el.labels?.[0]?.getBoundingClientRect() ?? r; // la etiqueta también se toca
      if (!enLinea && (Math.max(r.width, z.width) < 24 || Math.max(r.height, z.height) < 24)) out.blancosChicos.push(`${Math.round(r.width)}x${Math.round(r.height)} ${nombre(el)}`);
      if (el.matches('button,[role=button],a[class*=btn],a[class*=button]') && texto.length) {
        const rango = document.createRange(); rango.selectNodeContents(texto[0]);
        if (new Set([...rango.getClientRects()].map(q => Math.round(q.top))).size > 1) out.botonesPartidos.push(nombre(el));
      }
      // Aire del botón, medido desde lo que se ve: de la mayúscula al borde tiene que haber lo mismo arriba que al costado (receta boton-medidas).
      if (el.matches('button,[role=button],a[class*=btn],a[class*=button],a[class*=boton]') && !enLinea && texto.some(n => n.textContent.trim().length > 3) && (s.backgroundImage !== 'none' || rgba(s.backgroundColor)[3] > 0 || parseFloat(s.borderTopWidth) > 0 && rgba(s.borderTopColor)[3] > 0)) {
        const rango = document.createRange(); rango.selectNodeContents(el); const q = rango.getBoundingClientRect(), izq = q.left - r.left, der = r.right - q.right;
        ctx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const arriba = (r.height - ctx.measureText('H').actualBoundingBoxAscent) / 2;
        // Del lado del icono no se mide, y si el botón está estirado el costado lo pone la columna.
        const icono = n => { while (n && n.nodeType === 1 && !n.matches('svg,img')) n = n.firstChild; return n?.nodeType === 1; }, nodos = [...el.childNodes].filter(n => n.nodeType === 1 || n.textContent.trim());
        const lados = [[izq, s.paddingLeft, s.borderLeftWidth, nodos[0]], [der, s.paddingRight, s.borderRightWidth, nodos.at(-1)]].filter(([v, p, b, n]) => !icono(n) && Math.abs(v - parseFloat(p) - parseFloat(b)) < 1.5).map(l => l[0]);
        const lado = lados.find(v => v > arriba * 1.25 || v < arriba * .8);
        if (q.height < px * 2 && lado !== undefined) out.botonesDesparejos.push(`${Math.round(lado)}px al costado y ${Math.round(arriba)}px arriba: ${nombre(el)}`);
      }
      const id = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title || el.textContent.trim() || el.querySelector('img[alt]:not([alt=""])') || el.labels?.length || el.value && el.type === 'submit';
      if (!id) out.sinNombre.push(nombre(el));
    }
    const p = el.parentElement;
    if (p && p !== document.body) {
      const ps = getComputedStyle(p), pr = p.getBoundingClientRect();
      const ext = parseFloat(ps.borderTopLeftRadius), int = parseFloat(s.borderTopLeftRadius), dx = r.left - pr.left, dy = r.top - pr.top;
      // Solo cuando el hijo está realmente en la esquina y el relleno es menor que el radio.
      if (ext > 4 && int > 0 && ext < pr.height / 2 - 1 && int < r.height / 2 - 1 && Math.abs(dx - dy) < 2 && dx > 1 && ext - dx >= 4 && Math.abs(int - (ext - dx)) > 2)
        out.radiosNoConcentricos.push(`tiene ${int}px, corresponde ${Math.round(ext - dx)}px: ${nombre(el)}`);
    }
    if (el.tagName === 'IMG' && !(el.getAttribute('width') && el.getAttribute('height')) && s.aspectRatio === 'auto') out.imagenesSinMedidas.push(el.currentSrc.slice(-60));
  }
  for (const k in out) if (Array.isArray(out[k])) { const u = [...new Set(out[k])]; out[k] = u.length > 12 ? [...u.slice(0, 12), `y ${u.length - 12} más`] : u; }
  return out;
})()
