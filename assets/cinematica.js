/* ===== LA CINEMÁTICA DE LA NOCHE SECRETA, SU CANCIÓN Y LA MÚSICA DE VICTORIA =====
 16 segundos dibujados en vivo con el motor del juego. Todo (imagen, sonidos y personajes) sale de un solo reloj, `c`,
 en segundos reales: dura lo mismo a cualquier velocidad de fotogramas. Mientras dura, S.cine es cierto y la noche espera.
 La canción empieza con ella y sigue hasta las 6; penthouse.mp3 y victoria.mp3 tienen derechos y no van al repositorio: si faltan, suenan propia_secreta y propia_victoria. */
window.CINE = (() => {
const DURA = 16, FUNDE = 10, VOL = .3, NOCHE = .8, VICTORIA = .29, PASOS = .7, { sin, cos, PI, min, max, hypot, atan2 } = Math; // FUNDE: segundos de noche que tarda en apagarse la canción
const suave = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x) }, tramo = (t, a, b) => suave((t - a) / (b - a)), mez = (a, b, k) => a + (b - a) * k, mezV = (a, b, k) => a.map((v, i) => mez(v, b[i], k));
let c = 0, antes = null, hechos = 0, puerta = null, ACT = null;

/* ---- los personajes: cada pie se queda clavado donde pisa y solo se mueve por el aire ---- */
const LEN = { x: -.1, z: 1.5, yaw: -.25 }, FIN = [2.35, 3.3]; // dónde espera Lenningo y dónde se para Nikelu
const gira = (x, z, a) => [x * cos(a) + z * sin(a), -x * sin(a) + z * cos(a)];
const curva = u => { const a = (1 - u) ** 2, b = 2 * u * (1 - u), d = u * u; return [a * 5.6 + b * 3.8 + d * FIN[0], a * 4.28 + b * 4.2 + d * FIN[1]] };
const marcha = q => { q = max(0, min(1, q)); const r = .2, v = 1 / (1 - r); return q < r ? v * q * q / (2 * r) : q > 1 - r ? 1 - v * (1 - q) ** 2 / (2 * r) : v * (q - r / 2) }; // arranca y frena sin tirones
const YAWN = atan2(LEN.x - FIN[0], LEN.z - FIN[1]), YAWL = YAWN + PI;
const raizN = t => { const u = marcha((t - 9.3) / 2.75), [x, z] = curva(u); return { x, z, yaw: mez(-PI / 2, YAWN, suave(u)) } };
const raizL = t => ({ x: LEN.x, z: LEN.z, yaw: mez(LEN.yaw, YAWL, tramo(t, 13, 14.35)) });
function pies(nombre, raiz, pasos, t, { alza, planta, punta, paso }) {
 const R = ACT.reposo[nombre], quieto = POSES[nombre].espera(0).pies, r = raiz(t), sale = {};
 for (const l of ['I', 'D']) {
  const s = l === 'I' ? -1 : 1, q = quieto[l], P = pasos[l];
  const pisa = (tt, f) => { const o = raiz(tt), [x, z] = gira(R[l][0] + f.x, R[l][1] + f.z, o.yaw); return [o.x + x, o.z + z, o.yaw + (f.yaw || 0)] };
  const sitio = k => k < 0 ? pisa(-9, q) : P[k + 1] && paso ? pisa((P[k][1] + P[k + 1][0]) / 2, { x: -s * -.05, z: 0, yaw: s * .14 }) : P[k + 1] ? pisa((P[k][1] + P[k + 1][0]) / 2, q) : pisa(99, q);
  let k = P.findLastIndex(p => t >= p[0]), aire = k >= 0 && t < P[k][1], w = sitio(aire ? k - 1 : k), y = 0, cab = 0;
  if (aire) { const u = (t - P[k][0]) / (P[k][1] - P[k][0]); w = mezV(w, sitio(k), suave(u)); y = sin(u * PI) * alza; cab = punta * (1 - suave(u * 1.5)) }
  else if (P[k + 1]) cab = punta * tramo(t, P[k + 1][0] - .2, P[k + 1][0]);
  y += sin(cab) * planta; const ade = planta * (1 - cos(cab)), [x, z] = gira(w[0] + sin(w[2]) * ade - r.x, w[1] + cos(w[2]) * ade - r.z, -r.yaw);
  sale[l] = { x: x - R[l][0], z: z - R[l][1], y, yaw: w[2] - r.yaw, cabeceo: cab, abre: q.abre || 0 };
 }
 return sale;
}
const PASOS_N = { I: [[9.3, 9.7], [10.2, 10.6], [11.1, 11.5], [11.88, 12.12]], D: [[9.75, 10.15], [10.65, 11.05], [11.5, 11.86]] }, PASOS_L = { I: [[13.7, 14.05]], D: [[13.1, 13.5], [14.1, 14.4]] };
function nikelu(t) {
 const r = raizN(t), anda = min(tramo(t, 9.25, 9.6), 1 - tramo(t, 11.75, 12.15)), w = ((t - 9.7) / .9 % 1 + 1) % 1;
 const p = mezPose(POSES.Nikelu.espera(t), POSES.Nikelu.andar(w / Math.sqrt(1.2), 1.2), anda), junta = 1 - .55 * (1 - tramo(t, 10.5, 11.2)); // cruza la puerta con los brazos pegados al cuerpo
 for (const l of ['I', 'D']) p['brazo' + l] = [p['brazo' + l][0], p['brazo' + l][1], p['brazo' + l][2] * junta];
 p.sube -= .035 * anda; p.pies = pies('Nikelu', raizN, PASOS_N, t, { alza: .06, planta: .2, punta: .5, paso: true });
 return { nombre: 'Nikelu', ...r, anim: 'espera', ojos: 4, gesto: { pose: p, cuanto: tramo(t, 10.9, 11.9) }, clave: 'cineN' };
}
function lenningo(t) {
 const p = { ...POSES.Lenningo.espera(t) }; if (t > 12.9) p.lado *= 1 - tramo(t, 12.9, 13.1) * .5;
 p.pies = pies('Lenningo', raizL, PASOS_L, t, { alza: .09, planta: .12, punta: .3 });
 return { nombre: 'Lenningo', ...raizL(t), anim: 'espera', gesto: { pose: p, cuanto: tramo(t, 12.25, 12.95) }, clave: 'cineL' };
}
function pareja(t) { // cada uno mira a los ojos del otro: se ajusta dos veces, porque al girar la cabeza los ojos se mueven
 const N = nikelu(t), L = lenningo(t), hacia = (q, p) => { const [x, z] = gira(p[0] - q.x, p[2] - q.z, -q.yaw); q.gesto.mira = [x, p[1], z] };
 let eN = [N.x, 1.6, N.z], eL = [L.x, 1.5, L.z];
 for (let i = 0; i < 3; i++) { hacia(N, eL); hacia(L, eN); eN = O3D.mirada(N, t).ojos; eL = O3D.mirada(L, t).ojos }
 hacia(N, eL); hacia(L, eN);
 return { N, L };
}
const reparto = id => id === 1 ? [pareja(c).L] : []; // lo que enseña la cámara de seguridad

