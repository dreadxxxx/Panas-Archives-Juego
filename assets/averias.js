/* ===== AVERÍAS =====
 Lo que se rompe y se arregla de «En antena», pieza a pieza. Las reglas siguen en antena.js y las teclas en minijuegos.js; aquí se decide cómo se ve.
 Todo sale de dos cuentas que llegan igual a todos: cuánto lleva roto (u, de 0 a 8 pasos) y cuánto arreglado (r, de 0 a 7). Con eso se colocan la puerta,
 los cables, las palancas y también las manos de quien lo hace. Si alguien lo deja a medias, a medias se queda.
 Medidas del cuadro: origen en su centro, x a la derecha de quien lo mira, z hacia él. */
window.AVERIAS = (() => {
const PI = Math.PI, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = k => { k = lim(k); return k * k * (3 - 2 * k) }, tr = (x, a, b) => suave((x - a) / (b - a)), mez = (a, b, k) => a + (b - a) * k, mez3 = (a, b, k) => a.map((v, i) => mez(v, b[i], k));
const ALTO = 1.4, XC = [.225, 0, -.225], XP = [.15, .05, -.05, -.15], COLOR = [[.42, .045, .035], [.05, .05, .055], [.05, .11, .3]], azar_ = n => { const v = Math.sin(n * 91.73 + 7.1) * 43758.5453; return v - Math.floor(v) };
const ENCH = k => [XC[k], -.3, .085], SALE = k => [XC[k], -.012, .104]; // dónde se enchufa cada cable y de dónde sale
const nuevo = () => ({ u: 0, r: 0, roto: false, fin: null, aparta: 0, usada: false, tS: [9, 9, 9], tP: 9, ch: [], trozos: null, t: 0 });

/* ---------- las cuentas ---------- */
/* q: { roto, rompe, dano, arregla, T, alguien } · suena(nombre, volumen, hueco) · chispazo aparte, con golpe(fuerza) para las luces */
const EN_ROMPE = [[.5, s => s('taquilla_cierra', .6, .3)], [1.32, s => { s('taquilla_abre', 1, .4); s('cierra_acero1', .55, .5) }], ...[0, 1, 2].map(k => [2.58 + k, s => { s('cierra_madera2', .5, .3); s('chispas', .8, .4) }]), [5.5, s => { s('taquilla_cierra', .9, .4); s('chispas', .6, .4) }], [6.5, s => { s('taquilla_cierra', 1, .4); s('cierra_madera1', .5, .4) }]];
const EN_ARREGLA = [...[0, 1, 2].map(k => [k + .74, s => { s('cambio', .7, .2); s('chispas', .22, .2) }]), ...[3, 4, 5, 6].map(k => [k + .5, s => s('cierra_acero0', .16, .1) || s('cambio', .6, .2)])];
function paso(s, dt, q, suena, luces) {
 const v = s.v ??= nuevo(); v.t = q.T; const antesU = v.u, antesR = v.r, sube = (x, n) => x < n ? Math.min(n, x + dt * (n - x > 2.2 ? 5.5 : n - x > 1.05 ? 3.6 : 2.5)) : x;
 if (q.roto) {
  if (!v.roto) { v.roto = true; v.r = 0; v.aparta = 0; v.fin = null } v.u = sube(v.u, 8); if (v.u >= 8) v.r = sube(v.r, Math.floor(q.arregla * 7 + .12));
  if ((q.alguien || v.r > 0) && v.u >= 8) v.aparta = Math.min(1, v.aparta + dt / .7);
 } else if (v.roto) { v.r = sube(v.r, 7); v.aparta = 1; if (v.r >= 7) { v.fin = (v.fin ?? 0) + dt / .95; if (v.fin >= .72 && !v.cerro) { v.cerro = true; suena('taquilla_cierra', .9, .3); suena('cierra_acero0', .2, .3) } if (v.fin >= 1) { v.roto = v.cerro = false; v.fin = null; v.u = v.r = v.aparta = 0; v.usada = true } } }
 else v.u = sube(v.u, Math.floor(Math.max(q.rompe, q.dano) * 8 + .12));
 for (const [x, f] of EN_ROMPE) if (antesU < x && v.u >= x) f(suena); for (const [x, f] of EN_ARREGLA) if (antesR < x && v.r >= x) f(suena);
 for (let k = 0; k < 3; k++) { v.tS[k] += dt; if (antesU < 2.7 + k && v.u >= 2.7 + k) { v.tS[k] = 0; chispa(v, ENCH(k), 14, 1); luces(.18) } if (antesR < k + .74 && v.r >= k + .74) chispa(v, ENCH(k), 5, .5) }
 v.tP += dt; if (antesU < 1.45 && v.u >= 1.45) { v.tP = 0; luces(.12) } for (const [x, a] of [[5.5, .1], [6.5, -.1]]) if (antesU < x && v.u >= x) { chispa(v, [a, -.13, .12], 16, 1.1); luces(.25); tira(v, a, 3) }
 if (antesU < 7.5 && v.u >= 7.5) { chispa(v, [0, .05, .12], 34, 1.7); tira(v, 0, 5); luces(.9) }
 if (v.roto && v.u >= 8 && v.fin == null) { // sigue chisporroteando mientras haya cables sueltos: a la vez para todos, que la hora es la misma
  const hueco = Math.floor(q.T / .42), sueltos = [0, 1, 2].filter(k => v.r < k + .74); if (hueco !== v.hueco) { v.hueco = hueco; const a = azar_(hueco + s.x * 13), n = sueltos.length; if (n && a > .66) { chispa(v, punta(v, sueltos[hueco % n], q.T), 5 + (azar_(hueco + 5) * 9 | 0), .8); suena('chispas', .2 + .25 * azar_(hueco + 9), .5) } } }
 v.ch = v.ch.filter(c => (c.e += dt) < 1.5); for (const t of v.trozos || []) t.e += dt; return v;
}
const chispa = (v, p, n, f) => { if (v.ch.length < 5) v.ch.push({ p, n, f, e: 0, s: v.t * 7.3 + p[0] * 31 }) };
const tira = (v, x, n) => { v.trozos ??= []; for (let i = 0; i < n && v.trozos.length < 14; i++) v.trozos.push({ x: x + (azar_(v.trozos.length + 3) - .5) * .12, y: -.05 - azar_(v.trozos.length + 8) * .14, s: v.trozos.length, e: 0 }) };

/* ---------- dónde está cada parte ---------- */
function puerta(v, t) { // cuánto se abre y cuánto cuelga
 const f = v.u - 1, tiembla = v.u > 0 && v.u < 1 ? .035 * suave(v.u) * (.6 + .4 * Math.sin(t * 47)) : 0, oscila = Math.exp(-v.tP * 2.1) * Math.sin(v.tP * 9) * .32; let a = v.u < 1 ? tiembla + .06 * tr(v.u, .3, .8) : mez(.06, 1.72, Math.pow(tr(f, .22, .5), 1.4)), cae = tr(f, .42, .75);
 if (v.u >= 1.45) a += oscila; if (v.roto && v.u >= 8) { a = mez(a, 2.02, suave(v.aparta)); cae *= 1 - suave(v.aparta) } if (v.fin != null) a = mez(a, 0, Math.pow(tr(v.fin, .25, .74), 1.5)); if (v.r > 0) cae *= 1 - suave(v.aparta);
 return { a, cae, rota: v.u > 1.3 || v.usada };
}
const borde = (a, y = 0, u = .5) => [-.28 + Math.cos(a) * u, y, .152 + Math.sin(a) * u + .02];
const colgando = (v, k, t) => { const o = Math.exp(-v.tS[k] * 1.5), w = Math.sin(v.tS[k] * 8.5 + k); return [XC[k] * 1.04 + (k - 1) * -.03 + o * w * .1 + Math.sin(t * 1.1 + k * 2) * .004, -.36 - k * .012 + o * .05 * Math.abs(w), .185 + k * .018 + o * w * .12] };
const TIRON = k => [XC[k] * .8, -.04, .46]; // hasta dónde se lo lleva el tirón
function punta(v, k, t) { // la punta de cada cable: enchufada, en la mano, o colgando
 const E = ENCH(k), a = v.u - 2 - k; if (v.r > k + .32) { const f = v.r - k; if (f >= .74) return E; const h = tr(f, .32, .74), p = mez3(colgando(v, k, t), [E[0], E[1] + .05, E[2] + .01], h); p[2] += .13 * Math.sin(PI * h); p[1] += .05 * Math.sin(PI * h); return f > .66 ? mez3(p, E, tr(f, .66, .74)) : p }
 if (a <= .4) return E; if (a < .7) return mez3(E, TIRON(k), Math.pow(tr(a, .4, .64), 1.5)); return mez3(TIRON(k), colgando(v, k, t), tr(a, .7, .95));
}
const enchufado = (v, k) => v.r >= k + .7 || v.u < 2.42 + k;
const palanca = (v, i) => { const b = i < 2 ? tr(v.u, 5.42 + i * .1, 5.56 + i * .1) : tr(v.u, 6.42 + (i - 2) * .1, 6.56 + (i - 2) * .1); return mez(mez(-.62, .78 + azar_(i) * .12, b), -.62, tr(v.r - 3 - i, .34, .56)) };
const asa = (v, i) => { const a = palanca(v, i); return [XP[i], -.15 - Math.sin(a) * .115, .066 + Math.cos(a) * .115] };

/* ---------- las manos: { I, D } con punto, cierre de los dedos y si llegan. I es la del lado de las x positivas ---------- */
const REP = { I: [.15, -.06, .36], D: [-.17, -.04, .38] };
function manosRompe(v, t) {
 const n = Math.min(7, Math.floor(v.u)), f = v.u - n, late = Math.sin(t * 13) * .006, r = { I: { p: REP.I, c: .25, d: [-.25, -.1, -1] }, D: { p: REP.D, c: .25, d: [.25, -.1, -1] } };
 if (v.u < 2) { const a = puerta(v, t).a, asido = v.u < 1 ? tr(v.u, .0, .35) : 1 - tr(f, .5, .72); r.I = { p: mez3(REP.I, borde(a, .05 + late, .515), v.u < 1 ? Math.max(.75, asido) : asido), c: mez(.25, .95, asido), d: [-.45 - a * .3, .05, -.9 + a * .5] }; r.D = { p: [-.13, .425, .12], c: .8, d: [.2, -.35, -.9], r: 1.9 } } // una en el canto de la puerta, la otra apoyada encima
 else if (v.u < 5) { const k = n - 2, l = k === 2 ? 'D' : 'I', s = f < .7 ? tr(f, 0, .38) : 1 - tr(f, .72, .98); const p = punta(v, k, t); r[l] = { p: mez3(REP[l], f < .7 ? [p[0], p[1] + .045, p[2] + .01] : TIRON(k), Math.max(s, f < .02 ? .3 : 0)), c: mez(.2, 1, tr(f, .24, .38) * (1 - tr(f, .7, .8))), d: [l === 'I' ? -.15 : .15, -.45, -.9] }; const o = l === 'I' ? 'D' : 'I'; r[o] = { p: o === 'D' ? [-.13, .425, .12] : [.285, .1, .13], c: .7, d: [o === 'D' ? .2 : -.2, -.3, -.9], r: o === 'D' ? 1.9 : 1 } }
 else if (v.u < 7) { const l = n === 5 ? 'I' : 'D', q = n === 5 ? 1 : -1, sube = tr(f, 0, .3), baja = tr(f, .34, .62), vuelve = tr(f, .7, 1), p = mez3(mez3(REP[l], [q * .24, .24, .36], sube), [q * .02, -.26, .17], baja); p[2] -= .06 * Math.sin(PI * baja); r[l] = { p: mez3(p, REP[l], vuelve), c: .3, d: [-q * mez(.1, .8, baja), mez(.35, -.45, baja), -.8], r: 1.5 } }
 else { const mete = tr(f, 0, .34), saca = Math.pow(tr(f, .42, .6), 1.6); for (const [l, q] of [['I', 1], ['D', -1]]) r[l] = { p: mez3(mez3(REP[l], [q * .1, .03 + late * 2, .135], mete), [q * .3, .12, .62], saca), c: mez(.2, 1, mete) * (1 - tr(f, .62, .8)), d: [-q * .15, mez(-.15, .3, saca), -1], r: 1.6 } }
 return r;
}
function manosArregla(v, t) { // la izquierda trabaja y la derecha alumbra
 const n = Math.floor(v.r), f = v.r - n, r = { I: { p: REP.I, c: .2, d: [-.2, -.1, -1] }, D: { p: [-.2, -.02 + Math.sin(t * 1.7) * .006, .4], c: null, d: [.32, -.22, -1] } };
 if (v.fin != null) { const s = tr(v.fin, 0, .22) * (1 - tr(v.fin, .8, 1)); r.I = { p: mez3(REP.I, borde(puerta(v, t).a, -.04), s), c: .1, d: [-.5, 0, -.8], r: 1.8 }; return r }
 if (v.r < 3) { const k = Math.min(2, n), s = tr(f, 0, .3) * (1 - tr(f, .78, 1)), p = punta(v, k, t); r.I = { p: mez3(REP.I, [p[0], p[1] + .045, p[2] + .012], Math.max(s, .12 + .05 * Math.sin(t * 2.3))), c: mez(.2, .95, tr(f, .2, .32) * (1 - tr(f, .76, .86))), d: [-.1, -.5, -.9] } }
 else if (v.r < 7) { const i = n - 3, s = tr(f, 0, .3) * (1 - tr(f, .64, .95)), p = asa(v, i); r.I = { p: mez3(REP.I, [p[0], p[1] - .012, p[2]], Math.max(s, .1 + .04 * Math.sin(t * 2.3))), c: .75, d: [-.1, .15, -1], r: 1.4 } }
 return r;
}
const ayudante = () => ({ I: { p: [.29, .3, .13], c: .7, d: [-.3, -.1, -.9] }, D: { p: [.12, .06, .46], c: null, d: [-.35, -.3, -1] } }); // el segundo sujeta la caja y alumbra
const tiron = u => { const f = u % 1, n = Math.floor(u); return n < 1 ? .35 * tr(f, .1, .5) : n < 2 ? tr(f, .15, .45) * (1 - tr(f, .6, 1)) : n < 5 ? tr(f, .4, .62) * (1 - tr(f, .7, 1)) : n < 7 ? -.5 * tr(f, .3, .55) * (1 - tr(f, .65, 1)) : mez(-.45 * tr(f, 0, .34), 1.25, tr(f, .42, .6)) * (1 - tr(f, .75, 1)) }; // cuánto se echa atrás el cuerpo

/* ---------- pintarlo ---------- */
function cuadro(K, s, sombra, t) {
 const v = s.v ??= nuevo(), { M, T, RX, RY, RZ, S3, TX } = K, m = M(T(s.x, ALTO + (s.y || 0), s.z), RY(s.a), T(0, 0, -.01)), mal = v.roto && v.fin == null, quema = v.u > 7.5 ? 1 : v.usada ? .45 : 0, op = (tono, emite = 0) => sombra ? undefined : { tono, emite };
 K.prop('sa_cl_caja', m, op(mez3([.72, .7, .66], [.52, .48, .44], quema)));
 const p = puerta(v, t), mp = M(m, T(-.28, .28, .152), RY(-p.a), RZ(-.2 * p.cae), RX(.1 * p.cae), T(0, -.28, 0)); K.prop(p.rota ? 'sa_cl_puerta_rota' : 'sa_cl_puerta', mp, op(p.rota ? [.62, .58, .54] : [.72, .7, .66]));
 if (p.a > .04 || v.u > 0) {
  for (let i = 0; i < 4; i++) K.prop('sa_cl_palanca', M(m, T(XP[i], -.15, .066), RX(palanca(v, i))), op([.8, .74, .7]));
  for (let k = 0; k < 3; k++) { const A = SALE(k), B = punta(v, k, t), en = enchufado(v, k), sube = .055, C1 = [A[0], A[1] - .05, A[2] + .075], C2 = [B[0], B[1] + sube + .07, B[2] + .035], D = [B[0], B[1] + sube, B[2] + .006], n = K.baja ? 4 : 8; let a = A;
   for (let i = 1; i <= n; i++) { const q = i / n, w = 1 - q, b = [0, 1, 2].map(j => w * w * w * A[j] + 3 * w * w * q * C1[j] + 3 * w * q * q * C2[j] + q * q * q * D[j]); K.cabo(m, a, b, .0098, TX.blanco, op(COLOR[k])); a = b }
   K.prop(en ? 'sa_cl_clavija' : 'sa_cl_pelado', M(m, T(...B), RX(en ? 0 : .12)), op([.85, .8, .74])) }
 }
 for (const z of v.trozos || []) { const e = Math.min(z.e, .62), h = azar_(z.s + 20), x = z.x + (h - .5) * e * .9, dz = .14 + e * (.5 + .7 * azar_(z.s + 31)), y0 = z.y + ALTO, y = Math.max(.008, y0 + .7 * e - 4.9 * e * e), quieto = y <= .01; K.pinta(K.caja(.026 + h * .02, .012, .034, 0), TX.blanco, M(m, T(x, y - ALTO, dz), RY(z.s * 1.7), RX(quieto ? 0 : z.e * 14)), op(z.s % 3 ? [.03, .03, .03] : [.42, .38, .28])) }
 if (sombra) return;
 const parpa = Math.sin(t * 9) > 0; K.pinta(K.caja(.026, .022, .026, 0), TX.blanco, M(m, T(.2, .424, .09)), mal ? { tono: [1, .1, .05], emite: parpa ? 5 : .15 } : v.u > 0 ? { tono: [1, .55, .1], emite: Math.sin(t * 23) > -.2 ? 1.8 : .1 } : { tono: [.2, 1, .4], emite: 1 }); // el piloto: verde, ámbar si está tocado, rojo si está cortado
 if (mal && p.a > .3) for (const [x, y, q] of [[-.083, .08, 1], [-.028, .08, 2.3], [.083, .22, 4.1]]) K.pinta(K.caja(.03, .02, .004, 0), TX.blanco, M(m, T(x, y, .101)), { tono: [1, .25, .05], emite: Math.max(.05, .5 + .5 * Math.sin(t * 3.1 * q) * Math.sin(t * 7.7 + q)) * (v.r > 5 ? .25 : 1) }); // brasas
 for (const c of v.ch) { const o = [m[12], m[13], m[14]], q = j => m[j] * c.p[0] + m[4 + j] * c.p[1] + m[8 + j] * c.p[2] + o[j], P = [q(0), q(1), q(2)], nx = m[8], nz = m[10], piso = o[1] - ALTO + .004; if (c.e < .07) K.pinta(K.caja(.05 * c.f, .05 * c.f, .05 * c.f, 0), TX.blanco, M(T(...P), RZ(c.s), RX(c.s)), { tono: [.7, .85, 1], emite: 16 });
  for (let i = 0; i < (K.baja ? c.n * .5 : c.n); i++) { const vida = .35 + azar_(c.s + i) * .8, e = c.e; if (e > vida || e < .005) continue; const a = (azar_(c.s + i + 40) - .5) * 2.8, vel = (.7 + azar_(c.s + i + 80) * 2) * c.f, v0 = .3 + azar_(c.s + i + 120) * 1.8, dx = (nx * Math.cos(a) + nz * Math.sin(a)) * vel, dz = (nz * Math.cos(a) - nx * Math.sin(a)) * vel, en = e => { const t1 = (v0 + Math.sqrt(v0 * v0 + 19.6 * Math.max(.01, P[1] - piso))) / 9.8, h = Math.min(e, t1) + Math.max(0, e - t1) * .4; let y = P[1] + v0 * e - 4.9 * e * e; if (e > t1) { const q = e - t1, w = (9.8 * t1 - v0) * .3; y = Math.max(piso, piso + w * q - 4.9 * q * q) } return [P[0] + dx * h, y, P[2] + dz * h] }, k = 1 - e / vida; K.cabo(K.YO, en(e), en(Math.max(0, e - .026)), .0024, TX.blanco, { tono: [1, .5 + .4 * k, .16 + .5 * k * k], emite: 13 * k + .3 }) } }
}
const gira = (s, d) => { const c = Math.cos(s.a), n = Math.sin(s.a); return [d[0] * c + d[2] * n, d[1], -d[0] * n + d[2] * c] }, TALLA = { rompe: .72, largo: .93, arregla: .62 }; // a qué distancia se pone cada uno: el que tiene los brazos largos, más lejos
const al = (s, p) => { const c = Math.cos(s.a), n = Math.sin(s.a), z = p[2] - .01; return [s.x + p[0] * c + z * n, ALTO + (s.y || 0) + p[1], s.z - p[0] * n + z * c] };
/* las manos en la sala, listas para el esqueleto. palma: de la muñeca a donde agarra */
const manos = (s, que, t, palma, peso = 1) => { const v = s.v ??= nuevo(), h = que === 'rompe' ? manosRompe(v, t) : que === 'ayuda' ? ayudante() : manosArregla(v, t); return Object.fromEntries(['I', 'D'].map(l => [l, { p: al(s, h[l].p), s: peso, palma, c: h[l].c, dir: gira(s, h[l].d), rueda: h[l].r ?? 1, codo: que === 'rompe' ? [.9, -.5, -.3] : [.6, -1, -.3] }])) };
const luz = s => { const v = s.v; if (!v) return null; const c = v.ch.find(c => c.e < .12); if (!c) return null; const [x, y, z] = al(s, [c.p[0], c.p[1], c.p[2] + .25]); return { x, y, z, c: [5.5 * c.f, 7 * c.f, 9.5 * c.f].map(q => q * (1 - c.e / .13)) } };
const cuerpo = (s, lat, d) => { const c = Math.cos(s.a), n = Math.sin(s.a); return { x: s.x + lat * c + d * n, z: s.z - lat * n + d * c, yaw: s.a } }; // dónde se pone uno para alcanzarlo
const ARREGLO = ['CABLE 1 DE 3', 'CABLE 2 DE 3', 'CABLE 3 DE 3', 'PALANCA 1 DE 4', 'PALANCA 2 DE 4', 'PALANCA 3 DE 4', 'PALANCA 4 DE 4'], ROTURA = ['LA PUERTA', 'LA PUERTA', 'CABLE 1 DE 3', 'CABLE 2 DE 3', 'CABLE 3 DE 3', 'LAS PALANCAS', 'LAS PALANCAS', 'A FONDO'];
const lejosDe = (que, escala = 1) => que === 'rompe' ? TALLA.rompe + (TALLA.largo - TALLA.rompe) * Math.min(1, (escala - 1) / .18) : TALLA.arregla;
return { paso, cuadro, manos, luz, cuerpo, tiron, nuevo, al, lejosDe, pasoTxt: (que, p) => que === 'rompe' ? ROTURA[Math.min(7, Math.floor(p * 8 + .12))] : ARREGLO[Math.min(6, Math.floor(p * 7 + .12))] };
})();
