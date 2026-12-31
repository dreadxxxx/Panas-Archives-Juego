/* ===== EL MENÚ, DE NOCHE =====
 Lo que se oye sentado a la mesa: el aire de la habitación, un reloj de pared, lluvia en el cristal, la lámpara cuando falla y, de tarde en tarde, el edificio.
 La lluvia son gotas sueltas, una a una: nada de ruido blanco, que cansaba. Cuando pasa la sombra por la mesa (assets/escritorio.js), el reloj se para y la lluvia
 se aparta, y no vuelven hasta que se ha ido. MENU_SONIDO.paso() en cada fotograma, desde ambiente(). Todo calculado, sin grabaciones ajenas. */
window.MENU_SONIDO = (() => {
const { R, vacio, blanco, filtra, modos, suma, a1_, clac, peso, golpe_, acaba_ } = SONIDO.taller;
/* el tic y el tac: el mismo mecanismo, que cae a un lado y al otro, dentro de una caja de madera */
const tic = f => sr => { const o = vacio(sr, .22), p = (x, t = 0, g = 1) => suma(o, x, sr, t, g); p(golpe_(sr, .06, [[2350 * f, .004, 1], [3900 * f, .003, .5], [1480 * f, .006, .6]], .35, 9000), 0, .5); p(golpe_(sr, .2, [[268 * f, .028, 1], [415 * f, .02, .8], [690 * f, .012, .5]], 1.6, 2400), .001, .8); p(golpe_(sr, .05, [[1900 * f, .003, 1]], .3, 7000), .017, .16); return acaba_(o, sr) };
RECETAS.reloj0 = tic(1); RECETAS.reloj1 = tic(.86);
/* doce segundos de lluvia que empalman consigo mismos: gotas en el cristal, en el alféizar de chapa y, muy abajo, el rumor de la calle */
RECETAS.lluvia = sr => {
 const d = 12, n = sr * d, o = new Float32Array(n), cae = (x, t, g) => { let a = t * sr | 0; for (let i = 0; i < x.length; i++) o[(a + i) % n] += x[i] * g };
 const cristal = Array.from({ length: 9 }, () => { const f = R(.8, 1.25); return golpe_(sr, .05, [[1180 * f, .006, 1], [1960 * f, .004, .6], [3050 * f, .0025, .25]], .5, 4200) }), chapa = Array.from({ length: 5 }, () => { const f = R(.85, 1.2); return golpe_(sr, .12, [[430 * f, .018, 1], [790 * f, .012, .7], [1420 * f, .006, .3]], .9, 2600) });
 for (let i = 0; i < 330; i++) cae(cristal[Math.random() * 9 | 0], R(d), .05 + .5 * Math.random() ** 3); for (let i = 0; i < 46; i++) cae(chapa[Math.random() * 5 | 0], R(d), .1 + .45 * Math.random() ** 2);
 for (let t = R(2); t < d; t += R(2.2, 4.5)) for (let k = 0, m = 3 + Math.random() * 3 | 0; k < m; k++) cae(chapa[k % 5], t + k * R(.09, .17), .5 * (1 - k / m)); // el canalón, que gotea a rachas
 const m = sr * .5 | 0, r = new Float32Array(n + m); let y = 0; for (let i = 0; i < r.length; i++) { y += .02 * (blanco() - y); r[i] = y } filtra(r, sr, 'lp', 260); for (let i = 0; i < n; i++) { const w = i < m ? i / m : 1, a = 1 + .35 * Math.sin(i / n * 12.566) + .2 * Math.sin(i / n * 31.416); o[i] += (r[i] * Math.sqrt(w) + (i < m ? r[n + i] * Math.sqrt(1 - w) : 0)) * a * 1.6 }
 return a1_(o, .9);
};
/* el aire de una habitación cerrada: solo graves, y un transformador lejano */
RECETAS.cuarto = sr => { const d = 8, n = sr * d, m = sr | 0, r = new Float32Array(n + m), o = new Float32Array(n); let y = 0, z = 0; for (let i = 0; i < r.length; i++) { y += .012 * (blanco() - y); z += .02 * (y - z); r[i] = z } filtra(r, sr, 'hp', 38); const g = .22 / (Math.max(...r.subarray(0, sr).map(Math.abs)) || 1); for (let i = 0; i < n; i++) { const w = i < m ? i / m : 1, t = i / sr; o[i] = (r[i] * Math.sqrt(w) + (i < m ? r[n + i] * Math.sqrt(1 - w) : 0)) * g + .035 * Math.sin(628.3185 * t) + .012 * Math.sin(1256.637 * t) } return a1_(o, .7) };

let N = null, sig = 0, lado = 0, falla = false, suceso = 0, sombra = false, cargando = false, puesto = 0;
const lento = (g, v, s) => g.gain.setTargetAtTime(v, audio.currentTime, s);
function nace() { // de una en una, para que la mesa no dé un tirón
 if (cargando) return; cargando = true; const l = ['reloj0', 'reloj1', 'cuarto', 'lluvia'], una = () => { const n = l.shift(); if (n) { muestra(n); return setTimeout(una, 60) }
  const g = v => { const q = audio.createGain(); q.gain.value = v; return q }, bucle = (n, d) => { const s = audio.createBufferSource(); s.buffer = muestra(n); s.loop = true; s.connect(d); s.start(0, Math.random() * s.buffer.duration) }, todo = g(0), lluvia = g(1), cristal = audio.createBiquadFilter(), reloj = g(1), eco_ = g(.35), p = audio.createStereoPanner(), q = audio.createStereoPanner();
  todo.connect(salida()); cristal.type = 'lowpass'; cristal.frequency.value = 3800; p.pan.value = .45; q.pan.value = -.5; bucle('lluvia', cristal); cristal.connect(lluvia).connect(p).connect(todo); { const c = g(.5); bucle('cuarto', c); c.connect(todo) } reloj.connect(q).connect(todo); reloj.connect(eco_).connect(todo); lluvia.gain.value = .16; N = { todo, lluvia, cristal, reloj }; sig = audio.currentTime + .6; suceso = audio.currentTime + 14 + Math.random() * 14 }; una();
}
const golpe = (n, v, cuando) => { const s = audio.createBufferSource(), a = audio.createGain(); s.buffer = muestra(n); a.gain.value = v; s.connect(a).connect(N.reloj); s.start(cuando) };
/* de vez en cuando, algo en otra parte del edificio: casi siempre arriba y apagado por el techo */
const COSAS = [[3, () => tocar('tabla' + (Math.random() * 5 | 0), .3, R(-.7, .7), 0, .5), 1], [2, () => { const p = R(-.6, .6); for (let i = 0, n = 2 + Math.random() * 3 | 0; i < n; i++) tocar('pisa_arriba', .5 - i * .05, p + i * .12, i * R(.62, .8), 0) }, 1], [2, () => tocar('gemido', .2, R(-.7, .7), 0, .9), 0], [1.5, () => tocar('cierra_madera' + (Math.random() * 3 | 0), .3, R(-.8, .8), 0, 0), 1], [.5, () => tocar('rasca', .16, R(-.8, .8), 0, 0), 1]];
function pasa() { let k = Math.random() * COSAS.reduce((n, c) => n + c[0], 0); for (const [p, f, techo] of COSAS) if ((k -= p) <= 0) { sordo = !!techo; try { f() } finally { sordo = false } return } }
function paso() {
 if (!audio) return; const aqui = !S && !$('ov').hidden && !document.hidden && audio.state === 'running'; if (!N) { if (aqui && !$('carga')) nace(); return }
 const t = audio.currentTime; if (aqui !== !!puesto) { puesto = aqui ? 1 : 0; lento(N.todo, puesto, puesto ? 1.1 : .25); sig = t + .5; suceso = Math.max(suceso, t + 12) } if (!aqui) return;
 const T = window.ESCRITORIO?.listo ? ESCRITORIO.C?.t : null, c = T == null ? 0 : T % 47, pasaAlgo = !calma && T != null && c > 37.6 && c < 43.9; // los mismos segundos que la sombra
 if (pasaAlgo !== sombra) { sombra = pasaAlgo; lento(N.lluvia, sombra ? .035 : .16, sombra ? .35 : 1.4); N.cristal.frequency.setTargetAtTime(sombra ? 420 : 3800, t, sombra ? .3 : 1.2); if (!sombra) sig = t + .9 }
 if (!sombra) { if (sig < t - 1) sig = t + .1; while (sig < t + .15) { golpe('reloj' + lado, lado ? .085 : .1, Math.max(t, sig)); lado ^= 1; sig += 1 } }
 const f = !calma && T != null && Math.sin(T * .63) * Math.sin(T * 1.41) > .86; if (f && !falla) tocar('zumba', .07, -.35, 0, .15); falla = f; // la lámpara, cuando parpadea
 if (t > suceso) { suceso = t + 38 + Math.random() * 50; if (!sombra) pasa() }
}
return { paso, pasa, get estado() { return { puesto, sombra, nacido: !!N, todo: N?.todo.gain.value, lluvia: N?.lluvia.gain.value, suceso } } };
})();
