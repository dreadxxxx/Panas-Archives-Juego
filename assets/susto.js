/* ===== EL SUSTO =====
 Cuando te cogen en una noche normal: un segundo escaso. La cara entra borrosa desde un borde, da cabezazos, se te echa encima hasta llenar la pantalla, se queda clavada y se corta la señal.
 Lo primero es volver la cabeza hacia la puerta por la que ha entrado, y por ese lado se te echa encima, sin esperar en el hueco. Ethan no usa puertas: llega con el humo, así que la cabeza va al techo. En ningún caso hay mesa de por medio, así que ni el cuerpo ni los brazos la pueden atravesar.
 GOLPES: los momentos de cada uno. [segundo, x, y (en medias pantallas; 0,0 es el centro), metros de alto que se ven, ladeo, giro, cabeceo, boca]. Entre uno y otro sale de golpe y frena.
 Están escritos para la puerta izquierda (el hueco queda a la derecha de la vista, x > 0); en la derecha, al revés.
 El borrón es de verdad: cada fotograma suma varios instantes seguidos, como una cámara con el obturador abierto.
 Los gritos: susto_<nombre>.mp3 y susto_corte.mp3 son de otro juego y no van al repositorio; donde faltan, los hace chillido(). */
window.SUSTO = (() => {
const PI = Math.PI, sin = Math.sin, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const VUELVE = .13, LLEGA = .08, CLAVA = .82, CORTA = .97, NIEVE = .62, DURA = CORTA + NIEVE + .3; // cuándo se clava, cuándo se corta, cuánto dura la nieve, y el negro del final
const GOLPES = {
 Nikolas: [[.05, 2.4, -.6, .95, -.7, -.6, .3, 0], [.18, .1, .2, .95, -.1, 0, -.35, .5], [.26, .4, -.1, .74, -.5, .55, 0, 1.3], [.37, -.35, .1, .68, .42, -.6, .15, .3], [.48, .22, 0, .56, -.3, .4, -.1, 1.4], [.6, -.1, -.05, .5, .26, -.25, .1, .4], [.76, 0, .05, .245, .12, 0, -.05, 1.5]], // se asoma por un lado, de abajo arriba, y castañetea
 Claudenso: [[.05, 2.7, -.5, .8, -1.1, -.9, 0, .6], [.19, -.3, .05, .74, .5, .5, 0, .3], [.28, .45, .1, .62, -.65, -.5, .1, 1.4], [.36, .3, 0, .6, .75, -.3, 0, .5], [.46, -.3, -.1, .55, -.7, .4, 0, 1.4], [.56, -.1, .05, .48, .55, 0, .15, .4], [.74, 0, .08, .265, -.34, 0, 0, 1.6]], // entra de lado, con la cabeza suelta como la de un muñeco
 Ethan: [[.05, 0, 3, .95, PI, 0, 0, 0], [.18, 0, .3, .8, PI, .1, 0, .3], [.32, .05, .05, .72, PI + .16, -.2, 0, .8], [.47, -.05, 0, .62, PI - .2, .25, 0, 1], [.58, 0, -.05, .52, PI + .12, -.15, .05, .3], [.76, 0, -.1, .235, PI - .1, 0, -.05, 1.5]], // sale del humo, cae del techo cabeza abajo y se te echa encima así, del revés
 Lenningo: [[.05, 2.6, -1, .95, -.5, -.8, .3, .2], [.17, -.3, 0, .85, .2, .35, -.3, 1.2], [.25, 0, -.1, .5, -.1, 0, .35, 0], [.34, .3, .15, .85, -.3, -.4, -.3, 1.3], [.43, .1, -.05, .48, .15, .1, .35, 0], [.53, -.3, .15, .8, .35, .4, -.3, 1.3], [.62, 0, 0, .46, -.1, 0, .3, .1], [.77, 0, -.02, .33, .1, 0, -.05, 1.6]], // a picotazos
 Monika: [[.05, 2.5, -.1, 1.1, -.6, .3, 0, 0], [.18, .3, 0, 1, .4, .2, 0, 0], [.3, -.2, .05, .92, -.45, -.2, 0, .3], [.42, .2, 0, .84, .42, .15, 0, .5], [.52, -.1, .03, .76, -.4, 0, 0, .7], [.62, -.05, 0, .68, .3, 0, 0, .8], [.76, 0, .02, .43, .13, 0, 0, 1.15]], // entra torciendo la cabeza a sacudidas
 Nikelu: [[.05, 2.3, -.4, 1.1, -.3, -.6, .2, 0], [.2, 0, 0, .8, .1, 0, .25, 0], [.33, 0, .1, .5, -.12, 0, .5, 0], [.44, -.1, .15, .8, .15, -.25, -.3, .8], [.55, .05, -.05, .46, -.2, .1, .5, .2], [.64, 0, .1, .6, .1, 0, -.25, 1], [.78, 0, .1, .235, -.08, 0, 0, 2.6]], // corre hacia ti y te da dos cabezazos
};
/* sin corriente: el mismo susto, igual de directo, a oscuras y con la linterna fallando. calma: sin parpadeos */
const TENUE = { Nikolas: .1, Claudenso: .09, Lenningo: .13, Nikelu: .17, Ethan: .28, Monika: .36 }; // sin corriente ellos también quedan en penumbra, para que no resalten sobre lo negro
const deEl = f => f.luz * (f.apagon ? TENUE[f.a.nombre] : 1);
const linternazo = t => t >= CLAVA - .08 ? 1 : calma ? .6 : [1, .85, .04, .9, .05, 1, .7, .04][(t * 17 | 0) % 8];

const ABRE = { Nikolas: .72, Claudenso: .62, Ethan: .7, Lenningo: 1, Nikelu: .66 }; // hasta dónde abre cada mandíbula sin meterse en el cuello
const ladoDe = a => a.tipo === 'humo' ? 'T' : [a.va, a.por, a.lado, a.roto, a.ruta?.[a.i]].find(l => l === 'I' || l === 'D') || (a.tipo === 'chica' ? 'D' : 'I'); // T: por el techo, con el humo
function momento(n, t, m = 1) { // dónde está la cara en el segundo t. m: 1 por la izquierda, -1 por la derecha
 t = (t - LLEGA) * 1.16; const G = GOLPES[n] || GOLPES.Nikolas; let i = 0; while (i < G.length - 1 && t > G[i + 1][0]) i++;
 const a = G[i], b = G[Math.min(i + 1, G.length - 1)], u = b === a ? 1 : lim((t - a[0]) / (b[0] - a[0])), k = 1 - (1 - u) ** 2.4, q = a.map((v, j) => v + (b[j] - v) * k), T = lim(((CLAVA - LLEGA) * 1.1 - t) / .2) * (calma ? .25 : 1);
 q[1] += sin(t * 131) * .035 * T; q[2] += sin(t * 113 + 1) * .035 * T; q[4] += sin(t * 97) * .07 * T; q[5] += sin(t * 83 + 2) * .13 * T; q[3] *= 1 - .1 * lim((t - .78) / .4); // y sigue viniendo, muy despacio
 return { x: q[1] * m, y: q[2], alto: q[3], ladeo: q[4] * m, giro: q[5] * m, cabeceo: q[6], boca: q[7] };
}
/* la cabeza, el cuello, el pecho y los brazos van cada uno a lo suyo: sin esto el cuerpo entero se movía como un cartón.
 En segundos del susto; [cabeceo, giro, ladeo] de cabeza y de pecho, y lo que se agitan los brazos */
const salta = (t, d, s) => { const n = Math.floor(t / d), h = k => { const v = sin((k + s) * 127.1) * 43758.5453; return (v - Math.floor(v)) * 2 - 1 }, u = lim((t / d - n) * 2.6); return h(n - 1) + (h(n) - h(n - 1)) * (1 - (1 - u) ** 3) }; // de una postura a otra, de golpe, y se para
const SUELTA = {
 Nikolas: t => ({ c: [.16 * salta(t, .085, 3), .42 * salta(t, .11, 1), .34 * salta(t, .085, 7)], p: [0, .14 * salta(t, .17, 2), .08 * salta(t, .17, 5)], b: .3 * salta(t, .11, 9) }), // a tirones, como huesos mal atados
 Claudenso: t => ({ c: [.07 * sin(t * 13 + 1), .1 * sin(t * 9), .14 * sin(t * 11)], p: [0, .02 * sin(t * 9 - 1), 0], b: 0 }), // el cuerpo, casi quieto: solo ladea la cabeza
 Ethan: t => ({ c: [.07 * sin(t * 11), .13 * sin(t * 8 + .6), .12 * sin(t * 10 + 2)], p: [0, .02 * sin(t * 8 - .6), 0], b: 0 }), // cuelga firme: solo mueve la cabeza
 Lenningo: t => ({ c: [.12 * salta(t, .09, 4), .3 * salta(t, .13, 6), .36 * salta(t, .1, 2)], p: [.1 * sin(t * 30), .08 * salta(t, .13, 8), 0], b: .34 * sin(t * 31) }), // como un pájaro: ladea la cabeza a golpes y bate los brazos
 Nikelu: t => ({ c: [.16 * sin(t * 21), .3 * sin(t * 12 + 2), .18 * sin(t * 16)], p: [.1 * sin(t * 21 - 1), .15 * sin(t * 12 + 1), .07 * sin(t * 16 - 1)], b: .26 * sin(t * 18) }), // pesado: arrastra los hombros detrás de la cabeza
};
const QUIETO = { Claudenso: .3, Ethan: .25 }, CUELGA = { Ethan: PI }; // cuánto acompaña el cuerpo a los cabezazos; lo demás lo ladea el cuello. Los otros, enteros. CUELGA: quien está cabeza abajo
function mueve(p, n, t, q) {
 const f = SUELTA[n]; if (!f) return; const s = f(t), k = (.3 + .7 * lim((CLAVA - .04 - t) / .16)) * (calma ? .3 : 1), mas = (h, i, v) => { const a = p[h] ? [...p[h]] : [0, 0, 0]; a[i] = (a[i] || 0) + v; p[h] = a };
 const ya = momento(n, t), antes = momento(n, t - .05), tira = Math.max(-.35, Math.min(.35, (antes.giro - ya.giro) * .5)), cae = Math.max(-.3, Math.min(.3, (antes.ladeo - ya.ladeo) * .35)); // y además llega tarde: el cuerpo gira y la cabeza lo sigue
 if (QUIETO[n]) { const r = 1 - QUIETO[n]; for (const [i, v] of [[1, q.giro * r], [2, (q.ladeo - (CUELGA[n] || 0)) * r]]) { mas('cuello', i, v * .4); mas('craneo', i, v * .6) } }
 for (let i = 0; i < 3; i++) { const extra = QUIETO[n] ? 0 : i === 1 ? tira : i === 2 ? cae : 0; mas('craneo', i, (s.c[i] * .62 + extra) * k); mas('cuello', i, s.c[i] * .38 * k); mas('torax', i, s.p[i] * k) }
 mas('craneo', 0, -s.p[0] * k); for (const [h, v] of [['brazoI', 1], ['brazoD', -1], ['antebrazoI', -.7], ['antebrazoD', .7]]) if (p[h]) mas(h, 0, s.b * v * k + (s.abre && /^brazo/.test(h) ? s.abre * k : 0));
 p.mandibula[0] = Math.max(0, Math.min((ABRE[n] || .65) + .04, p.mandibula[0] * (1 + .12 * sin(t * 47) * k)));
}
function postura(n, t, q) { // las garras del ataque, con la cara siempre de frente y la boca donde toque
 const p = { ...POSES[n].ataque(t * .35 + 2, 1) }, v = h => p[h]?.[0] || 0;
 p.craneo = [-(v('lumbar') + v('torax') + v('cuello')) + q.cabeceo, 0, 0]; p.mandibula = [Math.min(q.boca, ABRE[n] || .65), 0, 0]; if (p.gorra) p.gorra = [-.1, 0, 0]; mueve(p, n, t, q); return p;
}

let suma = null, tapa = null;
function cara(f, t) { // el borrón: la media de varios instantes
 const n = f.a.nombre, L = O3D.lienzo, N = baja ? 2 : t > CLAVA ? 1 : 8, W = L.width, H = L.height; suma = suma || document.createElement('canvas'); if (suma.width !== W || suma.height !== H) { suma.width = W; suma.height = H }
 const x = suma.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 / N;
 for (let i = 0; i < N; i++) { const s = t - i / N * .036, q = momento(n, s, f.m), c = QUIETO[n] || 1, del = CUELGA[n] || 0; O3D.primerPlano(n, { ...q, ladeo: del + (q.ladeo - del) * c, giro: q.giro * c, t: s + 1, luz: deEl(f), humo: t > .84, pose: postura(n, s, q) }); x.drawImage(L, 0, 0) }
 x.globalAlpha = 1; g.drawImage(suma, 0, 0, 640, 360);
}
/* Monika ya está dibujada con la boca abierta: se parte por lo negro, entre sus dientes y su lengua, y la mandíbula del dibujo baja entera. Medidas en píxeles de su dibujo (344 x 900) */
let deMonika = null;
function bocaMonika(m, abre) {
 const c = deMonika = deMonika || Object.assign(document.createElement('canvas'), { width: m.width, height: m.height }), x = c.getContext('2d'), e = m.width / 344, A = 24 * abre * e; x.clearRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0); if (A < .5) return c;
 for (let p = 101; p < 167; p++) { const u = (p + .5 - 134) / 23, a = Math.abs(u), corte = (188 + 10 * Math.max(0, 1 - u * u)) * e, barbilla = (218 - 12 * ((p - 134) / 26) ** 2) * e, D = A * (.5 + .5 * Math.cos(PI * lim(a / 1.42))), hueco = a < 1 ? Math.min(D, A * Math.sqrt(1 - u * u)) : 0; if (barbilla - corte < 2) continue;
  if (hueco > 0) { x.fillStyle = '#0b0405'; x.fillRect(p * e, corte - 1, e + .6, hueco + 2) } x.drawImage(m, p * e, corte, e, barbilla - corte, p * e, corte + hueco, e + .6, barbilla + D - corte - hueco) }
 return c;
}
function dibujo(f, t) { // sin 3D: su ilustración, con los mismos golpes
 const n = f.a.nombre, m = IMG[TODOS.findIndex(q => q.nombre === n)], r = RASGOS[n], N = baja ? 2 : t > CLAVA ? 1 : 8; if (!lista(m)) return;
 const b = Math.max(0, momento(n, t, f.m).boca), c = n === 'Monika' ? bocaMonika(m, b) : fauces(m, n, b, t, 0); suma = suma || document.createElement('canvas'); const AN = 1280 + Math.round(BANDA * 2) * 2; if (suma.width !== AN || suma.height !== 720) { suma.width = AN; suma.height = 720 }
 const x = suma.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, AN, 720); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 / N;
 for (let i = 0; i < N; i++) { const q = momento(n, t - i / N * .036, f.m), z = 720 / q.alto * 1.75 / m.height; x.setTransform(1, 0, 0, 1, AN / 2 + q.x * 360, 360 - q.y * 360); x.rotate(q.ladeo); x.scale(z * Math.cos(q.giro), z); x.drawImage(c, -r.cara[0] * m.width, -r.cara[1] * m.height); if (f.apagon && n === 'Monika') f.ojos = x.getTransform() }
 x.globalAlpha = 1; g.save(); g.filter = 'brightness(' + (.62 + .3 * lim(t / .6)) * deEl(f) + ') contrast(1.12) saturate(.8)'; g.drawImage(suma, 0, 0, 640, 360); g.restore();
 if (f.ojos) { const T = f.ojos, e = m.width / 344; f.ojos = null; g.save(); g.globalCompositeOperation = 'lighter'; for (const [a, b] of [[104.5, 157], [158.5, 154.5]]) { const X = a * e - r.cara[0] * m.width, Y = b * e - r.cara[1] * m.height, px = (T.a * X + T.c * Y + T.e) / 2 - BANDA, py = (T.b * X + T.d * Y + T.f) / 2, R_ = Math.max(1.6, Math.hypot(T.c, T.d) * 2.1 * e), d = g.createRadialGradient(px, py, 0, px, py, R_ * 2); d.addColorStop(0, '#9dffb0'); d.addColorStop(.35, 'rgba(40,190,80,.8)'); d.addColorStop(1, 'rgba(0,60,20,0)'); g.fillStyle = d; g.fillRect(px - R_ * 2, py - R_ * 2, R_ * 4, R_ * 4) } g.restore() } // a oscuras solo le brillan los ojos
}
const copia = c => { const k = Object.assign(document.createElement('canvas'), { width: 960, height: 540 }); k.getContext('2d').drawImage(c, 0, 0, 960, 540); return k };
const plano = f => f.techo ? { x: 0, y: 1.32, z: .3, yaw: 0, alza: .9, f: .6 } : { x: -f.m, y: 1.32, z: .05, yaw: .83 * f.m, alza: -.04, f: .65, apunta: [-2.2 * f.m, .95, -2.8] };
function empieza(f) { // lo que se estaba viendo, y la puerta por la que entra vista desde un paso atrás, sin la mesa en medio
 const l = ladoDe(f.a); f.techo = l === 'T'; f.apagon = sinCorriente(); f.luz = 1; f.m = l === 'D' ? -1 : 1; f.antes = copia($('c')); if (!O3D) return void (f.sala = lista(FONDO.office) ? copia(FONDO.office) : f.antes);
 const e = estado(); e.apagado = f.apagon; e.sacude = 0; e.panas = []; e.bateria = 100; e.encendida = !f.techo && !f.apagon;
  e.plano = plano(f); /* la mesa queda fuera */ O3D.dibuja(e); O3D.dibuja(e); f.sala = copia(O3D.lienzo); // dos veces: la primera arrastra la vista anterior
}
function fondo(f, t) { // vuelve la cabeza de golpe, y luego la oficina a oscuras y dando tumbos
 const A = 320 + BANDA, v = lim(t / VUELVE), gira = u => 1 - (1 - lim(u / VUELVE)) ** 2, k = calma ? .2 : 1, z = 1.06 + .1 * lim(t / CLAVA), s = lim((CLAVA - t) / .3) * k; g.save(); g.translate(320 + sin(t * 71) * 9 * s, 180 + sin(t * 59 + 1) * 8 * s); g.rotate(sin(t * 43) * .02 * s); g.scale(z, z);
 g.filter = 'brightness(' + (2.3 - .8 * lim(t / .7)) * (f.apagon ? .3 : 1) * (v < 1 ? .5 + .5 * v : 1) + ')'; if (v < 1) for (let i = 0; i < 6; i++) { const u = gira(t - i / 6 * .036), X = f.techo ? 0 : 2 * A * f.m, Y = f.techo ? 360 : 0; g.globalAlpha = 1 / (i + 1); g.drawImage(f.antes, -A + X * u, -180 + Y * u, 2 * A, 360); g.drawImage(f.sala, -A - X * (1 - u), -180 - Y * (1 - u), 2 * A + 1, 361) }
 else g.drawImage(f.sala, -A, -180, 2 * A, 360); g.filter = 'none'; g.restore(); g.globalAlpha = 1; if (f.techo) humo(t, .5);
}
function haz(f, t) { // lo único que alumbra es la linterna: un redondel hacia donde está él, y el resto a oscuras
 const q = t < LLEGA + .05 ? { x: f.techo ? 0 : .72 * f.m, y: 0 } : momento(f.a.nombre, t, f.m), x = 320 + q.x * 150, y = 180 - q.y * 120, d = g.createRadialGradient(x, y, 30, x, y, 270); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.94)'); g.fillStyle = d; g.fillRect(0, 0, 640, 360);
}
function humo(t, k) { // el de Ethan, rodando por el techo
 g.save(); for (let i = 0; i < 9; i++) { const x = 320 + sin(i * 2.4 + t * 1.3) * 300, y = 40 + sin(i * 1.7) * 90 + t * 60, r = 110 + 40 * sin(i * 3.1), d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(92,86,74,' + .42 * k + ')'); d.addColorStop(1, 'rgba(92,86,74,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2) } g.restore();
}
function nieve(t) { // se ha cortado la señal
 const k = lim(1 - t / NIEVE); tapa = tapa || Object.assign(document.createElement('canvas'), { width: 160, height: 270 }); const x = tapa.getContext('2d'), d = x.createImageData(160, 270), V = calma ? 34 : 105;
 for (let y = 0, i = 0; y < 270; y++) { const fila = .45 + .55 * Math.random(); for (let c = 0; c < 160; c++, i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * V * fila; d.data[i + 3] = 255 } }
 x.putImageData(d, 0, 0); g.globalAlpha = k ** .6; g.drawImage(tapa, 0, 0, 640, 360); g.globalAlpha = 1;
 if (!calma) { const y = (t * 900) % 460 - 50; R('rgba(0,0,0,.5)', 0, y, 640, 34) } vineta(.92);
}
function pinta(f) {
 const t = f.dura - f.t; if (!f.sala) empieza(f); if (f.apagon) f.luz = linternazo(t); R('#000', 0, 0, 640, 360); if (t >= CORTA + NIEVE) return; if (t >= CORTA) { if (!f.cortado) { f.cortado = 1; suena('corte') } return nieve(t - CORTA) }
 if (!f.grita && t >= Math.max(.1, CORTA - dura(f.a.nombre))) { f.grita = 1; suena(f.a.nombre) } // el grito acaba justo en el corte
 fondo(f, t); if (f.apagon) haz(f, t); if (t > LLEGA + .05) (O3D && window.MODELOS?.[f.a.nombre] ? cara : dibujo)(f, t); if (!calma && t < .5) rasgar(0, 0, 640, 360, 5, 16); vineta(.55); grano(.07);
}

