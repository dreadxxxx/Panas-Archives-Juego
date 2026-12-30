/* ===== EL AGARRE Y EL ENCIERRO: DÓNDE ESTÁ CADA CUERPO =====
 Las reglas (assets/antena.js) dicen cuánto dura y dónde queda cada uno; aquí se decide cómo se llega: el Pana se le echa encima, lo levanta, lo estampa y se lo lleva,
 y luego lo mete a la fuerza en su sitio. Los dos cuerpos salen de los mismos tiempos, así que las manos están siempre donde aprietan. Las posturas, en modelos/poses_agarre.js.
 T: segundos desde que empieza. AGARRE.S y .E: lo que suena, y cuándo. */
window.AGARRE = (() => {
const { golpe, sale, suave, tira, rebota, pulso, u } = PESO, PI = Math.PI, mod = v => Math.atan2(Math.sin(v), Math.cos(v)), mez = (a, b, k) => a + (b - a) * k, sin = Math.sin, cos = Math.cos;
const DURA = 1.5, GIRA = [1.08, 1.45], ENCIERRA = 2.3; // cuándo se da la vuelta para llevárselo
const vuelta = T => suave(T, ...GIRA);

/* ---------- el agarre ---------- */
const levanta = T => T < .52 ? 0 : (.62 * tira(T, .52, .76, 2) + rebota(T, .76, 22, 10) * .07 + .1 * sin((T - .76) * 40) * suave(T, .74, .8) * (1 - suave(T, .86, .92))) * (1 - golpe(T, .9, 1.02)) + Math.abs(rebota(T, 1.02, 21, 11)) * .1;
const adelante = T => -.12 * sale(T, 0, .14) * (1 - golpe(T, .16, .32)) + .4 * golpe(T, .16, .32) * (1 - .3 * suave(T, .52, .76)) * (1 - suave(T, 1.08, 1.42)) + .1 * golpe(T, .9, 1.02) * (1 - suave(T, 1.08, 1.3)) - rebota(T, 1.3, 14, 8) * .07;
/* el cuerpo del guardia: tendido boca arriba, con la cabeza hacia el Pana y los talones clavados cuando lo levanta. M: el Pana {x, z, y} */
function tendido(M, ay, T) {
 const D = [-sin(ay), -cos(ay)], R = [cos(ay), -sin(ay)], f = levanta(T), sac = suave(T, .74, .8) * (1 - suave(T, .86, .92)) * sin(T * 47) * .07, r = 1.85 - .95 * cos(f), h = [-D[0] * cos(f), sin(f), -D[1] * cos(f)], n = [D[0] * sin(f), cos(f), D[1] * sin(f)], C = [M.x + D[0] * r + R[0] * sac, M.y + .13 + .95 * sin(f) - pulso(T, .32, 14) * (T > .32 ? .02 : 0), M.z + D[1] * r + R[1] * sac];
 return { f, C, D, R, p: (l, a, o) => [0, 1, 2].map(i => C[i] + h[i] * l + n[i] * o + (i === 1 ? 0 : R[i >> 1] * a)) }; // p: un punto del cuerpo: hacia la cabeza, hacia un lado y hacia fuera
}
const cuerpoDe = (b, q, f) => ({ ...b, x: q.C[0], z: q.C[2], y: q.C[1] - (.95 - .82 * Math.min(1, (PI / 2 - f) / 1.5708)), tumba: PI / 2 - f });
function pano(b, T, ay, y, ojo) { // el Pana, mientras agarra. ojo: la cámara de quien lo sufre, si es quien mira: entonces se le pone delante, con la cara en su cara
 const M = { x: b.x, z: b.z, y }, q = tendido(M, ay, T), enc = golpe(T, .16, .32) * (1 - suave(T, 1.08, 1.4)), a = ojo ? -.1 * sale(T, 0, .14) - .46 * enc * (1 - .3 * suave(T, .52, .76) * (1 - golpe(T, .9, 1.02))) : adelante(T), g = vuelta(T), yaw = ay + PI + PI * g, s = sale(T, .2, .33) * (1 - suave(T, 1.03, 1.12)), cab = ojo ? [ojo[0], ojo[1] + .04, ojo[2]] : q.p(.78, 0, .05), mano = (l, o, n, v) => ojo ? [ojo[0] - q.D[0] * .16 + q.R[0] * v, ojo[1] - .2 - (v < 0 ? .06 : 0), ojo[2] - q.D[1] * .16 + q.R[1] * v] : q.p(l, o, n), dx = cab[0] - (b.x + q.D[0] * a), dz = cab[2] - (b.z + q.D[1] * a), c = cos(yaw), i = sin(yaw);
 return { ...b, x: b.x + q.D[0] * a, z: b.z + q.D[1] * a, yaw, anim: 'agarrar', v: T / DURA, toca: s > .01 ? { D: { p: mano(.62, -.05, .1, -.07), s, palma: .09, c: 1, rueda: 1.6, codo: [.8, .3, -.3] }, I: { p: mano(.47, .17, .1, .13), s: s * .96, palma: .09, c: 1, rueda: 1.6, codo: [.8, .3, -.3] } } : undefined,
  gesto: { mira: [c * dx - i * dz, cab[1] - y, i * dx + c * dz], cuanto: (ojo ? .95 : .75) * suave(T, .16, .34) * (1 - suave(T, 1.05, 1.2)) } };
}
function presa(b, T, ay, y, M) { // y el guardia: se agarra a la muñeca que lo ahoga
 const q = tendido({ ...M, y }, ay, T), gira = sale(T, 0, .3), r = cuerpoDe({ ...b, yaw: b.yaw + mod(ay - b.yaw) * gira, rueda: PI * suave(T, .06, .3), anim: 'agarrado', v: T / DURA }, q, q.f), e = sale(T, 0, .3), s = suave(T, .34, .46) * (1 - suave(T, 1.0, 1.06));
 if (e < 1) { r.x = mez(b.x, r.x, e); r.z = mez(b.z, r.z, e) } if (s > .01) r.toca = { D: { p: q.p(.56, .08, .2 + sin(T * 41) * .015), s: s * .9, palma: .05, c: .9, rueda: .4 }, I: { p: q.p(.52, -.05, .21 + sin(T * 37 + 1) * .015), s: s * .9, palma: .05, c: .9, rueda: .4 } }; return r;
}

/* ---------- el encierro ---------- */
const lado = (c, m) => m.z > c.z - .12 ? 1 : -1;
/* dónde se planta el Pana, y hacia dónde mira */
function sitio(c, q, T, s) {
 if (q === 'caja') { const z = c.z + s * (.98 - .1 * golpe(T, .94, 1.06) * (1 - suave(T, 1.1, 1.3)) - .2 * golpe(T, 1.84, 2.14)); return { x: c.x - .2, z, yaw: s > 0 ? PI : 0 } }
 if (q === 'silla') return { x: c.x - .16, z: c.z + mez(1.06, .8, golpe(T, .54, .72)) + .17 * suave(T, 1.7, 1.9), yaw: PI - .16 };
 return { x: c.x + .06 + .22 * suave(T, 1.4, 1.7), z: c.z + mez(1.2, .84, golpe(T, .42, .6)) + .52 * suave(T, 1.4, 1.62) - .2 * golpe(T, 1.86, 2.14), yaw: PI + .06 };
}
const tipo = c => c.que === 'silla' ? 'silla' : c.que === 'jaula' ? 'jaula' : 'caja';
/* la tapa y la puerta: cuánto de cerradas, según lo que dicen las reglas (k de 0 a 1). Suben, aguantan un momento y caen de golpe */
function tapa(k) { // {y, z, a}: apoyada en el costado, de pie sobre el canto y cerrada
 const l = suave(k, .08, .5), g = golpe(k, .72, 1), a = mez(mez(1.12, 1.72, l), 0, g) + sin(k * 60) * .03 * l * (1 - g), h = [.553 + .36 * sin(a), .36 - .36 * cos(a)]; return { y: mez(.36, h[0], l), z: mez(.6, h[1], l), a };
}
const puerta = k => 1.75 * (1 - .12 * suave(k, .3, .6)) * (1 - golpe(k, .62, 1));
const canto = (c, k) => { const t = tapa(k); return [t.y + .33 * sin(t.a), c.z + t.z - .33 * cos(t.a)] }; // el borde libre de la tapa
const filo = (c, k) => { const a = -puerta(k); return [c.x - .41 + .72 * cos(a), c.z + .43 - .72 * sin(a)] }; // el borde de la puerta de la jaula

/* el guardia mientras lo meten. S: desde dónde {x, z, yaw} · F: cómo acaba */
function metido(b, c, T, S, s) {
 const q = tipo(c), P0 = { x: S.x, z: S.z }, yaw0 = S.yaw;
 if (q === 'caja') { const a = tira(T, .14, .5, 2), g = golpe(T, .5, .72), x = c.x + .1, yaw = yaw0 + mod(PI / 2 - yaw0) * suave(T, .08, .46), y = mez(.13, .86, a) + rebota(T, .5, 18, 9) * .04, fin = .3; return { ...b, x: mez(P0.x, x, suave(T, .1, .5)), z: mez(mez(P0.z, c.z + s * .34, suave(T, .1, .5)), c.z, sale(T, .48, .66)), y: mez(y, fin, g) - .13 + Math.abs(rebota(T, .72, 20, 12)) * .06, yaw, tumba: PI / 2 - .16 * a * (1 - g), rueda: PI, anim: 'encajado', v: T } }
 const J = q === 'jaula', a = tira(T, .1, .4, 2), ini = J ? .42 : .54, fin = J ? .6 : .72, g = golpe(T, ini, fin), t = PI / 2 * (1 - suave(T, .06, .36)), yaw = yaw0 + PI + mod(-yaw0 - PI) * suave(T, .04, .36), za = c.z + (J ? .74 : .56), atras = J ? c.z - .2 + .16 * suave(T, .64, .95) : c.z + .02, sube = (.13 * a + sin(T * 38) * .008 * a) * (1 - g);
 const y = J ? mez(sube, .045, g) : sube, base = { ...b, x: mez(P0.x, c.x, suave(T, .06, .4)), z: mez(mez(P0.z, za, suave(T, .06, .4)), atras, g) + (J ? rebota(T, .6, 20, 10) * .05 : 0), y: y + (t > .01 ? .4 * sin(t * 2) * .5 : 0), yaw, tumba: Math.max(0, t) || undefined, rueda: t > .01 ? PI * (t / (PI / 2)) : 0 };
 const R = { ...base, ...((J ? g < .75 : T < ini + .03) ? { anim: 'colgado', v: 1 } : { anim: J ? 'enjaula' : 'sentado', v: T }) }, ma = suave(T, .1, .22) * (1 - suave(T, fin + .06, fin + .2)); if (ma > .02) { const n = cuello(R, 1.44 - (J ? 0 : .38 * g), .17), d = sin(T * 39) * .012; R.toca = { D: { p: [n[0] - .05, n[1] + d, n[2]], s: ma, palma: .06, c: .9, rueda: 1 }, I: { p: [n[0] + .05, n[1] - .03 - d, n[2]], s: ma, palma: .06, c: .9, rueda: 1 } } } return R; // las manos, en la muñeca que lo ahoga
}
const cuello = (r, h, o = .1) => { const s = Math.min(1, (r.tumba || 0) / 1.5708), l = r.tumba ? .13 + .95 * cos(r.tumba) : 0, y = r.tumba ? r.y + .95 - .82 * s + (h - .95) * cos(r.tumba) : r.y + h, f = r.tumba ? (h - .95) * sin(r.tumba) : 0; return [r.x + sin(r.yaw) * (f + o), y, r.z + cos(r.yaw) * (f + o)] }; // un punto de su pecho, a esa altura de pie
/* el Pana mientras encierra: b es donde está de verdad. Devuelve su cuerpo con las manos en lo que aprieta */
function encierra(b, c, T, s, r, k, y = 0) {
 const q = tipo(c), S = sitio(c, q, T, s), entra = suave(T, 0, .26), w = entra * (1 - suave(T, 2.38, 2.8)), o = { ...b, x: mez(b.x, S.x, w), z: mez(b.z, S.z, w), yaw: b.yaw + mod(S.yaw + 0 - b.yaw) * w, anim: 'mete', v: { q, T } }, toca = {}, pon = (l, p, v, mas) => { if (v > .02 && !(toca[l]?.s > v)) toca[l] = { p, s: Math.min(1, v), palma: .09, c: .9, rueda: 1.4, codo: [.8, -.2, -.3], ...mas } };
 const ven = (a, z, i, f) => suave(T, a, z) * (1 - suave(T, i, f)), lat = l => l === 'D' ? 1 : -1, der = l => lat(l) * cos(S.yaw); // der: hacia qué lado del mundo cae cada mano
 if (q === 'caja') { const cz = r.z, yy = r.y + .13; for (const l of ['I', 'D']) { const x = r.x + (der(l) < 0 ? -.52 : .2); pon(l, [x, y + yy + .04, cz + s * .1], ven(.03, .14, .62, .74), { rueda: .3 }); pon(l, [c.x + (der(l) < 0 ? -.5 : -.22), y + .44 + .2 * (1 - golpe(T, .98, 1.06)), c.z + s * .02], ven(.84, .97, 1.12, 1.24), { rueda: 2, c: .2 }); const [ty, tz] = canto(c, k); pon(l, [c.x + der(l) * .34, y + ty + .02, tz], ven(1.2, 1.38, 2.36, 2.5), { rueda: s > 0 ? 2 : 1, c: .5 }) } }
 else if (q === 'silla') { const g = cuello(r, 1.46 - .4 * golpe(T, .54, .72)); pon('D', g, ven(.03, .14, .8, .92)); pon('I', [g[0], g[1] - .12, g[2]], ven(.03, .14, .8, .92));
  for (const [a, m] of [[1.14, 1], [1.56, -1]]) { const tir = golpe(T, a - .06, a) * (1 - suave(T, a + .1, a + .2)), X = c.x - m * .33; pon('D', [X - m * .02 - m * tir * .2, y + .72 + tir * .2, c.z + .16 + tir * .34], ven(a - .2, a - .1, a + .12, a + .22), { rueda: 1.8 }); pon('I', [X + m * .03, y + .74, c.z + .05], ven(a - .22, a - .14, a + .1, a + .2), { rueda: 2, c: .8 }) } const h = [c.x + .01, y + 1.26, c.z + .1]; pon('D', h, ven(1.72, 1.84, 2.12, 2.24), { rueda: 1.5 }); pon('I', [c.x + .2, y + 1.02, c.z - .06], ven(1.72, 1.84, 2.12, 2.24), { c: .7 }) }
 else { const g = cuello(r, 1.46); pon('D', g, ven(.03, .14, .62, .72)); pon('I', [g[0], g[1] - .14, g[2]], ven(.03, .14, .62, .72)); for (const [a, m] of [[1.04, 1], [1.36, -1]]) { const h = golpe(T, a - .12, a), p = [c.x - m * .22, y + mez(1.25, 1.72, h), c.z - .02 + (1 - h) * .16]; pon(m > 0 ? 'I' : 'D', p, ven(a - .24, a - .13, a + .04, a + .16), { rueda: 1.2 }) } const [fx, fz] = filo(c, k); pon('I', [fx, y + 1.25, fz + .03], ven(1.42, 1.56, 2.4, 2.54), { rueda: 1.2 }); pon('D', [fx + .1, y + 1.02, fz + .03], ven(1.5, 1.66, 2.4, 2.54), { rueda: 1.2 }) }
 o.toca = Object.keys(toca).length ? toca : undefined; if (r) { const P = cuello(r, 1.6, 0), ca = q === 'caja' ? [r.x - .75, r.y + .2, r.z] : P, dx = ca[0] - o.x, dz = ca[2] - o.z, c_ = cos(o.yaw), i = sin(o.yaw); o.gesto = { mira: [c_ * dx - i * dz, ca[1], i * dx + c_ * dz], cuanto: .7 * w } } return o;
}
/* la correa que tensa: de la muñeca del guardia a la mano del Pana. null si ahora no tira de ninguna */
function correa(c, T) { for (const [a, m] of [[1.14, 1], [1.56, -1]]) { const v = suave(T, a - .16, a - .1) * (1 - suave(T, a + .12, a + .18)); if (v > .3) { const tir = golpe(T, a - .06, a) * (1 - suave(T, a + .1, a + .2)), X = c.x - m * .33; return [[X, .73, c.z + .14], [X - m * .02 - m * tir * .2, .72 + tir * .2, c.z + .16 + tir * .34]] } } return null }
/* cuánto tiembla cada cosa cuando le dan */
const GOLPES = { caja: [[.72, 1], [1.06, .5], [2.14, 1.2]], silla: [[.72, 1.2], [1.14, .4], [1.56, .4]], jaula: [[.6, 1.2], [1.04, .4], [1.36, .4], [2.14, 1.3]] }, sacude = (c, T) => GOLPES[tipo(c)].reduce((s, [a, f]) => s + rebota(T, a, 48, 10) * f, 0);
/* lo que suena: [segundo, sonido, volumen] */
const S = [[.02, 'ropa', .5], [.32, 'cierra_madera1', .8], [.32, 'ropa', .8], [.54, 'crujido_', .35], [.62, 'ropa', .6], [.78, 'ropa', .6], [1.02, 'cierra_madera0', 1], [1.02, 'portazo', .35], [1.28, 'arrastra', .6], [1.3, 'ropa', .7]];
const E = { caja: [[.1, 'ropa', .7], [.34, 'crujido_', .4], [.72, 'cierra_madera0', 1], [.72, 'portazo', .4], [.88, 'ropa', .5], [1.06, 'cierra_madera1', .9], [1.3, 'arrastra', .45], [1.62, 'rasca', .6]], silla: [[.1, 'ropa', .7], [.46, 'crujido_', .4], [.72, 'cierra_madera0', 1], [.74, 'taquilla_cierra', .5], [1.0, 'ropa', .5], [1.14, 'taquilla_cierra', .8], [1.4, 'ropa', .5], [1.56, 'taquilla_cierra', .85], [1.86, 'crujido_', .5]], jaula: [[.1, 'ropa', .7], [.6, 'cierra_acero1', 1], [.62, 'taquilla_cierra', .8], [1.04, 'taquilla_cierra', .7], [1.36, 'taquilla_cierra', .75], [1.62, 'roce', .5], [2.14, 'cierra_acero0', 1]] };

/* ---------- la cámara de quien lo sufre ---------- */
function ojos(T) { // en el agarre: {y, alza, giro, cerca, sac}
 const f = levanta(T) / .62, sac = pulso(T, .32, 9) * (T > .32 ? 1 : 0) * .05 + pulso(T, 1.02, 8) * (T > 1.02 ? 1 : 0) * .08 + suave(T, .34, .42) * (1 - suave(T, .9, 1)) * .012 + suave(T, .74, .8) * (1 - suave(T, .86, .92)) * .045;
 return { y: .3 + .5 * Math.max(0, f) - pulso(T, 1.02, 12) * (T > 1.02 ? .06 : 0), alza: mez(.35, .62, golpe(T, .16, .32)) - .34 * Math.max(0, f) + rebota(T, .32, 24, 8) * .12 + rebota(T, 1.02, 24, 7) * .2, giro: .1 * sin(T * 47) * suave(T, .74, .8) * (1 - suave(T, .86, .92)) + rebota(T, 1.02, 18, 6) * .22 + sin(PI * suave(T, ...GIRA)) * .75, cerca: .34 * golpe(T, .16, .32) * (1 - suave(T, 1.0, 1.15)) + .14 * Math.max(0, f), sac };
}
function ojosDentro(c, T, D) { // al encerrarlo: D, desde dónde {x, z, yaw, alza}
 const q = tipo(c), s = pulso(T, q === 'jaula' ? .6 : .72, 7) * (T > (q === 'jaula' ? .6 : .72) ? 1 : 0), G = GOLPES[q].reduce((n, [a, f]) => n + (T > a ? pulso(T, a, 9) * f : 0), 0) * .05;
 if (q === 'caja') { const a = tira(T, .14, .5, 2), g = golpe(T, .5, .72), i = suave(T, .8, .95) * (1 - golpe(T, .98, 1.06)), k = suave(T, .1, .5); return { x: mez(mez(D.x, c.x - .5, k), c.x - .77, g), z: mez(mez(D.z, c.z + .3 * (D.s || 1), k), c.z, g), y: mez(mez(.3, 1.0, a), .37, g) + i * .3, yaw: D.yaw + mod(PI - D.yaw) * suave(T, .1, .6), alza: mez(mez(D.alza, .3, a), 1.2, g) - i * .7 + rebota(T, .72, 24, 8) * .25 + rebota(T, 1.06, 24, 8) * .2, giro: .6 * sin(PI * u(T, .1, .72)) + rebota(T, .72, 20, 8) * .15, sac: G } }
 const J = q === 'jaula', a = tira(T, .1, .4, 2), g = golpe(T, J ? .42 : .54, J ? .6 : .72), k = suave(T, .06, .4), y1 = J ? 1.64 : 1.22; return { x: mez(D.x, c.x, k), z: mez(mez(D.z, c.z + (J ? .74 : .56), k), c.z + (J ? .06 : .12), g), y: mez(mez(.3, 1.74, a), y1, g) - s * .05 - (J ? .2 * suave(T, .64, .84) * (1 - suave(T, 1.1, 1.36)) : 0), yaw: D.yaw + mod(PI - D.yaw) * suave(T, .04, .34), alza: mez(D.alza, -.02, k) - .42 * a * (1 - g) + rebota(T, J ? .6 : .72, 22, 7) * .35, giro: .5 * sin(PI * u(T, .05, .45)) + rebota(T, J ? .6 : .72, 18, 7) * .18 + sin(T * 43) * .02 * a * (1 - g), sac: G + .012 * a * (1 - g) };
}
/* la del Pana: cuánto se agacha, cuánto mira abajo y cuánto se sacude */
function ojosPana(T) { const f = levanta(T) / .62, b = golpe(T, .16, .32) * (1 - .55 * Math.max(0, f)) * (1 - suave(T, 1.1, 1.42)); return { y: -.62 * b + sale(T, 0, .14) * (1 - golpe(T, .16, .3)) * .08 + rebota(T, .32) * .05 + rebota(T, 1.02) * .07, alza: -.5 * b - .16 * suave(T, .2, .4) * (1 - suave(T, 1.05, 1.3)) + rebota(T, 1.02, 22, 8) * .1, giro: rebota(T, 1.02, 18, 7) * .06 + .05 * sin(T * 47) * suave(T, .74, .8) * (1 - suave(T, .86, .92)) } }
/* y mientras encierra: desde dónde mira él, inclinado sobre lo que hace. o: lo que devuelve encierra */
function ojosMete(c, T, o) {
 const q = tipo(c), w = suave(T, 0, .26) * (1 - suave(T, 2.2, 2.6)), z = sacude(c, T) * .02, h = q === 'caja' ? .2 * golpe(T, .5, .72) * (1 - suave(T, .76, .9)) + .3 * golpe(T, .94, 1.06) * (1 - suave(T, 1.16, 1.4)) + .36 * golpe(T, 1.84, 2.14) : q === 'silla' ? .12 * golpe(T, .54, .72) + .14 * suave(T, .84, .98) * (1 - suave(T, 1.66, 1.82)) : .06 * golpe(T, .42, .6) + .1 * golpe(T, 1.84, 2.14);
 const abajo = q === 'caja' ? .62 - .22 * suave(T, .2, .5) * (1 - golpe(T, .5, .7)) - .2 * suave(T, 1.2, 1.5) * (1 - golpe(T, 1.9, 2.14)) : q === 'silla' ? .1 + .3 * golpe(T, .54, .72) + .16 * suave(T, .86, 1) * (1 - suave(T, 1.64, 1.8)) : .12 * golpe(T, .42, .6) * (1 - suave(T, 1.4, 1.6)) + .1;
 return { w, x: o.x + sin(o.yaw) * .2 * w, z: o.z + cos(o.yaw) * .2 * w, y: -h * w + z, yaw: o.yaw - PI, alza: -abajo + z * 2 };
}
/* las voces: [segundo, quién (P el Pana, G el guardia), qué, volumen] */
const VS = [[.06, 'G', 'grito', 1], [.1, 'P', 'agarra', 1], [.44, 'G', 'ahogo', .9], [1.03, 'G', 'dolor', .9]], VE = { caja: [[.16, 'P', 'mete', .8], [.3, 'G', 'gime', .8], [.73, 'G', 'dolor', 1], [1.3, 'G', 'encerrado', 1]], silla: [[.12, 'P', 'mete', .8], [.2, 'G', 'ahogo', .7], [.73, 'G', 'dolor', 1], [1.2, 'G', 'gime', .8], [1.62, 'G', 'encerrado', 1]], jaula: [[.12, 'P', 'mete', .8], [.2, 'G', 'ahogo', .7], [.61, 'G', 'dolor', 1], [1.42, 'G', 'encerrado', 1]] };
return { VS, VE, ojosMete, DURA, ENCIERRA, vuelta, pano, presa, metido, encierra, correa, sacude, tapa, puerta, tipo, lado, S, E, ojos, ojosDentro, ojosPana };
})();
