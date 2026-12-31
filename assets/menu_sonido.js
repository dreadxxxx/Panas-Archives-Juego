/* ===== EL MENÚ, DE NOCHE =====
 Un ambiente y nada más: unas notas graves muy largas que van y vienen despacio, y aire. Sin golpes, sin ritmo y sin sustos: el reloj, la lluvia y los ruidos del
 edificio cansaban. Son dos capas de distinta duración, así que nunca se repite igual. Cuando pasa la sombra por la mesa (assets/escritorio.js), se apaga un poco
 y vuelve. MENU_SONIDO.paso() en cada fotograma, desde ambiente(). Todo calculado, sin grabaciones ajenas. */
window.MENU_SONIDO = (() => {
const { blanco, filtra, a1_ } = SONIDO.taller, VOL = .11;
/* una capa que empalma consigo misma: cada nota da un número entero de vueltas en `d` segundos, y su vaivén también. notas: [frecuencia, fuerza, vaivenes, por dónde empieza] */
const capa = (d, notas, aire) => sr => {
 const n = sr * d | 0, o = new Float32Array(n), V = 6.283185307;
 for (const [f, g, va, fase] of notas) for (const [des, k] of [[0, 1], [2, .7]]) { const w = V * (Math.round(f * d) + des) / n, l = V * va / n, c = 2 * Math.cos(w); let a = Math.sin(fase - w), b = Math.sin(fase - 2 * w), e = 0; for (let i = 0; i < n; i++) { const s = c * a - b; b = a; a = s; if (!(i & 63)) e = g * k * (.5 - .5 * Math.cos(l * i + fase * 3)) ** 1.5; o[i] += s * e } }
 const m = sr * 2, r = new Float32Array(n + m); let y = 0, z = 0; for (let i = 0; i < r.length; i++) { y += .014 * (blanco() - y); z += .03 * (y - z); r[i] = z } filtra(r, sr, 'hp', 45); let p = 0; for (let i = 0; i < r.length; i += 7) p = Math.max(p, Math.abs(r[i]));
 for (let i = 0; i < n; i++) { const w = i < m ? i / m : 1; o[i] += (r[i] * Math.sqrt(w) + (i < m ? r[n + i] * Math.sqrt(1 - w) : 0)) / p * aire * (.7 + .3 * Math.sin(V * 2 * i / n)) } return a1_(o, .8);
};
RECETAS.calma0 = capa(23, [[55, .5, 1, 0], [110, .55, 1, .9], [164.8, .3, 2, 2.2], [220, .16, 1, 3.6]], .3);
RECETAS.calma1 = capa(31, [[82.4, .4, 1, 1.2], [130.8, .42, 2, .4], [196, .2, 1, 2.8], [246.9, .1, 2, 4.4]], .18);

let N = null, sombra = false, cargando = false, puesto = 0;
const lento = (p, v, s) => p.setTargetAtTime(v, audio.currentTime, s);
function nace() { // una capa cada vez, para que la mesa no dé un tirón
 if (cargando) return; cargando = true; muestra('calma0'); setTimeout(() => { muestra('calma1');
  const todo = audio.createGain(), tono = audio.createBiquadFilter(); todo.gain.value = 0; tono.type = 'lowpass'; tono.frequency.value = 900; tono.connect(todo).connect(salida());
  for (const [n, p] of [['calma0', -.25], ['calma1', .25]]) { const s = audio.createBufferSource(), q = audio.createStereoPanner(); s.buffer = muestra(n); s.loop = true; q.pan.value = p; s.connect(q).connect(tono); s.start(0, Math.random() * s.buffer.duration) } N = { todo, tono } }, 120);
}
function paso() {
 if (!audio) return; const aqui = !S && !$('ov').hidden && !document.hidden && audio.state === 'running'; if (!N) { if (aqui && !$('carga')) nace(); return }
 if (aqui !== !!puesto) { puesto = aqui ? 1 : 0; lento(N.todo.gain, puesto * VOL, puesto ? 2.5 : .3) } if (!aqui) return;
 const T = window.ESCRITORIO?.listo ? ESCRITORIO.C?.t : null, c = T == null ? 0 : T % 47, pasa = !calma && T != null && c > 37.6 && c < 43.9; // los mismos segundos que la sombra
 if (pasa !== sombra) { sombra = pasa; lento(N.tono.frequency, sombra ? 170 : 900, sombra ? .6 : 1.8) }
}
return { paso, get estado() { return { puesto, sombra, nacido: !!N, todo: N?.todo.gain.value, tono: N?.tono.frequency.value } } };
})();