/* ---------- lo que suena ---------- */
const GRABADO = {}, NOMBRES = ['Nikolas', 'Claudenso', 'Ethan', 'Lenningo', 'Nikelu', 'Monika', 'corte'], AGUDO = 1.2; // Monika no tiene grabación: lleva la de Claudenso, más aguda
const PROPIO = {}; // los nuestros, hechos con tools/componer_gritos.py. Van por el motor de sonido: en iPhone un <audio> suelto no siempre arranca ni respeta el volumen
async function propio(n) { try { const k = 'propia_susto_' + n.toLowerCase(), b = await (await fetch(window.CANCIONES?.[k] || 'assets/sonidos/' + k + '.mp3')).arrayBuffer(), C = window.OfflineAudioContext || window.webkitOfflineAudioContext; PROPIO[n] = await new Promise((si, no) => new C(1, 1, 44100).decodeAudioData(b, si, no)) } catch { } } // si falla queda el chillido de siempre
if (!ES_WEB) for (const n of NOMBRES) { const k = 'susto_' + (n === 'Monika' ? 'claudenso' : n.toLowerCase()), a = new Audio(window.CANCIONES?.[k] || 'assets/sonidos/' + k + '.mp3'); a.preload = 'auto'; if (n === 'Monika') { a.preservesPitch = false; a.defaultPlaybackRate = a.playbackRate = AGUDO } a.addEventListener('canplaythrough', () => GRABADO[n] = a, { once: true }); a.addEventListener('error', () => propio(n), { once: true }) } else NOMBRES.forEach(propio);
const LARGO = .87, HECHO = {}, VOZ = { Nikolas: [820, 2300, 38, .5], Claudenso: [1150, 1900, 61, .3], Ethan: [430, 2900, 27, .9], Lenningo: [1500, 3300, 74, .35], Nikelu: [360, 1300, 45, .6], Monika: [1320, 2600, 52, .25] }; // tono, por dónde chirría, cuánto raspa y cuánto aire lleva
function chillido(n) { // un golpe grave que no afloja y, encima, una garganta que se rompe
 if (HECHO[n]) return HECHO[n]; const sr = audio.sampleRate, corte = n === 'corte', D = corte ? 2.6 : LARGO, b = audio.createBuffer(1, Math.ceil(sr * D), sr), x = b.getChannelData(0), [f0, fc, ras, aire] = VOZ[n] || VOZ.Nikolas; let fa = 0, fg = 0, l = 0, bp = 0, l2 = 0, b2 = 0, az = 0, m = 0;
 for (let i = 0; i < x.length; i++) { const t = i / sr, r = Math.random() * 2 - 1; if (i % 180 === 0) az = Math.random() * 2 - 1;
  if (corte) { const F = 2 * sin(PI * 1700 / sr); l += F * bp; bp += F * (r - l - .7 * bp); x[i] = (bp + r * .12) * Math.min(1, t * 200) * Math.exp(-t * 1.9); m = Math.max(m, Math.abs(x[i])); continue }
  const e = Math.min(1, t * 70) * Math.min(1, (D - t) * 60), sube = 1 + .55 * Math.min(1, t * 6) - .3 * t; fa += f0 * sube * (1 + .16 * sin(2 * PI * ras * t) + .1 * az) / sr; fg += (47 + 10 * Math.exp(-t * 9)) / sr;
  const garganta = Math.tanh(5 * (sin(2 * PI * fa) + .7 * sin(2 * PI * fa * 1.506) + aire * r)), F = 2 * sin(PI * fc * (1 + .25 * sin(t * 19)) / sr), F2 = 2 * sin(PI * fc * .42 / sr); l += F * bp; bp += F * (garganta - l - .28 * bp); l2 += F2 * b2; b2 += F2 * (garganta - l2 - .4 * b2);
  x[i] = Math.tanh((.75 * Math.tanh(2.4 * sin(2 * PI * fg)) + .5 * bp + .45 * b2 + .1 * garganta) * 1.5) * e; m = Math.max(m, Math.abs(x[i])) }
 for (let i = 0; i < x.length; i++) x[i] *= .95 / m; return HECHO[n] = b;
}
const FUERZA = .8, MAS = { Nikelu: .85, Monika: .85, corte: .44 }; // el volumen del susto; las grabaciones de Nikelu y Monika van algo más altas
const dura = n => (GRABADO[n]?.duration || PROPIO[n]?.duration || LARGO) / (n === 'Monika' && GRABADO[n] ? AGUDO : 1);
function suena(n) {
 const a = GRABADO[n]; if (a) { a.pause(); a.currentTime = 0; a.volume = Math.min(1, volumen * (MAS[n] || FUERZA)); a.play().catch(() => {}); return }
 if (!audio) return; const s = audio.createBufferSource(), v = audio.createGain(), p = PROPIO[n]; suena.s = s;
 if (p) { s.buffer = p; v.gain.value = volumen * (n === 'Monika' ? 1 : n === 'corte' ? MAS.corte : FUERZA); s.connect(v).connect(audio.destination); s.start(); return }
 s.buffer = chillido(n); v.gain.value = n === 'corte' ? .9 : .55; s.connect(v).connect(salida()); s.start();
}

