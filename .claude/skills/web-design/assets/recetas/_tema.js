// Solo para la galería: el botón que pasa todas las recetas de claro a oscuro. No copiar a los proyectos: para eso está la receta interruptor.
// Sigue al sistema hasta que alguien elige. Va en el <head> para que la página no parpadee.
(() => {
  const CLAVE = 'recetas-tema', sistema = matchMedia('(prefers-color-scheme: dark)'), boton = document.createElement('button');
  const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
  let elegido = leer(); const oscuro = () => elegido ? elegido === 'oscuro' : sistema.matches;
  const pintar = () => { document.documentElement.style.colorScheme = oscuro() ? 'dark' : 'light'; boton.setAttribute('aria-pressed', oscuro()); };
  boton.type = 'button'; boton.className = 'ver-tema'; boton.title = 'Tema oscuro'; boton.setAttribute('aria-label', 'Tema oscuro');
  boton.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2.8a7.2 7.2 0 0 1 0 14.4z" fill="currentColor"/></svg>';
  boton.addEventListener('click', () => { const nuevo = oscuro() ? 'claro' : 'oscuro'; elegido = nuevo === (sistema.matches ? 'oscuro' : 'claro') ? null : nuevo; // si coincide con el sistema, vuelve a seguirlo
    try { elegido ? localStorage.setItem(CLAVE, elegido) : localStorage.removeItem(CLAVE); } catch {} pintar(); for (let i = 0; i < frames.length; i++) frames[i].postMessage({ [CLAVE]: elegido }, '*'); });
  addEventListener('message', e => { if (e.source === parent && parent !== window && e.data && CLAVE in Object(e.data)) { elegido = e.data[CLAVE]; pintar(); } }); // dentro del índice manda el botón del índice
  sistema.addEventListener('change', pintar); pintar();
  if (parent === window) addEventListener('DOMContentLoaded', () => { const lugar = document.querySelector('.tema-lugar'); lugar ? lugar.append(boton) : document.querySelector('main').prepend(boton); });
})();
