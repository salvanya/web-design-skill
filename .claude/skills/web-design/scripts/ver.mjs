#!/usr/bin/env node
// Capturas + inspección con Chrome/Edge, sin dependencias (Node 22+).
//   node ver.mjs <url|archivo.html> [--anchos 375,1280] [--out capturas] [--calmo] [--oscuro] [--visible] [--js "expresión"] [--teclas "Tab*3,Enter"] [--nombre modal]
// --calmo emula prefers-reduced-motion. --oscuro emula prefers-color-scheme: dark. --visible captura solo la primera pantalla. --js corre algo antes de capturar.
// --teclas manda teclas reales (Tab, Shift+Tab, Enter, Escape, Space, flechas) e informa dónde quedó el foco. --nombre se agrega al archivo, para no pisar capturas.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const TECLAS = { Tab: 9, Enter: 13, Escape: 27, Space: 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
const opcion = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; };
if (!args[0] || args[0].startsWith('--')) { console.error('Uso: node ver.mjs <url|archivo.html> [--anchos 375,1280] [--out dir] [--calmo] [--oscuro] [--visible] [--js "..."]'); process.exit(1); }
const url = /^(https?|file):/.test(args[0]) ? args[0] : pathToFileURL(resolve(args[0])).href;
const anchos = opcion('anchos', '375,1280').split(',').map(Number);
const out = resolve(opcion('out', 'capturas'));

const chrome = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(p => p && existsSync(p));
if (!chrome) { console.error('No encontré Chrome ni Edge. Definí CHROME_PATH.'); process.exit(1); }

const perfil = mkdtempSync(join(tmpdir(), 'ver-web-'));
const proceso = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
let ws, cdp;
// Se cierra por protocolo: en Windows, matar solo el proceso padre deja hijos vivos que bloquean el perfil.
async function cerrar() {
  const fin = new Promise(r => proceso.exitCode !== null ? r() : proceso.once('exit', r));
  try { cdp?.('Browser.close').catch(() => {}); } catch {}
  await Promise.race([fin, espera(3000)]);
  if (proceso.exitCode === null) proceso.kill();
  for (let i = 0; i < 8; i++) { try { rmSync(perfil, { recursive: true, force: true }); return; } catch { await espera(150); } }
}
setTimeout(async () => { console.error('Corté a los 60s: la página no terminó de responder.'); await cerrar(); process.exit(1); }, 60000).unref();
try {
  const marca = join(perfil, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(marca); i++) await espera(100);
  await espera(50);
  const puerto = readFileSync(marca, 'utf8').split('\n')[0];
  const pagina = (await (await fetch(`http://127.0.0.1:${puerto}/json`)).json()).find(t => t.type === 'page');
  ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
  let n = 0; const pendientes = new Map(), eventos = new Map(), errores = new Set();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const p = pendientes.get(m.id); pendientes.delete(m.id); m.error ? p.mal(new Error(m.error.message)) : p.ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') errores.add(m.params.exceptionDetails.exception?.description?.split('\n').slice(0, 2).join(' ') || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errores.add(m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300));
    eventos.get(m.method)?.(); eventos.delete(m.method);
  };
  cdp = (method, params = {}) => new Promise((ok, mal) => { pendientes.set(++n, { ok, mal }); ws.send(JSON.stringify({ id: n, method, params })); });
  const evaluar = async expression => {
    const r = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  // Medir a mitad de una transición da contrastes falsos: espera a que terminen las animaciones finitas.
  const quieto = () => evaluar(`(async () => { await new Promise(r => setTimeout(r, 60)); const finitas = document.getAnimations().filter(a => a.playState === 'running' && a.effect.getComputedTiming().endTime < 1e6); await Promise.race([Promise.allSettled(finitas.map(a => a.finished)), new Promise(r => setTimeout(r, 1500))]); })()`);
  await cdp('Page.enable'); await cdp('Runtime.enable');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: args.includes('--oscuro') ? 'dark' : 'light' }, ...(args.includes('--calmo') ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [])] });
  mkdirSync(out, { recursive: true });
  const inspeccion = readFileSync(new URL('./inspeccion.js', import.meta.url), 'utf8');
  const reporte = [];
  for (const width of anchos) {
    const alto = width < 700 ? 812 : 800;
    await cdp('Emulation.setDeviceMetricsOverride', { width, height: alto, deviceScaleFactor: 1, mobile: width < 700 });
    const cargo = new Promise(r => eventos.set('Page.loadEventFired', r));
    const nav = await cdp('Page.navigate', { url });
    if (nav.errorText) throw new Error(`${url}: ${nav.errorText}`);
    await Promise.race([cargo, espera(15000)]);
    await evaluar('document.fonts.ready.then(() => 0)');
    // Recorre la página para disparar cargas y apariciones por scroll.
    if (!args.includes('--visible')) await evaluar('(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 15000); y += innerHeight) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: "instant" }); })()');
    await espera(500);
    const js = opcion('js'); let resultado;
    if (js) { resultado = await evaluar(js); await quieto(); }
    const recorrido = [];
    for (const paso of (opcion('teclas') || '').split(',').filter(Boolean)) {
      const [combo, veces = 1] = paso.trim().split('*'), shift = combo.startsWith('Shift+'), t = combo.replace('Shift+', '');
      if (!TECLAS[t]) throw new Error(`Tecla desconocida: ${t}. Uso: ${Object.keys(TECLAS).join(', ')}`);
      const base = { key: t === 'Space' ? ' ' : t, code: t, windowsVirtualKeyCode: TECLAS[t], modifiers: shift ? 8 : 0 }, text = { Enter: '\r', Space: ' ' }[t];
      for (let i = 0; i < +veces; i++) {
        await cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, text }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...base }); await quieto();
        recorrido.push(`${combo} → ` + await evaluar(`(() => { const e = document.activeElement; return e === document.body ? 'sin foco' : e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' "' + (e.ariaLabel || e.innerText || e.name || '').trim().slice(0, 40) + '"'; })()`));
      }
    }
    const datos = await evaluar(inspeccion);
    if (js) datos.js = resultado;
    if (recorrido.length) datos.foco = recorrido;
    const { cssContentSize: t } = await cdp('Page.getLayoutMetrics');
    const clip = args.includes('--visible') ? undefined : { x: 0, y: 0, width, height: Math.min(datos.scrollHorizontal ? await evaluar('document.documentElement.offsetHeight') : t.height, 8000), scale: 1 };
    const { data } = await cdp('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: !!clip });
    const archivo = join(out, `${width}${args.includes('--calmo') ? '-calmo' : ''}${args.includes('--oscuro') ? '-oscuro' : ''}${opcion('nombre') ? '-' + opcion('nombre') : ''}.png`);
    writeFileSync(archivo, Buffer.from(data, 'base64'));
    reporte.push({ captura: archivo, ...datos });
  }
  for (const r of reporte) for (const k in r) if (r[k] === null || Array.isArray(r[k]) && !r[k].length) delete r[k];
  console.log(JSON.stringify({ url, errores: [...errores], reporte }, null, 1));
} catch (e) { console.error(String(e.message || e)); process.exitCode = 1; }
finally { await cerrar(); }
process.exit();