function ensaya(p, apagon = p.nombre === 'Lenningo') { // para la ficha: el mismo susto, fuera de la noche. Lenningo solo te coge sin corriente, así que el suyo es a oscuras
 const f = { a: { nombre: p.nombre, tipo: p.tipo, va: /^(Claudenso|Nikolas)$/.test(p.nombre) ? 'D' : 'I' }, t: DURA, dura: DURA, apagon, luz: 1 }, l = ladoDe(f.a); f.techo = l === 'T'; f.m = l === 'D' ? -1 : 1;
 if (O3D) { const d = { I: 0, D: 0 }, e = { t: 9, calor: 0, aire: false, trucos: null, golpe: 0, apagado: apagon, hora: 2, noche: 1, energia: apagon ? 0 : 60, uso: 1, peligro: 0, panas: [], golpea: d, p: d, cerrada: {}, rota: {}, palanca: d, cambios: [], luz: {}, bateria: 100, encendida: !f.techo && !apagon, sensor: false, bateriaSensor: 100, sacude: 0, mira: [0, 0], foco: [320, 180], oscuro: false, movimiento: false, plano: { x: 0, y: 1.32, z: .1, yaw: 0, alza: 0, f: .65 } }; O3D.dibuja(e); O3D.dibuja(e); f.antes = copia(O3D.lienzo); e.plano = plano(f); O3D.dibuja(e); O3D.dibuja(e); f.sala = copia(O3D.lienzo) }
 else f.sala = f.antes = copia(lista(FONDO.office) ? FONDO.office : $('c'));
 return f;
}
const calla = () => { for (const k in GRABADO) GRABADO[k].pause(); suena.s?.stop(); suena.s = null };
return { ensaya, calla, DURA, CORTA, dura, ladoDe, pinta, suena, chillido, bocaMonika };
})();
