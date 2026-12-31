/* ===== LO QUE SE OYE CUANDO NO PASA NADA =====
 Un fondo grave que nunca se calla (retumbo, viento y zumbido eléctrico, según el sitio) y, de vez en cuando, algo: un
 gemido de metal, un portazo lejos, pasos en el piso de arriba, una caja de música. Todo se calcula aquí, sin grabaciones.
 Quien dibuja llama a AMBIENTE.paso(dt, sitio, peligro) en cada fotograma; si deja de llamar, se apaga solo. */
window.AMBIENTE = (() => {
RECETAS.gota = sr => onda(sr, .5, pon => { pon(0, con(.09, t => .7 * Math.sin(6.283 * (1500 * t - 5200 * t * t)) * Math.exp(-t * 34))); pon(.05, con(.3, t => .3 * Math.sin(6.283 * (640 * t + 500 * t * t)) * Math.exp(-t * 17))) });
RECETAS.campana = sr => onda(sr, 5, pon => pon(0, metal([[98, .5, .7], [196.5, .34, .9], [235, .3, 1.1], [294, .22, 1.5], [392, .2, 1.9], [523, .1, 2.8], [787, .06, 4]], 5, .8)));
RECETAS.cajita = sr => onda(sr, 1.6, pon => pon(0, metal([[1046, .4, 4], [2098, .16, 7], [3170, .08, 11], [5240, .03, 20]], 1.6, .7)));
RECETAS.susurra = sr => onda(sr, 2.6, pon => { // sílabas de aire por dos formantes: parece que dicen algo
 let y1 = 0, v1 = 0, y2 = 0, v2 = 0; const silabas = Array.from({ length: 9 }, (_, i) => [i * .27 + Math.random() * .08, .1 + Math.random() * .14, 420 + Math.random() * 520, 1300 + Math.random() * 1500]);
 pon(0, con(2.6, (t, r) => { const s = silabas.findLast(q => t >= q[0]) || silabas[0], u = (t - s[0]) / s[1], e = u < 1 && u > 0 ? Math.sin(Math.PI * u) : 0, n = Math.random() * 2 - 1, paso = (f, q, y, v) => { const w = 6.283 * f / r; v += w * (n * .5 - y - v * q); return [y + w * v, v] }; [y1, v1] = paso(s[2], .16, y1, v1); [y2, v2] = paso(s[3], .1, y2, v2); return (v1 * .5 + v2 * .7) * e * .5 })) });

/* cuánto suena cada fondo en cada sitio: [retumbo, viento, zumbido] y lo que puede pasar */
const SITIOS = {
 escuela: [.8, .35, .8, ['pasosArriba', 'gemido', 'cajita', 'rasca', 'golpe', 'susurra']], hotel: [.9, .3, .5, ['pasosArriba', 'cajita', 'golpe', 'susurra', 'respira', 'gemido']],
 tunel: [1.2, .9, 0, ['gota', 'gota', 'arrastra', 'gemido', 'susurra', 'rasca']], tecnico: [1.2, .3, 1, ['gota', 'gota', 'gemido', 'gemido', 'golpe', 'rasca']],
 ruina: [1, .8, .2, ['gota', 'gemido', 'arrastra', 'golpe', 'susurra']], servicio: [.9, .25, 1.1, ['golpe', 'pasosArriba', 'radio', 'gemido', 'rasca']],
 comedor: [.9, .4, .3, ['pasosArriba', 'cajita', 'golpe', 'arrastra', 'rasca', 'gemido']], lavanderia: [1.1, .3, .5, ['gota', 'gota', 'gemido', 'susurra', 'respira']], almacen: [1, .5, .3, ['golpe', 'arrastra', 'rasca', 'gemido', 'pasosArriba']], generador: [1.5, .2, .6, ['gemido', 'gota', 'golpe']], ducto: [1.3, 1.1, 0, ['rasca', 'rasca', 'gemido', 'respira', 'golpe']],
 cementerio: [.7, 2.1, 0, ['campana', 'susurra', 'arrastra', 'gemido']], oficina: [.5, .2, .3, ['pasosArriba', 'gemido', 'golpe', 'rasca', 'gota']]
};
const DE_SALA = { 1: 'servicio', 2: 'escuela', 3: 'hotel', 4: 'tecnico', 5: 'cementerio', 6: 'tecnico', 7: 'ruina', 8: 'servicio', 9: 'ruina', 10: 'servicio', 11: 'tecnico', 12: 'servicio', O: 'oficina' };
let n = null, visto = 0, falta = 5, latido = 0, listas = 0;
function montar() {
 const t = audio.currentTime, g = v => { const q = audio.createGain(); q.gain.value = v; return q }, filtro = (tipo, f, q = 1) => { const x = audio.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; return x }, osc = (tipo, f) => { const o = audio.createOscillator(); o.type = tipo; o.frequency.value = f; o.start(t); return o };
 const lento = (donde, f, cuanto) => { const o = osc('sine', f), k = g(cuanto); o.connect(k).connect(donde) };
 n = { hondo: g(0), viento: g(0), luz: g(0) }; for (const k in n) n[k].connect(salida());
 const pasa = filtro('lowpass', 150, 3); for (const [tipo, f, v] of [['sine', 36.7, .5], ['sine', 38.4, .45], ['sawtooth', 55.3, .16], ['sawtooth', 82.1, .07]]) { const k = g(v); osc(tipo, f).connect(k).connect(pasa) } const vaiven = g(.75); lento(vaiven.gain, .07, .25); lento(pasa.frequency, .05, 55); pasa.connect(vaiven).connect(n.hondo);
 const b = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < d.length; i++) { y += .08 * (Math.random() * 2 - 1 - y); d[i] = y * 3 } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[d.length - 4000 + i] * (1 - k) } // sin salto al repetirse
 const s = audio.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 5 - 4000 / audio.sampleRate; const f1 = filtro('bandpass', 330, 2.2), f2 = filtro('bandpass', 720, 5), k2 = g(.35), racha = g(.6); lento(f1.frequency, .09, 150); lento(f2.frequency, .13, 260); lento(racha.gain, .11, .4); s.connect(f1).connect(racha); s.connect(f2).connect(k2).connect(racha); racha.connect(n.viento); s.start(t);
 const alto = filtro('bandpass', 1500, .8), z = g(.5); osc('sawtooth', 100).connect(alto); osc('square', 50.4).connect(z).connect(alto); lento(alto.frequency, .4, 300); alto.connect(n.luz);
}
const lejos = (nombre, v, pan, h = 1) => tocar(nombre, v, pan, 0, h);
const PASA = {
 gemido: p => lejos('gemido', .16, p), golpe: p => { lejos('portazo', .1, p, 1.1); MUNDO.parpadeo = .5 }, gota: p => { for (let i = 0; i < 1 + Math.random() * 3; i++) tocar('gota', .1 + Math.random() * .08, p, i * (.5 + Math.random() * .5), .8) }, arrastra: p => lejos('arrastra', .13, p, .7), rasca: p => lejos('rasca', .09, p, .5), campana: p => lejos('campana', .12, p * .5, .8), susurra: p => { tocar('susurra', .1, p, 0, .35); if (Math.random() < .4) tocar('susurra', .07, -p, 1.4, .35) },
 cajita: p => { const e = [0, 3, 7, 8, 7, 3, 2, 0], desde = Math.random() * 3 | 0; for (let i = 0; i < 5; i++) { const s = audio.createBufferSource(), a = audio.createGain(), h = audio.createGain(); s.buffer = muestra('cajita'); s.playbackRate.value = .5 * 2 ** (e[i + desde] / 12) * (1 - i * .012); a.gain.value = .035; h.gain.value = 1; s.connect(a).connect(salida(p)); a.connect(h).connect(eco()); s.start(audio.currentTime + i * (.42 + i * .05)) } }, // una caja de música a la que se le acaba la cuerda
 pasosArriba: p => { const k = 4 + Math.random() * 4 | 0; for (let i = 0; i < k; i++) setTimeout(() => { if (audio && performance.now() - visto < 400) { tocar('pisa_arriba', .26, p + i * .08 * -Math.sign(p), 0, .35) } }, i * 620) },
 respira: p => { soplo(1.2, 320, 780, .1, p); setTimeout(() => { if (audio && performance.now() - visto < 400) soplo(1.5, 620, 210, .13, p) }, 1450) },
 radio: p => { soplo(.5, 1900, 2600, .08, p); for (let i = 0; i < 5; i++) setTimeout(() => { if (audio && performance.now() - visto < 400) { son('square', 420 + (i * 137 % 5) * 90, 400 + (i * 137 % 5) * 90, .12, .02, p); soplo(.22, 1500, 1700, .05, p) } }, 350 + i * 260) }
};
function paso(dt, sitio, peligro = 0) { // sitio: tema de un pasillo o número de sala
 if (!audio || audio.state !== 'running') return; if (!n) montar(); visto = performance.now();
 const [hondo, viento, luz, cosas] = SITIOS[DE_SALA[sitio] || sitio] || SITIOS.servicio, k = Math.min(1, dt * .8), va = (q, v) => q.gain.value += (v - q.gain.value) * k;
 va(n.hondo, .085 * hondo * (1 + peligro * .5)); va(n.viento, .075 * viento); va(n.luz, .0045 * luz * (Math.sin(visto / 900) * Math.sin(visto / 370) > .7 ? .2 : 1));
 if (listas < 7) { muestra(['gota', 'rasca', 'gemido', 'susurra', 'arrastra', 'cajita', 'campana'][listas++]); return } // una por fotograma, para no dar tirones
 if ((falta -= dt) <= 0) { falta = 5 + Math.random() * 10; PASA[azar(cosas)]((Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .5)) }
 if (peligro > 0 && (latido -= dt) <= 0) { latido = 1.15 - peligro * .5; son('sine', 58, 36, .15, .2 + peligro * .3); setTimeout(() => audio && son('sine', 50, 32, .17, .14 + peligro * .22), 190) }
}
setInterval(() => { if (n && performance.now() - visto > 400) for (const k in n) n[k].gain.value *= .55 }, 120);
return { paso, PASA, get n() { return n } };
})();
