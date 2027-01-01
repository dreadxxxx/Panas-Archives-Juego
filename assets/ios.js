/* iPhone y iPad. Se carga antes que nada y solo hace algo en iOS (o con ?ios en la dirección, para probarlo):
 - las canciones: iOS solo deja sonar lo que se ha tocado y no hace caso del volumen. Con el primer toque se abren todas y el volumen pasa por un mando propio
 - los filtros de dibujo (brillo, color): Safari no los tiene, así que se imitan
 - los gestos de Safari (ampliar, seleccionar texto) no se meten en la partida */
(() => {
if (!(/iP(hone|ad|od)/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 || /[?&]ios\b/.test(location.search))) return;
window.IOS = true; document.documentElement.classList.add('ios');
for (const e of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(e, q => q.preventDefault(), { passive: false });
document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('DOMContentLoaded', () => { for (const e of document.querySelectorAll('style')) if (e.textContent.includes('vh')) e.textContent = e.textContent.replace(/([\d.])vh\b/g, '$1dvh'); dispatchEvent(new Event('resize')) }); // lo que de verdad se ve, sin contar las barras de Safari

/* ---------- el sonido ---------- */
const sesion = t => { try { if (navigator.audioSession) navigator.audioSession.type = t } catch {} }; sesion('playback'); // que suene aunque el móvil esté en silencio
const md = navigator.mediaDevices, coge = md?.getUserMedia?.bind(md); if (coge) md.getUserMedia = q => { sesion('play-and-record'); return coge(q) };
const Audio_ = window.Audio, todos = new Set(); let ctx = null;
window.Audio = function (src) {
 const a = new Audio_(); if (src == null) return a; a.preload = 'auto'; a.src = src; let v = 1; const play = a.play.bind(a), pausa = a.pause.bind(a);
 Object.defineProperty(a, 'volume', { get: () => v, set: x => { v = x; if (a.mando) a.mando.gain.value = x } });
 a.play = () => { a.quiere = true; return play() }; a.pause = () => { a.quiere = false; pausa() };
 a.abre = () => { // dentro de un toque
  if (a.abierta || a.error) return; a.abierta = true;
  try { a.mando = ctx.createGain(); a.mando.gain.value = v; ctx.createMediaElementSource(a).connect(a.mando).connect(ctx.destination) } catch (e) { console.warn('canción', e) }
  if (a.paused) { a.muted = true; const fin = () => { a.muted = false; if (!a.quiere) { pausa(); try { a.currentTime = 0 } catch {} } }; (play() || Promise.resolve()).then(fin, () => { a.muted = false; a.abierta = !!a.mando }) }
 };
 todos.add(a); return a;
};
const toca = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running' && !document.hidden) ctx.resume() } catch { return } for (const a of todos) a.abre() };
for (const e of ['touchend', 'click']) addEventListener(e, toca, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume() });

/* ---------- los filtros ---------- */
const P = CanvasRenderingContext2D.prototype; if (!('filter' in P) || /[?&]ios\b/.test(location.search)) {
 const dibuja = P.drawImage, puesto = new WeakMap(), pila = new WeakMap(), save = P.save, restore = P.restore; let hoja = null;
 Object.defineProperty(P, 'filter', { configurable: true, get() { return puesto.get(this) || 'none' }, set(f) { puesto.set(this, f || 'none') } });
 P.save = function () { let l = pila.get(this); if (!l) pila.set(this, l = []); l.push(puesto.get(this)); save.call(this) };
 P.restore = function () { const l = pila.get(this); if (l?.length) puesto.set(this, l.pop()); restore.call(this) };
 const lee = f => { const v = { brightness: 1, saturate: 1, grayscale: 0, sepia: 0 }; for (const [, n, x] of f.matchAll(/([a-z-]+)\(([-\d.e]+)/g)) if (n in v) v[n] = +x; return { k: v.brightness, s: Math.min(1, v.saturate) * (1 - v.grayscale) * (1 - v.sepia * .8), sepia: v.sepia } };
 P.drawImage = function (im, ...a) {
  const f = puesto.get(this); if (!f || f === 'none') return dibuja.call(this, im, ...a);
  const { k, s, sepia } = lee(f); if (k === 1 && s === 1 && !sepia) return dibuja.call(this, im, ...a);
  const w = im.naturalWidth || im.videoWidth || im.width, h = im.naturalHeight || im.videoHeight || im.height, [sx, sy, sw, sh] = a.length > 4 ? a : [0, 0, w, h], [x, y, dw, dh] = a.length > 4 ? a.slice(4) : a.length > 2 ? a : [a[0], a[1], w, h];
  const m = this.getTransform(), W = Math.max(1, Math.min(2048, Math.ceil(Math.abs(sw)), Math.ceil(Math.abs(dw) * Math.hypot(m.a, m.b)))), H = Math.max(1, Math.min(2048, Math.ceil(Math.abs(sh)), Math.ceil(Math.abs(dh) * Math.hypot(m.c, m.d))));
  hoja = hoja || document.createElement('canvas'); if (hoja.width < W || hoja.height < H) { hoja.width = Math.max(hoja.width, W); hoja.height = Math.max(hoja.height, H) } const g = hoja.getContext('2d'), pon = () => dibuja.call(g, im, sx, sy, sw, sh, 0, 0, W, H);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W + 1, H + 1); pon();
  const tapa = (modo, color, alfa) => { g.globalCompositeOperation = modo; g.globalAlpha = Math.max(0, Math.min(1, alfa)); g.fillStyle = color; g.fillRect(0, 0, W, H) };
  if (s < 1) tapa('saturation', '#000', 1 - s); if (sepia) tapa('multiply', '#e8c890', sepia); if (k < 1) tapa('source-over', '#000', 1 - k);
  if (k > 1) { g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = 1; const c = Math.round(255 * (1 - 1 / k)); g.fillStyle = `rgb(${c},${c},${c})`; g.fillRect(0, 0, W, H) }
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; pon(); g.globalCompositeOperation = 'source-over'; // lo transparente sigue transparente
  dibuja.call(this, hoja, 0, 0, W, H, x, y, dw, dh);
 };
}
})();