/* ---- la pantalla del monitor ---- */
const tele = Object.assign(document.createElement('canvas'), { width: 512, height: 384 }), tx = tele.getContext('2d');
function pantallaTele() {
 const W = 512, H = 384; tx.globalAlpha = 1; tx.fillStyle = '#020303'; tx.fillRect(0, 0, W, H);
 const reflejo = a => { tx.save(); tx.globalCompositeOperation = 'screen'; tx.globalAlpha = a; const d = tx.createLinearGradient(60 + c * 9, 0, 330 + c * 9, H); d.addColorStop(0, '#000'); d.addColorStop(.38, '#1d2730'); d.addColorStop(.46, '#33424e'); d.addColorStop(.52, '#141b21'); d.addColorStop(1, '#000'); tx.fillStyle = d; tx.fillRect(0, 0, W, H); const e = tx.createRadialGradient(390 - c * 7, 80, 4, 390 - c * 7, 80, 70); e.addColorStop(0, '#46525a'); e.addColorStop(1, '#0000'); tx.fillStyle = e; tx.fillRect(0, 0, W, H); tx.restore() };
 const e = c - 2; if (e <= 0) return reflejo(.7);
 const abre = calma ? 1 : tramo(e, .16, .42), alto = max(3, H * abre), ancho = calma ? W : W * suave(e / .14);
 if (e > .16 || calma) { // la imagen, con el formato de la cámara
  tx.save(); tx.beginPath(); tx.rect(0, (H - alto) / 2, W, alto); tx.clip(); if (calma) tx.globalAlpha = suave(e / 1);
  tx.drawImage($('c'), 0, 0, $('c').width, $('c').height, 0, 48, W, 288);
  if (!calma) { tx.globalAlpha = max(0, 1 - tramo(e, .5, 1.15)); if (tx.globalAlpha) tx.drawImage(azar(RUIDO), 0, 0, W, H); tx.fillStyle = '#eafff4'; tx.globalAlpha = 1 - tramo(e, .2, .5); tx.fillRect(0, 0, W, H) }
  tx.restore(); tx.fillStyle = '#0003'; for (let y = (c * 30) % 4; y < H; y += 4) tx.fillRect(0, y, W, 1.5);
 }
 if (!calma && e < .3) { tx.globalAlpha = 1 - tramo(e, .16, .3); tx.fillStyle = '#f4fff9'; tx.fillRect((W - ancho) / 2, H / 2 - 3, ancho, 6); tx.globalAlpha = 1 }
 reflejo(.22 * (1 - tramo(c, 4, 5)));
}
const PANTALLA = [.4873, .953, -1.154], NORMAL = [-.3335, 0, .9427];
const mirar3 = (o, a, f) => { const x = a[0] - o[0], y = a[1] - o[1], z = a[2] - o[2]; return { x: o[0], y: o[1], z: o[2], yaw: atan2(-x, -z), alza: atan2(y, hypot(x, z)), f } };
function enOficina() {
 if (c >= 2) { S.t = c; S.cam = true; try { camara() } finally { S.t = 0; S.cam = false } } // la cámara 1, tal como se ve en el juego
 pantallaTele();
 const k = suave((c - 4) / 1.75), lento = c / 4 * (1 - k), d = mez(1.02 - .07 * lento, .232, k), o = PANTALLA.map((v, i) => v + NORMAL[i] * d);
 o[0] -= (.26 - .03 * lento) * (1 - k); o[1] += (.2 - .02 * lento) * (1 - k);
 const luz = c < 2 ? 0 : (calma ? suave((c - 2) / 1) : tramo(c, 2.05, 2.4) * (1 + .9 * (1 - tramo(c, 2.3, 3)) + (c < 3.2 ? (Math.random() - .5) * .35 : .03 * sin(c * 31))));
 O3D.dibuja({ ...estado(), t: c, apagado: true, encendida: false, panas: [], movimiento: false, mira: [0, 0], sacude: 0, golpe: 0, peligro: 0, plano: { ...mirar3(o, [PANTALLA[0] - .1 * (1 - k), PANTALLA[1] - .05 * (1 - k), PANTALLA[2]], .36 + .08 * (1 - k)), tele, brillo: [.1, .26, .17].map(v => v * luz) } });
 g.drawImage(O3D.lienzo, 0, 0, 640, 360);
 vineta(.6 * (1 - k)); grano(.05);
}

