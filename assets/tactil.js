/* Los mandos del multijugador en el móvil. Solo existe con pantalla táctil (MOVIL): en ordenador este archivo no hace nada.
 Mitad izquierda: palanca que nace donde pones el dedo (a tope, corre). Mitad derecha: arrastrar para mirar. Los botones mandan las mismas teclas que el teclado,
 casi no se ven, y los que dependen de algo (pilas, tablones, soltar...) solo salen cuando sirven. Lo que se puede hacer en cada momento lo dice MOCHILA.aviso, que es quien lo escribe */
window.TACTO = (() => {
if (!MOVIL) return null;
const dedos = s => s.replace('Atraviesas las puertas: Espacio susurra por las radios, E mueve una puerta y clic da frío', 'Atraviesas las puertas. Con tus botones susurras por las radios, mueves puertas y das frío')
 .replace(/([Pp])ulsa E\b/g, '$1ulsa la mano').replace(/([Mm])ant(én|eniendo) E\b/g, '$1ant$2 la mano').replace(/\bcon E\b/g, 'con la mano').replace('Corre con Shift', 'Corre empujando la palanca a tope').replace('te cura con Q', 'te cura al usarlo')
 .replace('Úsalo con Espacio', 'Úsalo con el botón del rayo').replace('Clic golpea', 'El puño golpea').replace('Mantén Tab para', 'Toca el botón del mapa para').replace('pulsa N y enciende', 'abre el menú de la derecha y enciende').replace('Con H tienes', 'En el menú de la derecha tienes')
 .replace('WASD andar · clic golpear · E agarrar', 'Izquierda: andar · derecha: mirar').replace('WASD andar · ratón mirar · clic atacar', 'Izquierda: andar · derecha: mirar').replace('WASD andar · atraviesas', 'Atraviesas').replace(/(·\s+)?Clic: patada/, '$1Puño: patada').replace('F: reventar', 'Puño: reventar').replace('Q: señuelo', 'Bolsa: señuelo');

/* lo que el juego está ofreciendo ahora mismo */
const pista = {}, aviso = MOCHILA.aviso;
MOCHILA.aviso = (g, sitio, tecla, texto, ...r) => { pista[sitio] = texto && tecla ? { k: tecla.toLowerCase(), t: performance.now() } : null; aviso(g, sitio, '', texto ? dedos(texto) : '', ...r) };
const ofrece = k => Object.values(pista).some(p => p && p.k === k && performance.now() - p.t < 300);

/* las teclas, como si se pulsaran */
const bajas = new Set(), manda = (tipo, k) => dispatchEvent(new KeyboardEvent(tipo, { key: k, bubbles: true, cancelable: true }));
const baja_ = k => { if (!bajas.has(k)) { bajas.add(k); manda('keydown', k) } }, sube_ = k => { if (bajas.delete(k)) manda('keyup', k) }, toca = k => { baja_(k); setTimeout(() => sube_(k), 60) };

const D = { // trazos de 24 x 24
 mano: 'M7 12V6.5a1.5 1.5 0 0 1 3 0V11 4.5a1.5 1.5 0 0 1 3 0V11 5.5a1.5 1.5 0 0 1 3 0V12 8.5a1.5 1.5 0 0 1 3 0V15c0 4-2.5 6-6 6-3 0-4.5-1.2-6-3.5L4.5 14a1.5 1.5 0 0 1 2.5-1.6',
 puno: 'M5 9.5h12a3 3 0 0 1 3 3V15a5 5 0 0 1-5 5H9a4 4 0 0 1-4-4zM8.5 9.5V13M12 9.5V13M15.5 9.5V13M5 9.5V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1.5',
 luz: 'M8 3h8v4l-2 3v10h-4V10L8 7zM8 6.5h8M12 13v2', agacha: 'M12 4v9M8 9.5l4 4 4-4M5 19h14', bolsa: 'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2', pila: 'M7 6h10v15H7zM10 3h4v3h-4zM12 10v6M9 13h6',
 suelta: 'M12 3v11M8 10l4 4 4-4M5 14v6h14v-6', tabla: 'M3 7l18 4v4L3 11zM3 17l18-4M6 9.5v.01M18 12.5v.01', mapa: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14', menu: 'M5 7h14M5 12h14M5 17h14', rayo: 'M13 3L6 13h5l-1 8 8-11h-6z', voz: 'M12 4a2.5 2.5 0 0 1 2.5 2.5V11a2.5 2.5 0 0 1-5 0V6.5A2.5 2.5 0 0 1 12 4M6 11a6 6 0 0 0 12 0M12 17v4', frio: 'M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9'
};
const capa = document.createElement('div'); capa.id = 'tacto'; capa.hidden = true;
const estilo = document.createElement('style'); estilo.textContent = `
#tacto{position:absolute;inset:0;z-index:7;touch-action:none;user-select:none;-webkit-user-select:none;--u:calc(100vh/360);font-family:'VT323',Consolas,monospace}
#tacto[hidden],#tacto [hidden]{display:none!important}
#tacto b{position:absolute;box-sizing:border-box;width:calc(var(--d)*var(--u));height:calc(var(--d)*var(--u));right:calc(var(--r)*var(--u) + env(safe-area-inset-right,0px));bottom:calc(var(--b)*var(--u));border-radius:50%;border:1px solid #9affc04d;background:#03140a2e;color:#b8ffd0;display:grid;place-items:center;opacity:.42;font-weight:400;transition:opacity .15s}
#tacto b::before{content:'';position:absolute;inset:-6px;border-radius:50%} /* el dedo acierta aunque se dibuje pequeño */
#tacto b svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#tacto b.si{opacity:.95;border-color:#ffd27a;color:#ffd27a;background:#2a1c0480}
#tacto b.no{opacity:.2}#tacto b.pon{opacity:.8}
#tacto b.ya{opacity:1;background:#7dffa84d;scale:.94}
#tacto b i{position:absolute;font-style:normal;font-size:calc(15*var(--u));color:#eafff0;text-shadow:0 1px 3px #000,0 0 3px #000}
#tacto b.letra{border-radius:22%;opacity:.8;font-size:calc(22*var(--u));background:#03140a99}
#palo,#palo s{position:absolute;border-radius:50%;box-sizing:border-box;pointer-events:none}
#palo{width:calc(92*var(--u));height:calc(92*var(--u));translate:-50% -50%;border:1px solid #9affc038;opacity:.8}
#palo.quieto{opacity:.3}#palo.corre{border-color:#ffd27a99}
#palo s{left:50%;top:50%;width:calc(34*var(--u));height:calc(34*var(--u));margin:calc(-17*var(--u));background:#9affc02e;border:1px solid #9affc066}
#tacto .lista{position:absolute;right:calc(44*var(--u) + env(safe-area-inset-right,0px));top:50%;translate:0 -50%;display:grid;gap:6px}
#tacto .lista button{margin:0;min-height:44px;min-width:190px;padding:6px 14px;text-align:left;font:18px 'VT323',Consolas,monospace;color:#c9ffd9;background:#04140bf0;border:1px solid #2f9a56;border-image:none;clip-path:none;text-shadow:none}`;
estilo.textContent += '\n#consejo{top:28vh!important;bottom:auto!important}'; // arriba: abajo están los minijuegos y los pulgares
document.head.append(estilo);
const palo = document.createElement('div'); palo.id = 'palo'; palo.className = 'quieto'; const pomo = document.createElement('s'); palo.append(pomo); capa.append(palo);

/* ---------- los botones: r, b, d = desde la derecha, desde abajo y diámetro, en alturas de pantalla / 360 ---------- */
const B = {}, boton = (n, icono, r, b, d, k, mas) => { const e = document.createElement('b'); e.style.cssText = `--r:${r};--b:${b};--d:${d}`; if (D[icono]) e.innerHTML = `<svg viewBox="0 0 24 24"><path d="${D[icono]}"/></svg>`; else { e.className = 'letra'; e.textContent = icono } const num = document.createElement('i'); e.append(num); e.hidden = true; capa.append(e); B[n] = { e, num, k, ...mas, ico: icono } };
boton('mano', 'mano', 20, 26, 58, 'e'); boton('mano2', 'mano', 90, 20, 44, 'e'); boton('puno', 'puno', 20, 26, 58, 'f'); boton('frio', 'frio', 20, 26, 58, 'f');
boton('usa', 'bolsa', 90, 20, 40, 'q'); boton('luz', 'luz', 22, 96, 38, 'f'); boton('agacha', 'agacha', 74, 74, 38, 'c'); boton('rayo', 'rayo', 22, 96, 42, ' '); boton('falso', 'bolsa', 76, 76, 38, 'q'); boton('imita', 'voz', 142, 20, 38, 'r');
boton('pila', 'pila', 140, 20, 38, 'r'); boton('suelta', 'suelta', 140, 20, 38, 'g'); boton('tabla', 'tabla', 126, 68, 38, 'b'); boton('mapa', 'mapa', 10, 150, 28, 'tab', { fijo: true }); boton('menu', 'menu', 10, 188, 28, null);
boton('habla', 'voz', 50, 150, 34, 'v'); boton('A', 'A', 0, 0, 58, 'a'); boton('D', 'D', 0, 0, 58, 'd'); boton('n1', '1', 0, 0, 50, '1'); boton('n2', '2', 0, 0, 50, '2'); boton('n3', '3', 0, 0, 50, '3'); boton('n4', '4', 0, 0, 50, '4');
boton('clava', 'puno', 24, 132, 68, ' '); boton('W', '▲', 72, 112, 50, 'w'); boton('Z', '◄', 124, 60, 50, 'a'); boton('X', '▼', 72, 8, 50, 's'); boton('V', '►', 20, 60, 50, 'd'); boton('sale', 'Salir', 0, 0, 44, 'e'); boton('otra', 'Otra', 0, 0, 58, 'enter');
const lista = document.createElement('div'); lista.className = 'lista'; lista.hidden = true; capa.append(lista);
for (const [t, k] of [['Micrófono', 'v'], ['Voz y sensibilidad', 'n'], ['Cómo se juega', 'h'], ['Salir de la partida', 'escape']]) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { lista.hidden = true; toca(k) }; lista.append(b); if (k === 'v' || k === 'h') b.dataset.red = 1 }
/* a los lados de la pantalla: cada pulgar tiene lo suyo */
const enX = (n, x, b) => { const e = B[n].e; e.style.right = 'auto'; e.style.left = `calc(${x} - var(--d)*var(--u)/2)`; e.style.bottom = `calc(${b}*var(--u))` };
enX('A', '20vw', 132); enX('D', '80vw', 132); ['n1', 'n2', 'n3', 'n4'].forEach((n, i) => enX(n, `calc(50% + ${i * 56 - 176}*var(--u))`, 78)); enX('sale', '50%', 134); enX('otra', '50%', 20); B.sale.e.style.fontSize = B.otra.e.style.fontSize = 'calc(15*var(--u))';

/* ---------- los dedos ---------- */
const deQuien = new Map(), RADIO = () => 40 * innerHeight / 360; let pal = null;
const suelta_ = () => { for (const k of [...bajas]) sube_(k); deQuien.clear(); pal = null; for (const b of Object.values(B)) b.e.classList.remove('ya'); palo.className = 'quieto'; pomo.style.translate = ''; ponPalo() };
const ponPalo = () => { palo.style.left = pal ? pal.x + 'px' : 'calc(74*var(--u) + env(safe-area-inset-left,0px))'; palo.style.top = pal ? pal.y + 'px' : 'calc(100% - 176*var(--u))' };
const guarda_ = () => PASEO.yo && !ANTENA.mio;
const hueco = (x, y) => { if (!guarda_()) return -1; const u = innerHeight / 360, X = ((x - innerWidth / 2) / u + 320 + BANDA * .3) / 1.18, Y = 360 - (360 - y / u) / 1.18; /* deshace lo que agranda MOCHILA */ if (Y < 298 || Y > 342) return -1; const i = Math.floor((X - 58) / 42.4); return i >= 0 && i < 4 ? i : -1 }; // los cuatro de la mochila: tocar elige, otra vez lo usa, y mantener lo suelta
function mueve(dx, dy) { const l = Math.hypot(dx, dy), R = RADIO(), f = l > R ? R / l : 1; pomo.style.translate = dx * f + 'px ' + dy * f + 'px'; const an = l > R * .24, c = dx / (l || 1), s = dy / (l || 1), pide = { w: an && s < -.38, s: an && s > .38, a: an && c < -.38, d: an && c > .38, shift: l > R * 1.12 };
 for (const k in pide) pide[k] ? baja_(k) : sube_(k); palo.classList.toggle('corre', pide.shift) }
capa.addEventListener('pointerdown', e => {
 if (e.target.closest('.lista')) return; e.preventDefault(); try { audio = audio || new AudioContext(); audio.resume() } catch {} const fuera = !lista.hidden; lista.hidden = true;
 if (window.FINALES?.activo) return toca('x'); // la escena del final se salta tocando
 const q = Object.values(B).find(b => b.e === e.target.closest('b')); try { capa.setPointerCapture(e.pointerId) } catch {}
 if (q) { q.e.classList.add('ya'); if (q === B.menu) lista.hidden = fuera; else if (q.fijo) bajas.has(q.k) ? sube_(q.k) : baja_(q.k); else baja_(q.k); deQuien.set(e.pointerId, { b: q }); return }
 const x = e.clientX, y = e.clientY, i = hueco(x, y);
 if (x < innerWidth * .45 && !pal && !palo.hidden) { pal = { x, y, id: e.pointerId }; const o = { palo: 1, x, y, i }; if (i >= 0) o.larga = setTimeout(() => { if (o.i >= 0) { if (PASEO.yo?.sel !== o.i) toca(String(o.i + 1)); setTimeout(() => toca('g'), 90); o.i = -1 } }, 550); deQuien.set(e.pointerId, o); ponPalo(); palo.classList.remove('quieto') }
 else deQuien.set(e.pointerId, { x, y });
});
capa.addEventListener('pointermove', e => { const o = deQuien.get(e.pointerId); if (!o || o.b) return; e.preventDefault();
 if (o.palo) { if (Math.hypot(e.clientX - o.x, e.clientY - o.y) > 12) { o.i = -1; clearTimeout(o.larga) } return mueve(e.clientX - o.x, e.clientY - o.y) }
 const f = 1.9 * 390 / innerHeight, m = new MouseEvent('mousemove', { movementX: (e.clientX - o.x) * f, movementY: (e.clientY - o.y) * f }); m.tactil = true; o.x = e.clientX; o.y = e.clientY; dispatchEvent(m) });
const fin = e => { const o = deQuien.get(e.pointerId); if (!o) return; deQuien.delete(e.pointerId); if (o.b) { o.b.e.classList.remove('ya'); if (!o.b.fijo && o.b.k) setTimeout(() => sube_(o.b.k), 40); return }
 if (o.palo) { clearTimeout(o.larga); pal = null; for (const k of ['w', 'a', 's', 'd', 'shift']) sube_(k); pomo.style.translate = ''; palo.className = 'quieto'; ponPalo(); if (o.i >= 0 && e.type === 'pointerup') toca(PASEO.yo?.sel === o.i ? 'q' : String(o.i + 1)) } };
capa.addEventListener('pointerup', fin); capa.addEventListener('pointercancel', fin); capa.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', suelta_);

/* ---------- qué se ve en cada momento ---------- */
const pinta = (n, si, clase = '', num = '') => { const { e, num: q } = B[n]; if (e.hidden === !!si) { e.hidden = !si; if (!si && bajas.has(B[n].k) && !Object.values(B).some(b => b !== B[n] && !b.e.hidden && b.k === B[n].k)) sube_(B[n].k) } for (const c of ['si', 'no', 'pon']) e.classList.toggle(c, c === clase); if (q.textContent !== String(num)) q.textContent = num };
function mira() {
 const A = ANTENA, L = A.L, M = A.mio, Y = PASEO.yo, R = RED.rol === 'monstruo' && RED.mio, hay = !!(M || Y || R || A.jugando && L) && $('red').hidden && !HOJA.abierta;
 if (capa.hidden === hay) { capa.hidden = !hay; if (!hay) { suelta_(); lista.hidden = true } } if (!hay) return;
 const v = {}, on = (n, clase, num) => { v[n] = [clase, num] }, fin_ = A.final || R?.fin, mini = A.mini?.j?.tipo, cam = L?.cam || M?.cam, tira = L?.est === 'arrastrado' && !(L.ag < 1), espera = n => n > 0 ? ['no', n] : ['pon', ''];
 const cine = window.FINALES?.activo; if (!cine) on('menu'); if (!cine && A.jugando && VOZ.puesto && VOZ.AJ.modo === 'pulsa') on('habla', bajas.has('v') ? 'si' : 'pon'); let anda = !cine && !fin_ && !mini && !cam && !tira && L?.est !== 'fuera';
 if (cine) ; else if (A.final) { if (A.voz.host) on('otra') } else if (fin_ || L?.est === 'fuera') ; else if (mini) { on('sale'); if (mini === 'luz') { ['n1', 'n2', 'n3', 'n4'].forEach(n => on(n)); delete v.sale; on('mano', 'no') } else if (mini === 'aire') { on('A'); on('D') } else if (mini === 'puerta') on('clava'); else { on('W'); on('Z'); on('X'); on('V') } }
 else if (cam) { on('A'); on('D'); on('sale') } else if (tira) { on('A'); on('D') }
 else if (R) { on('puno', ofrece('clic') ? 'si' : ''); on('rayo', ...espera(Math.ceil(R.cd))) }
 else if (M) { on('mapa', bajas.has('tab') ? 'pon' : ''); if (L.rol === 'eco') { on('frio', ...espera(L.cL)); on('rayo', ...espera(L.cS)); on('mano2', ...espera(L.cP)) } else { on('puno', ofrece('clic') ? 'si' : ''); on('mano2', ofrece('e') ? 'si' : 'no'); on('rayo', ...espera(L.po)); if (ofrece('q') || L.cf > 0) on('falso', ...(L.cf > 0 ? espera(L.cf) : ['si'])); if (A.E?.car?.some(c => c.preso)) on('imita', ...espera(L.cv)) } }
 else if (Y) { const preso = L?.est === 'preso', mal = preso || L?.est === 'tirado'; on('mano', ofrece('e') || preso && L.vo <= 0 ? 'si' : 'no'); if (!preso) on('mapa', bajas.has('tab') ? 'pon' : ''); anda = !preso;
  if (!mal && !Y.lee && !Y.esc) { on('luz', Y.luz ? 'pon' : ''); on('agacha', Y.agacha ? 'pon' : ''); if (Y.huecos[Y.sel]) on('usa'); if (ofrece('g')) on('suelta', 'si'); else if (ofrece('r')) on('pila', 'si'); if (TACTO.tabla) on('tabla', 'si') } }
 for (const n in B) pinta(n, !!v[n], v[n]?.[0], v[n]?.[1] ?? ''); if (!v.mapa) sube_('tab'); if (palo.hidden === anda) { palo.hidden = !anda; if (!anda) { for (const k of ['w', 'a', 's', 'd', 'shift']) sube_(k); pal = null; pomo.style.translate = ''; palo.className = 'quieto'; ponPalo() } }
 for (const b of lista.children) b.hidden = !!b.dataset.red && !A.jugando;
}
$('stage').append(capa); ponPalo(); setInterval(mira, 80); $('c').requestPointerLock = undefined; // no hay ratón que coger
return { dedos, tabla: false, atras() { if (HOJA.abierta) { HOJA.cierra(); return true } if (capa.hidden) return false; if (!lista.hidden) lista.hidden = true; else lista.hidden = false; return true } };
})();