/* ---- dentro de la habitación ---- */
function enSala() {
 const { N, L } = pareja(c), v = puerta.v;
 v.p.ang = 1.72 * tramo(c, 8.45, 9.6) * puerta.lado; // se abre hacia el pasillo
 const o = c < 12 ? (() => { const k = tramo(c, 6, 12), q = tramo(c, 8.4, 11.6); return mirar3([mez(-2.75, -2.5, k), 1.5, mez(1.25, 1.35, k)], mezV([1.5, 1.12, 2.5], [2.6, 1.2, 3.1], q), mez(.5, .38, k)) })()
  : (() => { const k = tramo(c, 11.6, 16.4), mx = (LEN.x + FIN[0]) / 2, mz = (LEN.z + FIN[1]) / 2, a = YAWL - PI / 2, d = mez(2.6, 2.3, k); return mirar3([mx + sin(a) * d, 1.42, mz + cos(a) * d], [mx, 1.15, mz], .47) })();
 Object.assign(o, { mundo: MUNDO, giro: 0, encendida: id => id === 1, quienes: id => id === 1 ? c < 8.4 ? [L] : [L, N] : id === v.otro && c >= 8.4 ? [{ ...MUNDO.cruza(N, v), gesto: N.gesto, clave: 'cineN2' }] : [] });
 const pasillo = tramo(c, 8.5, 9.3), cerca2 = c < 12 ? tramo(c, 10, 11.2) : 1; // un poco de luz detrás de él para la silueta, y otra que lo recoge al entrar
 o.bruma = .025; o.aire = [.0045, 1.5, 1]; const P = MUNDO.cruza({ x: 6.9, z: 4.3, yaw: 0 }, v);
 o.focos = id => id === v.otro ? [{ x: P.x, y: 1.9, z: P.z, c: [9, 6.2, 3.8].map(q => q * pasillo) }] : id === 1 ? c < 12 ? [{ x: 2.2, y: 2.5, z: 3.9, c: [2.3, 2.4, 2.7].map(q => q * (.4 + cerca2)) }, { x: -1.6, y: 2.2, z: .3, c: [1.3, 1.4, 1.6] }] : [{ x: 1.2, y: 2.3, z: 4.1, c: [4, 4, 4.3] }, { x: 3.1, y: 2.3, z: 1.9, c: [3.4, 2.4, 1.7] }] : [];
 O3D.salaViva([], 1, c, LUZ[1], g, o);
 if (c > 8.6 && c < 12) { const e = O3D.mirada(N, c), [x, y, w] = O3D.enPantalla2(...e.ojos), r = min(9, 60 / w), a = tramo(c, 8.8, 9.3) * .8 * (1 - .6 * tramo(c, 10.4, 11.6)); g.save(); g.globalCompositeOperation = 'screen'; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(255,90,60,${a})`); d.addColorStop(.2, `rgba(255,30,15,${a * .5})`); d.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore() } // el ojo rojo
 vineta(.55); grano(.05);
}

/* ---- sonidos, cuando el reloj pasa por ellos ---- */
const pisaN = (t, f) => [t, () => { const r = raizN(t); SONIDO.paso(MUNDO.pisada(1, min(4, r.x), r.z), f * PASOS, .4) }];
const SUENA = [
 [2, () => { tocar('rele', .9, .25, 0, .4); son('sine', 60, 48, .3, .25, .2) }], [2.15, () => soplo(.9, 5200, 2600, calma ? .05 : .14, .2)],
 [5.75, () => soplo(.45, 6000, 1500, calma ? .05 : .22)], [8.45, () => SONIDO.puerta('madera', true, .48, .45)],
 pisaN(9.7, .6), pisaN(10.15, .75), pisaN(10.6, .9), pisaN(11.05, 1), pisaN(11.5, 1), pisaN(11.86, .9), pisaN(12.12, .7),
 [13.5, () => SONIDO.paso('loseta', .4 * PASOS, -.4)], [14.05, () => SONIDO.paso('loseta', .4 * PASOS, -.4)], [14.4, () => SONIDO.paso('loseta', .35 * PASOS, -.4)],
 [15, () => soplo(.75, 5000, 900, calma ? .05 : .25)], [15.6, () => tocar('rele', .7)]];
const estatica = a => { if (calma || a <= 0) return; if (baja) { for (let i = 0; i < 60; i++) R('rgba(200,215,208,' + Math.random() * a * .5 + ')', 0, Math.random() * 360, 640, 1 + Math.random() * 5) } else { g.globalAlpha = min(1, a); g.drawImage(azar(RUIDO), 0, 0, 640, 360); g.globalAlpha = 1 } rasgar(0, 0, 640, 360, 16 * a | 0, 70 * a) };
function dibuja() {
 R('#000', 0, 0, 640, 360);
 if (c < 6) enOficina(); else if (c < 15.6) enSala();
 if (calma) { const n = max(tramo(c, 5.7, 5.98) * (c < 6), (c >= 6) * (1 - tramo(c, 6, 6.35)), tramo(c, 15, 15.6)); if (n) R('rgba(0,0,0,' + n + ')', 0, 0, 640, 360) }
 else if (c < 6) estatica(tramo(c, 5.65, 5.95)); else if (c < 6.3) estatica(1 - tramo(c, 6, 6.3)); else if (c >= 15 && c < 15.6) estatica(.25 + .75 * tramo(c, 15, 15.55));
 if (c < 15.6) { g.globalAlpha = .4 * tramo(c, .8, 1.6); g.font = "11px 'Special Elite',monospace"; g.textAlign = 'right'; g.fillStyle = '#cfd6d0'; g.fillText((MOVIL ? 'Toca para saltar' : 'Tecla o clic: saltar'), 626, 348); g.textAlign = 'left'; g.globalAlpha = 1 }
}
/* la habitación, el pasillo de detrás de la puerta y los dos, dibujados una vez con la pantalla en negro: si no, se construyen al abrirse la puerta y la imagen se para medio segundo o más */
let listo = '';
function calienta() {
 const k = [baja, O3D.lienzo.width].join(); if (listo === k) return; listo = k;
 for (const t of [6, 9, 11, 13]) { c = t; try { enSala() } catch (e) { console.error('cinemática', e) } }
 g.getImageData(0, 0, 1, 1); R('#000', 0, 0, 640, 360); c = 0;
}
function empieza() {
 calla(); noche = pon('penthouse'); c = 0; antes = null; hechos = 0;
 if (!O3D || !MODELOS.Lenningo || !MODELOS.Nikelu || !window.MUNDO) { musica(); return }
 ACT = ACT || { reposo: { Lenningo: O3D.reposo('Lenningo'), Nikelu: O3D.reposo('Nikelu') } };
 const v = MUNDO.vanos(1).find(v => !v.p.rejilla && v.m.x > 4); puerta = { v, lado: v.desdeSala ? 1 : -1, ang: v.p.ang };
 calienta(); S.cine = true; $('salir').hidden = $('pila').hidden = $('quedar').hidden = true; $('c').style.cursor = 'default'; musica();
}
function cierra() { if (puerta) { puerta.v.p.ang = puerta.ang; puerta = null } }
function termina() { // la noche empieza a las 12 como cualquier otra
 cierra(); S.cine = false; S.t = 0; S.cam = false; S.sel = 1; S.ruido = 0; delete S.ultima; $('salir').hidden = false; $('c').style.cursor = ''; ui();
}
function paso() {
 const ya = performance.now(); if (S.pausa || document.hidden) { antes = null; return }
 if (antes != null) c += (ya - antes) / 1000; antes = ya;
 if (c >= DURA) return termina();
 while (hechos < SUENA.length && c >= SUENA[hechos][0]) { const [t, f] = SUENA[hechos++]; if (audio && c - t < .4) f() }
 dibuja();
}

/* ---- la canción: del segundo 0 de la cinemática a las 6, y la de victoria ---- */
let noche = null, otra = null, gana = null, nivel = 1, intento = 0;
const LISTAS = {}, FADE = 1.5;
function pon(n) { const a = LISTAS[n] = LISTAS[n] || cancion(n); if (!a) return null; if (a.error) { a.load() } a.pause(); try { a.currentTime = 0 } catch { } return a }
function calla() { for (const a of [noche, otra, gana]) if (a) { a.pause(); try { a.currentTime = 0 } catch { } } noche = otra = gana = null; nivel = 1 }
const cerca = () => S.panas.some(a => a.va || a.corre > 0 || 'ID'.includes(a.ruta?.[a.i])); // hay que oírlos venir
const apaga = () => S.cine ? 1 : max(0, min(1, (6 * HORA - S.t) / FUNDE)); // con el reloj de la noche
function musica() {
 if (gana) gana.volume = min(1, volumen * VICTORIA);
 if (!noche) return;
 if (!S || S.fin || S.noche !== SECRETA) return calla();
 const callada = S.pausa || document.hidden;
 if (callada) { for (const a of [noche, otra]) if (a && !a.paused) a.pause(); return }
 if (noche.paused && !noche.ended && !noche.error && performance.now() - intento > 400) { intento = performance.now(); const va = S.cine ? c : DURA + S.t; if (va > .1 && noche.currentTime < .1) noche.currentTime = va; const a = noche; a.play().catch(() => { }) } // si el navegador la bloquea, lo intenta hasta el siguiente clic
 const meta = !S.cine && S.e <= 0 ? 0 : S.cine ? 1 : cerca() ? .55 * NOCHE : NOCHE; nivel += (meta - nivel) * (meta ? .06 : .5); if (!meta && nivel < .02) nivel = 0;
 let cruce = 1; const queda = noche.duration - noche.currentTime;
 if (queda < FADE) { // más corta que la noche: vuelve a empezar, fundida con su propio final
  if (!otra) { otra = LISTAS.otra = LISTAS.otra || cancion('penthouse'); if (otra) { otra.currentTime = 0; otra.play().catch(() => { }) } }
  cruce = max(0, queda / FADE); if (noche.ended || queda < .05) { const a = noche; noche = otra; LISTAS.penthouse = noche; LISTAS.otra = a; otra = null; a.pause(); cruce = 1 }
 }
 const v = max(0, min(1, volumen * VOL * nivel * apaga()));
 if (noche) noche.volume = v * cruce; if (otra) { if (otra.paused) otra.play().catch(() => { }); otra.volume = v * (1 - cruce) }
}
function victoria() { // falso si no está la canción: suena la melodía de siempre
 calla(); const a = pon('victoria'); if (!a || a.error) return false;
 gana = a; a.volume = min(1, volumen * VICTORIA); a.play().catch(() => { if (gana === a && a.error) { gana = null; jingle() } }); return true; // la melodía de antes, solo si el archivo no se puede abrir: nunca las dos
}
function fuera() { calla(); cierra(); if (S) S.cine = false; $('c').style.cursor = '' }
document.addEventListener('visibilitychange', () => { antes = null; for (const a of [noche, otra, gana]) if (a) document.hidden ? a.pause() : a === gana && a.play().catch(() => { }) });

/* ---- mientras dura, el jugador solo puede saltarla o pausar con Esc ---- */
const salta = () => { if (!S?.cine || S.pausa || c <= .35) return; termina(); if (noche) noche.currentTime = DURA }; // la canción salta con ella: así su golpe cae siempre a las 3
addEventListener('keydown', e => { if (!S?.cine || e.key === 'Escape') return; e.stopImmediatePropagation(); if (S.pausa || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Shift|Control|Alt|Meta|Audio.*)$/.test(e.key)) return; e.preventDefault(); salta() }, true);
addEventListener('click', e => { if (!S?.cine || S.pausa) return; e.stopImmediatePropagation(); e.preventDefault(); salta() }, true);
addEventListener('pointermove', e => { if (S?.cine && !S.pausa) e.stopImmediatePropagation() }, true);
LISTAS.victoria = cancion('victoria'); if (suelto) LISTAS.penthouse = cancion('penthouse'); // que ya estén cargadas cuando hagan falta
return { empieza, paso, reparto, musica, victoria, fuera, get volumen() { return noche && !noche.error && !noche.paused ? noche.volume + (otra ? otra.volume : 0) : null }, get c() { return c }, set c(v) { c = v; antes = null; hechos = SUENA.filter(s => s[0] < v).length }, dibuja, pareja, get canciones() { return { noche, otra, gana } } };
})();
