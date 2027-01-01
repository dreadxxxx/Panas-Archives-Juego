/* ===== PASEO: andar a solas, en primera persona, por todo el edificio =====
 Se entra abriendo el juego con ?paseo=2 (el número de la cámara en la que se empieza). No hay Panas ni noche.
 WASD o flechas para andar, ratón para mirar, Shift para correr, E para todo lo que se tiene delante, Q usar lo que llevas en la mano, F linterna, C agacharse, R cambiar pilas, 1-4 o la rueda elegir, G soltar, Tab (mantenido) el mapa de la muñeca, Esc salir.
 No hay cortes: por la puerta abierta se ve lo que hay detrás y se cruza andando (ver assets/pasillos.js).
 Fuera de la oficina todo está a oscuras: sin linterna no se ve, y la linterna gasta pilas. Solo se cargan cuatro cosas (assets/mochila.js), y casi en cualquier
 sitio hay donde esconderse (MUNDO.ESCONDITES). */
/* el ratón, sin saltos: con el puntero atrapado, Windows y el navegador mandan a veces un movimiento enorme que nadie ha hecho, y la vista se iba a cualquier parte.
 Se descarta lo que ninguna mano puede hacer en ese tiempo, y lo primero que llega al atrapar el puntero */
window.RATON = (() => { let t = 0, nuevo = 0; document.addEventListener('pointerlockchange', () => { nuevo = document.pointerLockElement ? 2 : 0 });
 return e => { if (e.tactil) return [e.movementX, e.movementY]; const dt = Math.max(8, Math.min(60, e.timeStamp - t)), x = e.movementX || 0, y = e.movementY || 0, l = Math.hypot(x, y); t = e.timeStamp; if (nuevo > 0 && nuevo-- && l > 30) return [0, 0]; return l > 40 + 8 * dt ? [0, 0] : [x, y] } })();
window.PASEO = (() => {
const OJOS = 1.62, /* yo.ojo: lo que le saca (o le falta) a esa altura el guardia que llevas */ deOjos = () => OJOS + (yo?.ojo || 0), GATAS = .5, ABIERTA = 1.75, PILA = 240, teclas = {}; // PILA: segundos de linterna
let yo = null, pendiente = +new URLSearchParams(location.search).get('paseo') || 0;
const pide = !!pendiente; // el juego pinta también los pasillos mientras carga

RECETAS.ranura = sr => onda(sr, 1.5, pon => { pon(0, metal([[3520, .24, 26], [5280, .14, 34]], .16, .8)); for (let i = 0; i < 5; i++) pon(.12 + i * .07, metal([[2100 - i * 160, .16, 40], [3300, .06, 60]], .07, .7)); pon(.55, golpe(110, 50, 20, .6)); pon(.58, con(.7, t => .16 * Math.sign(Math.sin(610 * t)) * Math.exp(-(((t - .35) / .22) ** 2)))); pon(1.28, golpe(90, 34, 18, 1)); pon(1.28, metal([[420, .3, 12], [1010, .16, 18], [2200, .07, 28]], .2, 1)) }); // la moneda baja, algo gira dentro y la lata cae
RECETAS.trago = sr => onda(sr, 2, pon => { pon(0, ruido(.03, 90, 7200, .9)); pon(.03, ruido(.4, 9, 5200, .35)); for (let i = 0; i < 4; i++) { pon(.55 + i * .32, golpe(210, 90, 26, .4)); pon(.55 + i * .32, con(.12, t => .3 * Math.sin(6.283 * (240 * t + 900 * t * t)) * Math.exp(-t * 26))) } });

/* dónde está cada cosa: las pilas y los fusibles en cajas de herramientas y bancos de trabajo, los botiquines en su armarito, los refrescos y las monedas
 encima de los muebles y los bidones en el suelo de los sitios de máquinas. Cada vez en unos distintos */
const OBJ = MOCHILA.OBJETOS, mezcla_ = l => { l = [...l]; for (let i = l.length; i > 1;) { const k = Math.random() * i-- | 0; [l[i], l[k]] = [l[k], l[i]] } return l };
const EN_MESA = { pila: [5, ['mesilla', 'mesa_taller', 'mostrador', 'carrito', 'lavadora']], fusible: [2, ['mesa_taller', 'lavadora']], refresco: [3, ['mesa_comedor', 'mostrador', 'mesilla', 'pupitre']], moneda: [9, ['mesilla', 'mesa_comedor', 'mostrador', 'pupitre', 'banco', 'lavadora', 'carrito']] };
RECETAS.gaveta_abre = sr => onda(sr, .8, pon => { pon(0, golpe(190, 90, 34, .35)); pon(.02, con(.42, t => (Math.random() * 2 - 1) * .3 * Math.sin(Math.PI * t / .42) * (.6 + .4 * Math.sin(t * 190)))); pon(.4, golpe(130, 60, 26, .7)); pon(.41, metal([[1900, .1, 40], [3100, .06, 60]], .1, .4)) });
RECETAS.gaveta_cierra = sr => onda(sr, .7, pon => { pon(0, con(.3, t => (Math.random() * 2 - 1) * .28 * Math.sin(Math.PI * t / .3) * (.6 + .4 * Math.sin(t * 230)))); pon(.27, golpe(150, 55, 22, 1)); pon(.28, metal([[2100, .1, 44]], .08, .4)) });
RECETAS.cae_llave = sr => onda(sr, .8, pon => { pon(0, metal([[1450, .4, 14], [2900, .25, 20], [5100, .12, 30]], .4, .9)); pon(0, golpe(240, 100, 30, .5)); pon(.16, metal([[1500, .25, 18], [3100, .14, 26]], .25, .5)) });
RECETAS.cae_ladrillo = sr => onda(sr, .7, pon => { pon(0, golpe(150, 60, 20, 1)); pon(0, ruido(.05, 60, 3200, .8)); pon(.13, golpe(180, 80, 26, .5)); pon(.13, ruido(.04, 70, 2600, .45)); pon(.22, ruido(.12, 24, 1900, .25)) });
RECETAS.cae_cinta = sr => onda(sr, .6, pon => { pon(0, metal([[1150, .25, 22], [2300, .16, 30], [4200, .08, 44]], .16, .6)); pon(0, golpe(210, 110, 36, .5)); pon(.09, con(.3, t => (Math.random() * 2 - 1) * .16 * Math.exp(-t * 9) * (.5 + .5 * Math.sin(t * 160)))) });
RECETAS.cae_botella = sr => onda(sr, .6, pon => { pon(0, metal([[2350, .3, 22], [4100, .2, 30], [6200, .1, 40]], .3, .9)); pon(.14, metal([[2500, .2, 26], [4400, .12, 34]], .2, .5)) });
RECETAS.rompe_botella = sr => onda(sr, 1.2, pon => { pon(0, ruido(.09, 40, 9000, 1)); pon(0, golpe(420, 160, 40, .5)); for (let i = 0; i < 16; i++) pon(Math.random() ** 1.6 * .7, metal([[3000 + Math.random() * 4200, .3, 40 + Math.random() * 40]], .12, .7 * (1 - i / 20))) });
RECETAS.cristal_pisa = sr => onda(sr, .5, pon => { for (let i = 0; i < 9; i++) { const q = Math.random() * .22; pon(q, ruido(.02, 90, 8600, .7)); pon(q, metal([[3600 + Math.random() * 3800, .2, 60]], .06, .5)) } });
RECETAS.cae_cepo = sr => RECETAS.cae_botiquin(sr); RECETAS.cae_radio = sr => RECETAS.cae_botiquin(sr);
function repartir(conRadio, cintas = 0) { // las radios solo sirven con gente en el edificio
 const l = [], pon = (tipo, id, p, mas) => l.push({ tipo, id, x: p.x, y: p.y, z: p.z, giro: Math.random() * 6.28, ...mas }), cofres = Object.entries(MUNDO.COFRES).flatMap(([id, v]) => v.map(c => ({ id, c }))); for (const { c } of cofres) c.ang = c.meta = 0;
 mezcla_(cofres.filter(q => q.c.que === 'armarito')).slice(0, 7).forEach(({ id, c }) => pon('botiquin', id, c.sitios[0], { cofre: c, giro: c.a, pie: 1 }));
 const gavetas = mezcla_(cofres.filter(q => q.c.cajon)); gavetas.slice(0, -2).forEach(({ id, c }, i) => c.sitios.slice(0, 1 + (i % 3 === 0)).forEach((p, k) => pon(['pila', 'moneda', 'refresco', 'pila', 'moneda'][(i * 2 + k) % 5], id, p, { cofre: c, giro: c.a + (Math.random() - .5) * .8 })));
 const cajas = mezcla_(cofres.filter(q => q.c.que === 'herramientas')).slice(0, -2).flatMap(({ id, c }, n) => mezcla_(c.sitios).slice(0, 1 + (n * 7 % 3 > 0) + (n % 4 === 0)).map(p => ({ id, c, p }))), que = mezcla_(cajas.map((_, i) => (conRadio ? ['fusible', 'llave', 'fusible', 'cepo', 'llave', 'fusible', 'llave'] : ['fusible', 'llave', 'fusible'])[i % (conRadio ? 7 : 3)])); // dos cajas se quedan vacías
 cajas.forEach(({ id, c, p }, i) => pon(que[i], id, p, { cofre: c, giro: c.a + (Math.random() - .5) * .7 }));
 const mesas = mezcla_(Object.entries(MUNDO.MESAS).flatMap(([id, v]) => v.map(m => ({ id, m })))), usadas = new Set(); for (const tipo of [...(cintas ? ['cinta'] : []), ...(conRadio ? ['radio'] : []), ...Object.keys(EN_MESA)]) { const [cu, muebles] = tipo === 'cinta' ? [cintas, ['mesa_taller', 'mostrador', 'mesilla', 'carrito', 'mesa_comedor', 'pupitre', 'lavadora']] : EN_MESA[tipo] || [3, ['mesa_taller', 'mostrador', 'mesilla', 'carrito', 'mesa_comedor']]; const doble = conRadio && /cinta|fusible/.test(tipo), sirve = q => muebles.includes(q.m.que) || doble && MUNDO.arriba(q.id) && ['mesilla', 'carrito'].includes(q.m.que), alta = doble ? mezcla_([...new Set(mesas.filter(q => MUNDO.arriba(q.id) && sirve(q) && !usadas.has(q)).map(q => q.id))])[0] : null; /* en línea, la primera cinta y el primer fusible, en el segundo piso */ let n = cu + (doble && tipo === 'fusible' ? 1 : 0); for (const q of alta ? [mesas.find(q => q.id === alta && sirve(q) && !usadas.has(q)), ...mesas] : mesas) { if (!n) break; if (usadas.has(q) || !sirve(q) || l.some(o => o.id === q.id && o.tipo === tipo && !o.cofre)) continue; usadas.add(q); pon(tipo, q.id, q.m); n-- } }
 if (conRadio) { // ladrillos junto a las paredes de los sitios de obra; botellas en el suelo de los pasillos y donde se bebe
  const tira = (tipo, cu, temas) => { const s = MUNDO.PASILLOS.filter(P => !P.ducto && !/ASEO/.test(P.nombre || '') && (!temas || temas.includes(P.tema))); for (let n = 0, k = 0; n < cu && k < 600 && s.length; k++) { const P = azar(s), w = azar(P.paredes); if (!w) continue; const i = P.ejes.indexOf(w.eje), d = w.a + .4 + Math.random() * Math.max(.1, w.b - w.a - .8), [x, z] = P.en(i, d, w.s * (P.A - .24)); if (!MUNDO.libre(...P.en(i, d, w.s * (P.A - .4)), P.id) || MUNDO.vanos(P.id).some(v => Math.hypot(v.m.x - x, v.m.z - z) < 1.1) || l.some(o => o.id === P.id && (o.tipo === tipo || Math.hypot(o.x - x, o.z - z) < .6))) continue; pon(tipo, P.id, { x, y: 0, z }); n++ } };
  tira('ladrillo', 9, ['tecnico', 'almacen', 'generador', 'lavanderia']); tira('botella', 9);
 }
 const suelos = MUNDO.PASILLOS.filter(P => !P.ducto && ['tecnico', 'almacen', 'generador', 'lavanderia'].includes(P.tema) && !/ASEO/.test(P.nombre || '')), altos = conRadio ? MUNDO.PASILLOS.filter(P => MUNDO.arriba(P.id) && !P.escalera) : []; for (let n = altos.length ? -1 : 0, k = 0; n < 5 && k < 500; k++) { const P = azar(n < 0 ? altos : suelos), /* en línea, un bidón más, en el segundo piso */ w = azar(P.paredes), d = w.a + .5 + Math.random() * Math.max(.1, w.b - w.a - 1), [x, z] = P.en(P.ejes.indexOf(w.eje), d, w.s * (P.A - .3)); if (!MUNDO.libre(...P.en(P.ejes.indexOf(w.eje), d, w.s * (P.A - .36)), P.id) || MUNDO.vanos(P.id).some(v => Math.hypot(v.m.x - x, v.m.z - z) < 1.3) || l.some(o => o.id === P.id && o.tipo === 'gasolina')) continue; pon('gasolina', P.id, { x, y: 0, z }); n++ }
 return l;
}

function entrar(id) {
 menu(); for (const k in teclas) teclas[k] = false;
 for (const p of MUNDO.PUERTAS_VIVAS) p.ang = p.meta = 0;
 yo = { id, x: 0, z: 4.3, yaw: 0, alza: -.06, t: 0, paso: 0, v: 0, alto: 0, luz: true, pila: 1, abajo: 0, dx: 0, dz: 0, aviso: '', tAviso: 0, cosas: repartir(), huecos: ['pila', null, null, null], sel: 0, recarga: 0, esc: null, gatea: null, riel: 0, vida: 1, aire: 1, sinAire: false, azucar: 0, reposo: 0, monedas: 0, uso: null, compra: null, gen: false, lee: null, mapa: 0, susto: 60 + Math.random() * 60, ronco: 0 };
 MUNDO.luzHasta = 0; for (const p of MUNDO.PUERTAS_VIVAS) p.sola = 0; HOJAS.forEach((h, n) => yo.cosas.push({ tipo: 'hoja', n, id: h.id, x: h.x, z: h.z, y: h.y || 0, giro: .3 + n }));
 MOCHILA.reinicia();
 $('ov').hidden = true; $('salir').hidden = false;
}
const RD = () => window.PASEO?.red; // con más gente en el edificio (assets/antena_vista.js), lo que cambia se pregunta aquí
function salir() { if (!yo || RD() && !RD().sale()) return; yo = null; MUNDO.luzHasta = 0; MUNDO.agachado = false; document.exitPointerLock?.(); history.replaceState(null, '', location.pathname); menu() }
const dice_ = (s, t = 2.2) => { yo.aviso = s; yo.tAviso = t };
const mirando = (x, z, l) => (-Math.sin(yo.yaw) * (x - yo.x) - Math.cos(yo.yaw) * (z - yo.z)) / (l || 1);
function puertaCerca() { // la que se tiene delante, a un brazo
 let mejor = null, d = 1.75;
 for (const v of MUNDO.vanos(yo.id)) { if (v.p.arco || v.p.rejilla) continue; const [u, w] = MUNDO.relativo(v.m, yo.x, yo.z), l = Math.hypot(u, w); if (l < d && (mirando(v.m.x, v.m.z, l) > .45 || l < .5)) { mejor = v; d = l } }
 return mejor;
}
/* las rejillas. De pie: cerrada, se abre; abierta, si miras al hueco entras a gatas y si miras a la tapa la cierras */
const haciaDonde = (x, y, z, ojos = deOjos()) => { const c = Math.cos(yo.alza), v = [-Math.sin(yo.yaw) * c, Math.sin(yo.alza), -Math.cos(yo.yaw) * c], d = [x - yo.x, y - ojos, z - yo.z], l = Math.hypot(...d) || 1; return (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / l };
const enVano = (m, u, w) => [m.x + u * Math.cos(m.a) + w * Math.sin(m.a), m.z - u * Math.sin(m.a) + w * Math.cos(m.a)];
function rejaCerca() { // {v, que: 'abrir' | 'entrar' | 'cerrar', mira}
 let mejor = null, d = 2; for (const v of MUNDO.vanos(yo.id)) { if (!v.p.rejilla) continue; const [u, w] = MUNDO.relativo(v.m, yo.x, yo.z), l = Math.hypot(u, w); if (w < .1 || l > d) continue; const h = mirando(v.m.x, v.m.z, l); if (h < .5) continue;
  if (!v.p.meta) { mejor = { v, que: 'abrir', mira: h }; d = l; continue }
  const a = v.p.ang, tapa = enVano(v.m, -.41 + .41 * Math.cos(a), .01 - .41 * Math.sin(a)); mejor = { v, que: haciaDonde(tapa[0], .42, tapa[1]) > haciaDonde(v.m.x, .42, v.m.z) + .015 ? 'cerrar' : 'entrar', mira: h }; d = l }
 return mejor;
}
const abreReja = v => { const no = RD()?.traba(v.p); if (no) { tocar('boton', .3, 0, 0, .1); return dice_(no) } v.p.meta = v.p.meta ? 0 : -1.9; tocar('rejilla', .6, 0, 0, .5); RD()?.puerta(v.p) }; // siempre hacia fuera del conducto
/* a gatas: un viaje corto por el hueco, con la cabeza bajando y la mirada hacia dentro */
function gatear(v, fuera) { const [u, w] = MUNDO.relativo(v.m, yo.x, yo.z); yo.gatea = { v, t: 0, u, w, fuera, pasado: false }; yo.v = 0; tocar('ropa', .35, 0, 0, .3) }
function gateando(dt) {
 const g = yo.gatea; g.t = Math.min(1, g.t + dt / (g.fuera ? 1.15 : 1.55)); const s = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), giro = Math.atan2, gira = (a, k) => { const d = a - yo.yaw; yo.yaw += giro(Math.sin(d), Math.cos(d)) * Math.min(1, dt * k) };
 const k1 = s(g.t / .42), k2 = s((g.t - .36) / .64), u = g.u * (1 - k1), w0 = g.fuera ? g.w : g.w + (.62 - g.w) * k1, w = w0 + ((g.fuera ? -.95 : -.62) - w0) * k2;
 const m = w >= 0 ? g.v.m : g.v.alla, [x, z] = w >= 0 ? enVano(m, u, w) : enVano(m, -u, -w); if (w < 0 && !g.pasado) { g.pasado = true; yo.id = g.v.otro; yo.yaw += g.v.alla.a + Math.PI - g.v.m.a; tocar('chapa0', .3, 0, 0, .7) }
 yo.x = x; yo.z = z; gira(w >= 0 ? m.a : m.a + Math.PI, 7); yo.alza += (-.04 - yo.alza) * Math.min(1, dt * 5); yo.paso += dt * 1.3;
 if (g.t >= 1) { yo.gatea = null; const P = MUNDO.dato(yo.id); if (P?.ducto) yo.riel = enRiel(P, yo.x, yo.z) }
}
/* dentro del conducto no se puede chocar: se avanza por su eje, hacia donde se mire */
const largoDe = P => P.ejes.reduce((a, e) => a + e.L, 0);
function deRiel(P, s) { for (const e of P.ejes) { if (s <= e.L || e === P.ejes[P.ejes.length - 1]) return [e.x + e.f[0] * s, e.z + e.f[1] * s]; s -= e.L } }
function enRiel(P, x, z) { let s = 0, mejor = 0, d = 1e9; for (const e of P.ejes) { const q = Math.max(0, Math.min(e.L, (x - e.x) * e.f[0] + (z - e.z) * e.f[1])), l = Math.hypot(e.x + e.f[0] * q - x, e.z + e.f[1] * q - z); if (l < d) { d = l; mejor = s + q } s += e.L } return mejor }
const bocaDe = (P, cabo) => { const m = cabo ? P.fin : { x: 0, z: 0 }; return MUNDO.vanos(P.id).find(v => Math.hypot(v.m.x - m.x, v.m.z - m.z) < .1) };
function arrastrarse(P, dt, av, la) {
 const L = largoDe(P), aqui = deRiel(P, yo.riel), anda = av || la; let lado = 0;
 if (anda) { const n = Math.hypot(av, la), s = Math.sin(yo.yaw), c = Math.cos(yo.yaw), d = [(-s * av + c * la) / n, (-c * av - s * la) / n], hacia = q => { const p = deRiel(P, Math.max(0, Math.min(L, yo.riel + q))), l = Math.hypot(p[0] - aqui[0], p[1] - aqui[1]); return l < .05 ? -1 : ((p[0] - aqui[0]) * d[0] + (p[1] - aqui[1]) * d[1]) / l }, a = hacia(.45), b = hacia(-.45); if (Math.max(a, b) > .2) lado = a > b ? 1 : -1; else if (Math.max(a, b) < -.9) lado = 0 }
 yo.v += ((lado ? 1.15 : 0) - yo.v) * Math.min(1, dt * 8); if (lado) yo.sentido = lado; const antes = yo.riel; yo.riel = Math.max(.32, Math.min(L - .32, yo.riel + yo.v * dt * (yo.sentido || 1)));
 [yo.x, yo.z] = deRiel(P, yo.riel); if (lado && av > 0) { const q = deRiel(P, Math.max(0, Math.min(L, yo.riel + lado * .7))), a = Math.atan2(yo.x - q[0], yo.z - q[1]) - yo.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(d) < 2) yo.yaw += d * Math.min(1, dt * 3.2) } // en los codos, la cabeza sigue al cuerpo
 if (lado && Math.abs(yo.riel - antes) < 1e-4) { const v = bocaDe(P, lado > 0); if (v && Math.abs(v.p.ang) > 1.5) gatear(v, true) } // la boca abierta: se sale solo con seguir
 return Math.abs(yo.riel - antes);
}
function tapaDentro(P) { const L = largoDe(P); for (const cabo of [0, 1]) { const v = bocaDe(P, cabo), l = cabo ? L - yo.riel : yo.riel; if (v && l < 1.1 && mirando(v.m.x, v.m.z, Math.hypot(v.m.x - yo.x, v.m.z - yo.z)) > .4) return v } return null }
/* el generador: con un fusible y gasolina da luz a todo el edificio un minuto y medio */
const GEN = (() => { const P = MUNDO.dato('zg'), c = P.cosas.find(c => c[0] === 'generador'), [x, z] = P.en(0, c[2], c[3] * (P.A - .52)); return { x, z } })();
RECETAS.motor = sr => onda(sr, 1.3, pon => pon(0, con(1.3, t => { const f = 31, p = (t * f) % 1; return (.5 * Math.exp(-p * 7) * Math.sin(6.283 * 74 * p / f * 3) + .22 * Math.sin(6.283 * 62 * t) + .06 * (Math.random() * 2 - 1)) * Math.min(1, t * 12, (1.3 - t) * 12) })));
RECETAS.arranque = sr => onda(sr, 2.4, pon => { for (let i = 0; i < 5; i++) { pon(i * .3, golpe(70, 30, 14, .7)); pon(i * .3, ruido(.16, 16, 700, .6)) } pon(1.5, con(.9, t => .5 * Math.sin(6.283 * (20 + 60 * t) * t) * Math.min(1, t * 6))) });
function conGenerador() {
 const l = Math.hypot(GEN.x - yo.x, GEN.z - yo.z); if (yo.id !== 'zg' || l > 1.7 || mirando(GEN.x, GEN.z, l) < .5 || MUNDO.luzHasta > yo.t) return null; const que = yo.gen ? 'gasolina' : 'fusible', i = yo.huecos.indexOf(que);
 return { d: mirando(GEN.x, GEN.z, l), txt: i < 0 ? que === 'fusible' ? 'Generador: falta un fusible' : 'Generador: falta gasolina' : que === 'fusible' ? 'Poner el fusible' : 'Echar gasolina y arrancar', haz: () => { if (i < 0) return tocar('boton', .3, 0, 0, .1); yo.huecos[i] = null; if (que === 'fusible') { yo.gen = true; return tocar('cambio', .5, 0, 0, .2) } yo.gen = false; tocar('arranque', .7, 0, 0, .5); MUNDO.luzDura = 92; MUNDO.luzHasta = yo.t + 92 } };
}
/* hojas sueltas de los cinco, y una que no es de nadie */
const HOJAS = [
 { id: 'rp', x: .1, z: 3, de: 'Monika', letra: 'Kalam', txt: ['Nikolas. Presente.', 'Claudenso. Presente.', 'Ethan. Presente.', 'Lenningo. Presente.', '', 'Digo mi nombre y contesta', 'otra voz.', 'La apunto igual.'] },
 { id: 'r104', x: .1, z: 3.1, de: 'Ethan', letra: 'Reenie Beanie', txt: ['En la 104 no se puede dormir,', 'el humo sube.', 'En la 101 tampoco.', '', 'He puesto mi canción bajita', 'para que sepáis en qué', 'cuarto estoy.'] },
 { id: 'tall', x: .1, z: 1.5, de: 'Claudenso', letra: 'Caveat', txt: ['SI SE VA LA LUZ:', 'un fusible y un bidón', 'en el generador.', '', 'Aguanta minuto y medio.', 'Luego vuelve lo de siempre.', 'No me esperéis abajo.'] },
 { id: 'w12c', x: -1.2, z: 1, de: 'Nikolas', letra: 'Shadows Into Light', txt: ['La máquina se traga las', 'monedas, pero con azúcar', 'se corre más.', '', 'Y una lata vacía, tirada', 'lejos, suena en todo el', 'pasillo. Dos veces y dos.'] },
 { id: 'h9b', x: 0, z: 1.6, de: 'Lenningo', letra: 'Homemade Apple', txt: ['toc. toc. toc.', '', 'Eso no lo he escrito yo.', 'Lo ha escrito alguien', 'con mi letra.'] },
 { id: 'dir', x: .1, z: 1.95, y: .865, de: '', letra: 'Special Elite', txt: ['Esta emisora no consta en', 'ningún registro.', 'Tampoco consta que se', 'contratara a un guardia.', '', 'Y sin embargo hay un turno', 'a su nombre, una taquilla', 'y un reloj.', '', 'No abrir hasta las seis.'] }
];
const leidas = () => { try { return JSON.parse(localStorage.getItem('panas-hojas')) || [] } catch { return [] } };
function leer(n) { yo.lee = { n, k: 0 }; yo.v = 0; tocar('ropa', .25, 0, 0, .1); const l = leidas(); if (!l.includes(n)) { l.push(n); try { localStorage.setItem('panas-hojas', JSON.stringify(l)) } catch {} } }
const PAGINAS = {};
function pagina(n) { // la hoja, escrita a mano: cada renglón algo torcido y con la tinta desigual
 const H = HOJAS[n], clave = n + document.fonts.status; if (PAGINAS[clave]) return PAGINAS[clave]; const c = Object.assign(document.createElement('canvas'), { width: 620, height: 800 }), x = c.getContext('2d'), r = dado('hoja' + n), mancha = (a, b, R, q) => { const d = x.createRadialGradient(a, b, 0, a, b, R); d.addColorStop(0, q); d.addColorStop(1, q.slice(0, 7) + '00'); x.fillStyle = d; x.fillRect(0, 0, 620, 800) };
 x.beginPath(); x.moveTo(14, 18); for (let i = 0; i <= 30; i++) x.lineTo(14 + i * 19.7, 14 + r() * 7); for (let i = 0; i <= 36; i++) x.lineTo(604 - r() * 6, 18 + i * 21.2); for (let i = 30; i >= 0; i--) x.lineTo(14 + i * 19.7, 786 - r() * (i > 22 ? 40 : 8)); x.closePath(); x.fillStyle = '#b8aa84'; x.fill(); x.clip();
 for (let i = 0; i < 34; i++) mancha(r() * 620, r() * 800, 40 + r() * 170, i % 3 ? '#5a421c2e' : '#e0d4ae3a'); for (let i = 0; i < 1500; i++) { x.fillStyle = r() < .5 ? '#3a240c1c' : '#fff4d022'; x.fillRect(r() * 620, r() * 800, 1 + r() * 7, 1) } x.strokeStyle = '#6a563422'; x.lineWidth = 2; for (const y of [268, 534]) { x.beginPath(); x.moveTo(0, y); x.lineTo(620, y + 4); x.stroke() }
 const tam = { 'Reenie Beanie': 54, 'Homemade Apple': 34, 'Special Elite': 32, 'Shadows Into Light': 42, Caveat: 46, Kalam: 38 }[H.letra], maq = H.letra === 'Special Elite'; H.txt.forEach((l, i) => { let px = 58 + r() * 8; const y = 122 + i * 62; for (const q of l) { x.save(); x.translate(px, y + (r() - .5) * (maq ? 2.4 : 3.4)); x.rotate((r() - .5) * (maq ? .02 : .05)); x.font = `${H.letra === 'Caveat' ? 700 : 400} ${tam}px '${H.letra}',cursive`; x.fillStyle = `rgba(${n === 4 ? '92,14,8' : '22,15,10'},${.68 + r() * .28})`; x.fillText(q, 0, 0); x.restore(); x.font = `${H.letra === 'Caveat' ? 700 : 400} ${tam}px '${H.letra}',cursive`; px += x.measureText(q).width } });
 if (H.de) { x.font = `${tam * .9}px '${H.letra}',cursive`; x.fillStyle = '#5a100acc'; x.textAlign = 'right'; x.fillText('— ' + H.de, 560, 742) } const d = x.createLinearGradient(0, 0, 620, 800); d.addColorStop(0, '#0000'); d.addColorStop(1, '#1a0e0466'); x.fillStyle = d; x.fillRect(0, 0, 620, 800); return PAGINAS[clave] = c;
}
/* muy de vez en cuando, una puerta que nadie ha tocado se entreabre */
function sola(dt) {
 for (const p of MUNDO.PUERTAS_VIVAS) if (p.sola > 0 && (p.sola -= dt) <= 0 && Math.abs(p.meta) < .6) p.meta = 0; if (RD() || yo.esc || yo.gatea || (yo.susto -= dt) > 0) return; yo.susto = 75 + Math.random() * 110;
 const l = MUNDO.vanos(yo.id).filter(v => { const d = Math.hypot(v.m.x - yo.x, v.m.z - yo.z); return !v.p.acero && !v.p.arco && !v.p.rejilla && !v.p.meta && !v.p.ang && d > 2.6 && d < 9 }); if (!l.length) return void (yo.susto = 12); const v = azar(l); v.p.meta = (v.desdeSala ? -1 : 1) * (.34 + Math.random() * .16); v.p.sola = 9; const a = Math.atan2(yo.x - v.m.x, yo.z - v.m.z) - yo.yaw; SONIDO.puerta('madera', true, .5, Math.max(-.9, Math.min(.9, -Math.sin(a))), .9);
}
/* la máquina de refrescos */
function maquinaCerca() { let mejor = null, d = 1.5; for (const q of MUNDO.MAQUINAS[yo.id] || []) { const [u, w] = MUNDO.relativo(q, yo.x, yo.z), l = Math.hypot(u, w); if (w > .3 && Math.abs(u) < .75 && l < d && mirando(q.x, q.z, l) > .6) { mejor = q; d = l } } return mejor }
function comprar(q) {
 if (yo.compra) return; if (!yo.monedas) { tocar('boton', .3, 0, 0, .1); return dice_('Necesitas una moneda') }
 yo.monedas--; yo.compra = { q, t: 1.32 }; RD()?.maquina?.(q); tocar('ranura', .6, 0, 0, .3);
}
/* lo que se coge es lo que se mira: hay que tenerlo delante de los ojos y, si está guardado, con la caja abierta */
const altoOjos = () => deOjos() + (GATAS - deOjos()) * yo.abajo;
function cosaCerca() { let mejor = null, m = .8; for (const o of yo.cosas) { if (o.id !== yo.id || o.vx != null && o.cae || o.cofre && o.cofre.ang < 1) continue; const l = Math.hypot(o.x - yo.x, o.z - yo.z); if (l > 1.6) continue; const h = Math.max(haciaDonde(o.x, (o.y || 0) + .06, o.z, altoOjos()), l < .75 && !o.y ? mirando(o.x, o.z, l) * .9 : 0); if (h > m) { m = h; mejor = o } } if (mejor) mejor.mira = m; return mejor }
function cofreCerca() { let mejor = null, m = .72; for (const c of MUNDO.COFRES[yo.id] || []) { const l = Math.hypot(c.x - yo.x, c.z - yo.z); if (l > 1.6) continue; const h = haciaDonde(c.x, c.y + (c.que === 'armarito' || c.cajon ? 0 : .12), c.z, altoOjos()); if (h > m) { m = h; mejor = { c, d: h } } } return mejor }
const destapar = c => { c.meta = c.meta ? 0 : c.tope; tocar(c.cajon ? c.meta ? 'gaveta_abre' : 'gaveta_cierra' : (c.que === 'armarito' ? 'armarito' : 'cajon') + (c.meta ? '_abre' : '_cierra'), .55, 0, 0, .25); RD()?.cofre(c) };

/* esconderse: el hueco más a mano. Se mide desde delante, que es por donde se entra */
function esconditeCerca() { let mejor = null, d = 1.55; for (const q of MUNDO.ESCONDITES[yo.id] || []) { const f = q.t === 'dentro' ? .72 : .3, x = q.x + Math.sin(q.a) * f, z = q.z + Math.cos(q.a) * f, l = Math.min(Math.hypot(x - yo.x, z - yo.z), Math.hypot(q.x - yo.x, q.z - yo.z) - .15), c = Math.hypot(q.x - yo.x, q.z - yo.z); if (l < d && (mirando(q.x, q.z, c) > .55 || c < .6)) { mejor = q; d = l } } return mejor }
function esconderse(q) { yo.esc = { q, k: 0, sale: false, de: { x: yo.x, z: yo.z, yaw: yo.yaw, alza: yo.alza }, luz: yo.luz, soplo: 1.2, base: q.a + Math.PI }; yo.v = 0; tocar(q.t === 'dentro' ? q.mat === 'chapa' ? 'taquilla_abre' : 'ropero_abre' : 'ropa', .6, 0, 0, .35) }
function salirDeAhi() { const e = yo.esc; if (e.sale) return; e.sale = true; yo.luz = e.luz; tocar(e.q.t === 'dentro' ? e.q.mat === 'chapa' ? 'taquilla_abre' : 'ropero_abre' : 'ropa', .5, 0, 0, .35) }
const suave = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
function oculto(dt) { // dentro de un mueble: la puerta se abre, entras, te das la vuelta y se cierra delante. Es la puerta de verdad: no se mueve contigo
 const e = yo.esc, q = e.q, dentro = q.t === 'dentro', antes = e.k; e.k = Math.max(0, Math.min(1, e.k + dt / (dentro ? 1.5 : .62) * (e.sale ? -1 : 1)));
 yo.luz = e.luz && e.k < .4; if (dentro) { q.ang = e.k < .26 ? q.reposo + (1.65 - q.reposo) * suave(e.k / .26) : e.k < .7 ? 1.65 : 1.65 - 1.62 * suave((e.k - .7) / .3); if (!e.sale && antes < .97 && e.k >= .97) tocar(q.mat === 'chapa' ? 'taquilla_cierra' : 'ropero_cierra', .5, 0, 0, .15) }
 if (e.sale && e.k <= 0) { Object.assign(yo, { x: e.de.x, z: e.de.z }); if (dentro) q.ang = q.reposo; yo.esc = null; return null }
 const s = dentro ? suave((e.k - .2) / .5) : suave(e.k), lim = dentro ? 1.25 : 1.05, d = v => Math.atan2(Math.sin(v), Math.cos(v)); if (e.k < 1 && !e.sale) { const q = d(e.base - yo.yaw), v = dentro ? e.k > .3 ? 1 : 0 : 1, m = dt * 6.2 * Math.min(1, (e.k - (dentro ? .3 : 0)) * 6 + .15); yo.yaw += Math.max(-m, Math.min(m, q * Math.min(1, dt * 9))) * v } else if (!e.sale) yo.yaw = e.base + Math.max(-lim, Math.min(lim, d(yo.yaw - e.base))); yo.alza = Math.max(dentro ? -1 : -.5, Math.min(dentro ? .7 : .35, yo.alza));
 if (!e.sale && (e.soplo -= dt) <= 0) { e.soplo = 3.3 + Math.random() * .7; soplo(1.1, 260, 620, .05, 0); setTimeout(() => yo?.esc && soplo(1.3, 520, 190, .065, 0), 1300) } // tu propia respiración
 return { s, x: e.de.x + (q.x - e.de.x) * s, z: e.de.z + (q.z - e.de.z) * s, y: q.y + (1 - s) * (deOjos() - q.y) + Math.sin(yo.t * 1.9) * .006, q };
}
/* la mochila: cuatro huecos y ni uno más */
function coger(o) {
 if (o.tipo === 'hoja') return leer(o.n);
 if (o.tipo === 'moneda') { RD()?.coge(o); yo.cosas.splice(yo.cosas.indexOf(o), 1); yo.monedas++; return tocar('cae_moneda', .35, 0, 0, .1) } // al bolsillo: no ocupa hueco
 if (RD()?.tope === 0) { tocar('boton', .25, 0, 0, .1); return dice_('El explorador solo lleva la linterna') } const i = yo.huecos[yo.sel] ? yo.huecos.indexOf(null) : yo.sel; if (i < 0) { MOCHILA.golpe(.7); tocar('boton', .25, 0, 0, .1); return dice_('No puedes cargar con nada más') }
 RD()?.coge(o); yo.cosas.splice(yo.cosas.indexOf(o), 1); yo.huecos[i] = o.tipo; yo.sel = i; tocar('ropa', .3, 0, 0, .1); tocar('cae_' + o.tipo, .22, 0, .2, .05);
}
function soltar() {
 const tipo = yo.huecos[yo.sel]; if (!tipo || yo.F?.quieto || yo.esc || yo.gatea || yo.uso || yo.recarga > 0) return; let x = yo.x, z = yo.z; for (const d of [.7, .45, .2]) { const a = yo.x - Math.sin(yo.yaw) * d, b = yo.z - Math.cos(yo.yaw) * d; if (MUNDO.libre(a, b, yo.id)) { x = a; z = b; break } }
 yo.huecos[yo.sel] = null; yo.cosas.push({ tipo, id: yo.id, x, z, y: MUNDO.dato(yo.id)?.ducto ? .25 : .95, vy: 0, giro: yo.yaw + .5, vuelta: .5 + Math.random() * .5, cae: true, suena: true }); RD()?.suelta(yo.cosas[yo.cosas.length - 1]); tocar('ropa', .2, 0, 0, .1);
}
/* Q: beber, curarse o tirar la lata lejos, que hace ruido */
function usarMano() {
 const tipo = yo.huecos[yo.sel]; if (yo.F || yo.esc || yo.gatea || yo.uso || yo.lee || yo.recarga > 0) return;
 if (tipo === 'refresco') { yo.uso = { tipo, t: 1.9 }; return tocar('trago', .55, 0, 0, .15) }
 if (tipo === 'botiquin') { if (yo.vida >= 1) return dice_('No estás herido'); yo.uso = { tipo, t: 2.2 }; return tocar('venda', .5, 0, 0, .15) }
 if (tipo === 'cepo' || tipo === 'radio') { if (!RD()) return; let x = yo.x, z = yo.z; for (const d of [.75, .5, .25]) { const a = yo.x - Math.sin(yo.yaw) * d, b = yo.z - Math.cos(yo.yaw) * d; if (MUNDO.libre(a, b, yo.id)) { x = a; z = b; break } } yo.huecos[yo.sel] = null; RD().planta(tipo, x, z); return tocar(tipo === 'cepo' ? 'cierra_acero1' : 'cambio', tipo === 'cepo' ? .3 : .5, 0, 0, .2) }
 const v = { lata: 7.5, ladrillo: 6.4, botella: 7.6 }[tipo]; if (!v) return; if (yo.tira > 0) return; yo.tira = .55; yo.suelta_ = { tipo, v }; tocar('ropa', .25, 0, 0, .1);
}
function lanza() { // sale de la mano cuando el brazo llega delante
 const { tipo, v } = yo.suelta_; yo.suelta_ = null; if (yo.F?.quieto || yo.huecos[yo.sel] !== tipo) return; yo.huecos[yo.sel] = null; const c = Math.cos(yo.alza);
 yo.cosas.push({ tipo, id: yo.id, x: yo.x, z: yo.z, y: 1.4 - .95 * yo.abajo, vx: -Math.sin(yo.yaw) * c * v, vz: -Math.cos(yo.yaw) * c * v, vy: Math.sin(yo.alza) * v + 1.6, giro: yo.yaw, vuelta: 9, cae: true, suena: true }); RD()?.suelta(yo.cosas[yo.cosas.length - 1]);
}
function usando(dt) {
 if (yo.uso && (yo.uso.t -= dt) <= 0) { const i = yo.sel, { tipo } = yo.uso; yo.uso = null; if (yo.huecos[i] === tipo) { if (tipo === 'refresco') { yo.huecos[i] = 'lata'; yo.aire = 1; yo.sinAire = false; yo.azucar = 25 } else { yo.huecos[i] = null; yo.vida = 1; RD()?.cura() } } }
 if (yo.compra && (yo.compra.t -= dt) <= 0) { const { q } = yo.compra; yo.compra = null; const [x, z] = enVano(q, -.09, .62); yo.cosas.push({ tipo: 'refresco', id: q.id, x, z, y: .3, vy: 0, giro: q.a + 1, vuelta: 1, cae: true }); RD()?.suelta(yo.cosas[yo.cosas.length - 1]) }
}
function rueda(o, dt) { // lo lanzado va por el aire, rebota en las paredes y cruza las puertas abiertas
 for (let n = 0, k = 4; n < k; n++) { const x = o.vx * dt / k, z = o.vz * dt / k, id = o.id, p = { id, x: o.x, z: o.z, yaw: 0 }; MUNDO.paso(p, x, z); if (p.id !== id) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), a = o.vx, b = o.vz; o.vx = a * c + b * s; o.vz = -a * s + b * c } else { const choca = (d, v) => Math.abs(d) < Math.abs(v) * .5; const cx = choca(p.x - o.x, x), cz = choca(p.z - o.z, z); if (cx) o.vx *= -.35; if (cz) o.vz *= -.35; if ((cx || cz) && Math.hypot(o.vx, o.vz) > .7) tocar('cae_lata', .35, 0, 0, .6) } Object.assign(o, { id: p.id, x: p.x, z: p.z }) }
}
function caen(dt) { for (const o of yo.cosas) if (o.cae) { if (o.vx != null) { rueda(o, dt); if (o.y <= .001) { o.vx *= 1 - Math.min(1, dt * 3); o.vz *= 1 - Math.min(1, dt * 3) } } o.vy -= 9.8 * dt; o.y += o.vy * dt; o.giro += o.vuelta * dt * 2; if (o.y <= 0) { o.y = 0; if (o.tipo === 'botella' && o.vx != null && RD()) { o.cae = false; o.vx = o.vz = 0; o.suena = false; continue } if (o.suena || o.vy < -1.4) tocar('cae_' + o.tipo, o.suena ? .6 : .2, 0, 0, .45); o.suena = false; if (o.vx != null) { o.vx *= .6; o.vz *= .6 } o.vy *= o.tipo === 'lata' ? -.42 : -.26; if (o.vy < .35) { o.vy = 0; o.cae = o.vx != null && Math.hypot(o.vx, o.vz) > .15 } } } }
function recargar() { // a oscuras mientras dura
 if (yo.F?.quieto || yo.recarga > 0 || yo.pila > .9 || yo.uso || yo.gatea) return; const i = yo.huecos[yo.sel] === 'pila' ? yo.sel : yo.huecos.indexOf('pila'); if (i < 0) return dice_('No llevas pilas'); yo.huecos[i] = null; yo.recarga = 1.6; tocar('cambio', .6, 0, 0, .15);
}
function usar() {
 if (yo.F) return yo.F.e?.();
 if (yo.lee) { yo.lee = null; return tocar('ropa', .2, 0, 0, .1) } if (yo.gatea || yo.uso) return; if (yo.esc) return yo.esc.k > .5 && salirDeAhi();
 const q = delante(); if (q) q.haz();
}
/* de todo lo que se tiene a mano, lo que más de frente se mira */
function delante() {
 const P = MUNDO.dato(yo.id); if (P?.ducto) { const o = cosaCerca(); if (o) return { o, haz: () => coger(o) }; const v = tapaDentro(P); return v && { txt: v.p.meta ? 'Cerrar la rejilla' : 'Abrir la rejilla', haz: () => abreReja(v) } }
 const l = [], o = cosaCerca(), f = cofreCerca(), q = esconditeCerca(), v = puertaCerca(), r = rejaCerca(), m = maquinaCerca(), G = conGenerador(), de = (x, z) => mirando(x, z, Math.hypot(x - yo.x, z - yo.z));
 if (q) l.push({ d: de(q.x, q.z), txt: 'Esconderse', haz: () => esconderse(q) }); if (v) l.push({ d: de(v.m.x, v.m.z), txt: v.p.meta ? 'Cerrar' : 'Abrir', haz: () => abrir(v) });
 if (r) l.push({ d: r.mira, txt: { abrir: 'Abrir la rejilla', cerrar: 'Cerrar la rejilla', entrar: 'Entrar a ventilación' }[r.que], haz: () => r.que === 'entrar' ? gatear(r.v) : abreReja(r.v) });
 if (m && !yo.compra) l.push({ d: de(m.x, m.z) * (yo.monedas ? 1 : .7), /* sin monedas no tapa la lata que acaba de caer */ txt: yo.monedas ? 'Echar una moneda' : 'Máquina: hace falta una moneda', haz: () => comprar(m) });
 if (G) l.push(G); if (f && !(o?.cofre === f.c)) l.push({ d: f.d + .02, txt: (f.c.meta ? 'Cerrar ' : 'Abrir ') + (f.c.cajon ? 'el cajón' : f.c.que === 'armarito' ? 'el botiquín' : 'la caja'), haz: () => destapar(f.c) }); if (o) l.push({ d: o.mira + .06, o, haz: () => coger(o) });
 if (RD()) l.push(...RD().cerca(yo, de)); return l.sort((a, b) => b.d - a.d)[0] || null;
}
function abrir(v) { const no = RD()?.traba(v.p); if (no) { tocar('ropero_cierra', .4, 0, 0, .3); return dice_(no) } v.p.sola = 0; if (Math.abs(v.p.meta) < .6) v.p.meta = 0;
 v.p.meta = v.p.meta ? 0 : v.desdeSala ? ABIERTA : -ABIERTA; // siempre se abre hacia el otro lado
 RD()?.puerta(v.p); SONIDO.puerta(v.p.acero ? 'acero' : 'madera', !!v.p.meta, .48);
}
function puertas(dt) {
 for (const p of MUNDO.PUERTAS_VIVAS) {
  if (p.meta && !p.rejilla && !(p.sola > 0) && !RD()) { // se cierra sola cuando te alejas
   const v = MUNDO.vanos(yo.id).find(q => q.p === p); if (!v || Math.hypot(yo.x - v.m.x, yo.z - v.m.z) > 4.2) p.meta = 0;
  }
 }
 MUNDO.puertas(dt, 1, p => p.rejilla ? tocar('rejilla', .5, 0, 0, .6) : SONIDO.portazo(p.acero ? 'acero' : 'madera', .5)); for (const k in MUNDO.COFRES) for (const c of MUNDO.COFRES[k]) if (c.ang !== c.meta) { const d = c.meta - c.ang; c.ang += Math.sign(d) * Math.min(Math.abs(d), dt * (1.2 + 3 * Math.min(1, Math.abs(d)))) }
}
function mover(dx, dz) { // un paso; si cruza una puerta, sigue en el otro lado sin que se note
 const g = MUNDO.paso(yo, dx, dz); if (g) { const c = Math.cos(g), s = Math.sin(g), ex = yo.dx, ez = yo.dz; yo.dx = ex * c + ez * s; yo.dz = -ex * s + ez * c }
}
function objetos(id, K, sombra) { RD()?.objetos(id, K, sombra); // cada cosa, donde está de verdad; la que se tiene delante de los ojos brilla un poco más
 for (const o of yo.cosas) if (o.id === id && !(o.cofre && o.cofre.ang < .03)) { const y = (o.y || 0) + (o.y && !o.cae ? 0 : MUNDO.piso(id, o.x, o.z)), mira = o === yo.foco ? .1 + .05 * Math.sin(yo.t * 5) : 0;
  if (o.tipo === 'hoja') sombra || K.pinta(K.caja(.23, .004, .31, 0), K.TX.hoja, K.M(K.T(o.x, y + .012, o.z), K.RY(o.giro)), { tono: [1, .95, .8], emite: .1 + mira });
  else K.prop(OBJ[o.tipo].modelo, o.pie ? K.M(K.T(o.x, y + .128, o.z), K.RY(o.giro), K.RX(Math.PI / 2)) : K.M(K.T(o.x - (o.cofre?.cajon ? Math.sin(o.cofre.a) * o.cofre.cajon * (1 - MUNDO.sale(o.cofre)) : 0), y, o.z - (o.cofre?.cajon ? Math.cos(o.cofre.a) * o.cofre.cajon * (1 - MUNDO.sale(o.cofre)) : 0)), K.RY(o.giro), K.RZ(o.cae ? Math.sin(o.y * 5) * .35 : 0)), sombra ? undefined : { tono: OBJ[o.tipo].tono, emite: (o.tipo === 'moneda' ? .07 : .02) + mira }) }
}
/* el mapa va en la muñeca izquierda: con Tab se levanta el brazo y la pantalla se enciende */
let PULSERA = null;
function mano(K) {
 if (yo.mapa < .01) return; const k = suave(yo.mapa), on = Math.max(0, Math.min(1, (yo.mapa - .55) / .3)); PULSERA = PULSERA || K.vivo(400, 316); if (yo.mapa > .4 && (yo.t < (PULSERA.v ?? -9) || yo.t - (PULSERA.v ?? -9) > (K.baja ? .14 : .08))) { PULSERA.v = yo.t; PULSERA.x.globalAlpha = 1; PULSERA.x.drawImage(PLANO.imagen(yo, { t: yo.t, ...RD()?.mapa() }), 0, 0); if (on < 1) { PULSERA.x.globalAlpha = 1 - on; PULSERA.x.fillStyle = '#021208'; PULSERA.x.fillRect(0, 0, 400, 316); PULSERA.x.globalAlpha = 1 } K.sube(PULSERA.t, PULSERA.c) }
 const o = K.ojo, { M, T, RX, RY, RZ } = K, bota = calma ? 0 : Math.sin(yo.paso * Math.PI) * .0022, m = M(T(o.x, o.y, o.z), RY(o.yaw), RX(o.alza), T(.03 - .1 * (1 - k), .004 - .26 * (1 - k) + Math.abs(bota) + Math.sin(yo.t * 1.3) * .0011, -.212 - .03 * (1 - k)), RZ(.05 + .7 * (1 - k)), RX(-.1 - .9 * (1 - k)), RY(.05));
 K.encima(() => { K.prop('sa_pulsera', m, { tono: [.8, .78, .74], emite: .1 + .16 * on }); K.pinta(K.caja(.122, .0964, .0006, 0), PULSERA.t, M(m, T(-.015, 0, .0487)), { emite: 1.15 * on + .05 }) });
}
function linterna(dt) { // gasta pila y al final parpadea; las pilas las cambias tú
 if (yo.recarga > 0) { yo.recarga -= dt; if (yo.recarga <= .15 && yo.pila < 1) { yo.pila = 1; yo.luz = !yo.esc } return 0 }
 if (!yo.luz) return 0; yo.pila = Math.max(0, yo.pila - dt / (RD() ? PILA * 2 : PILA)) /* en línea dura el doble */; if (!yo.pila) return !calma && Math.sin(yo.t * 23) * Math.sin(yo.t * 3.1) > .1 ? .08 : .14;
 const floja = yo.pila < .12 && !calma && Math.sin(yo.t * 31) * Math.sin(yo.t * 4.7) > .35 ? .25 : 1;
 return (.95 + .05 * Math.sin(yo.t * 41)) * floja * (RD()?.floja ?? 1) * (!calma && Math.sin(yo.t * .7) * Math.sin(yo.t * 2.9) > .95 ? .3 : 1);
}
function aguante(dt, corre) { // diez segundos de carrera; si se acaba, hay que recuperar el aliento
 yo.azucar = Math.max(0, yo.azucar - dt); if (corre) { yo.reposo = RD() ? 1.5 : .9; if (!yo.azucar) yo.aire = Math.max(0, yo.aire - dt / (RD()?.fuelle || 10)) } else if ((yo.reposo -= dt) <= 0) yo.aire = Math.min(1, yo.aire + dt / (RD()?.respira || 9));
 if (!yo.aire && !yo.sinAire) { yo.sinAire = true; yo.jadeo = 0 } if (yo.sinAire && yo.aire > .35) yo.sinAire = false;
 if (yo.sinAire && (yo.jadeo -= dt) <= 0) { yo.jadeo = 1.05; soplo(.4, 420, 900, .11, 0); setTimeout(() => yo && soplo(.45, 800, 300, .12, 0), 430) }
}
RECETAS.chispas = sr => onda(sr, 1.1, pon => { for (let i = 0; i < 15; i++) { const q = Math.random() ** 1.7 * .8; pon(q, ruido(.02 + Math.random() * .03, 90, 7800, .8 * (1 - q))) } pon(0, con(.5, t => .3 * Math.sign(Math.sin(628 * t)) * Math.exp(-t * 9) * (Math.sin(t * 210) > 0 ? 1 : .2))) });
function cerca_(dt) { // lo que gotea y lo que chisporrotea, a su hora y a su distancia
 for (const v of O3D.hazSala(yo.id).vapores || []) { if (!v.gotas && !v.chispas) continue; const l = Math.hypot(v.p[0] - yo.x, v.p[2] - yo.z); if (l > 6) continue; const n = v.n || 0, T0 = v.gotas ? 1.15 + (n * .37 % 1) * 1.3 : 5.3, f = v.gotas ? .5 + Math.sqrt(v.p[1] / 4.9) : 0, k = Math.floor((yo.t + n * (v.gotas ? 2.3 : 1.7) - f) / T0); if (v.vez != null && v.vez !== k) { const a = Math.atan2(yo.x - v.p[0], yo.z - v.p[2]) - yo.yaw, pan = Math.max(-.9, Math.min(.9, -Math.sin(a))); tocar(v.gotas ? 'gota' : 'chispas', (v.gotas ? .13 : .3) * (1 - l / 6.5), pan, 0, .5) } v.vez = k }
}
function ciclo(dt) { // true: este fotograma es del paseo y el juego normal no dibuja
 if (pendiente && !$('carga') && O3D?.esViva(pendiente)) { const id = pendiente; pendiente = 0; entrar(id) }
 if (!yo) return false;
 yo.t += dt; yo.tAviso -= dt; SONIDO.prepara(); Object.assign(MUNDO.oficina, { t: yo.t, hora: 0, e: 100, apagado: false, guardia: false, I: false, D: false, pI: 0, pD: 0, lI: false, lD: false, ...RD()?.oficina });
 const F = yo.F = RD()?.forzado(yo, dt) || null; if (!F?.sinFlechas) yo.yaw += ((teclas.arrowleft ? 1 : 0) - (teclas.arrowright ? 1 : 0)) * dt * 2;
 const P = MUNDO.dato(yo.id), tubo = !!P?.ducto, viaja = !!yo.gatea, bajo = tubo || viaja && yo.gatea.t < .8 || !!yo.agacha || !!F?.bajo; if (teclas.shift && yo.agacha && !tubo && !viaja && (teclas.w || teclas.a || teclas.s || teclas.d) && !yo.sinAire) yo.agacha = false; // echar a correr te pone de pie
 MUNDO.agachado = false; yo.abajo += ((bajo ? 1 : 0) - yo.abajo) * Math.min(1, dt * 7);
 const ve = teclas.tab && !F && !yo.esc && !yo.gatea && !yo.lee ? 1 : 0; if (ve && !yo.mapa) tocar('pulsera', .4, -.3, 0, .1); yo.mapa = Math.max(0, Math.min(1, yo.mapa + dt * (ve ? 3 : -4)));
 yo.tira = Math.max(0, (yo.tira || 0) - dt); if (yo.suelta_ && yo.tira < .3) lanza(); caen(dt); usando(dt); const E = yo.esc && oculto(dt), quieto = E || viaja || yo.lee || F?.quieto, av = quieto ? 0 : (teclas.w || teclas.arrowup ? 1 : 0) - (teclas.s || teclas.arrowdown ? 1 : 0), la = quieto ? 0 : (teclas.d ? 1 : 0) - (teclas.a ? 1 : 0), anda = av || la;
 const corre = anda && !bajo && teclas.shift && !yo.sinAire && !yo.uso; yo.corre = !!corre && yo.v > 2; yo.bajo_ = !!bajo; aguante(dt, corre && yo.v > 2); let hecho = 0;
 if (viaja) gateando(dt); else if (tubo) hecho = arrastrarse(P, dt, av, la); else {
 yo.v += ((anda ? (F?.v ?? (bajo ? 1.05 : corre ? 3.3 : yo.uso ? 1.1 : 1.7)) * (RD()?.vel() || 1) : 0) - yo.v) * Math.min(1, dt * 9); // arranca y frena con peso
 if (anda) { const n = Math.hypot(av, la), s = Math.sin(yo.yaw), c = Math.cos(yo.yaw); yo.dx = (-s * av + c * la) / n; yo.dz = (-c * av - s * la) / n }
 const largo = yo.v * dt, trozos = Math.ceil(largo / .08) || 1;
 for (let i = 0; i < trozos; i++) { const x = yo.x, z = yo.z, id = yo.id; mover(yo.dx * largo / trozos, yo.dz * largo / trozos); hecho += id === yo.id ? Math.hypot(yo.x - x, yo.z - z) : largo / trozos } }
 puertas(dt); cerca_(dt); sola(dt); if (MUNDO.luzHasta > yo.t && (yo.ronco -= dt) <= 0) { yo.ronco = 1.22; tocar('motor', yo.id === 'zg' ? .4 : /^p4-1/.test(yo.id) ? .14 : .035, 0, 0, .3) }
 yo.alto += (MUNDO.piso(yo.id, yo.x, yo.z) - yo.alto) * Math.min(1, dt * 11);
 const antes = Math.floor(yo.paso); yo.paso += hecho / (bajo ? .5 : .72);
 if (Math.floor(yo.paso) !== antes) { const lado = antes % 2 ? .16 : -.16; if (tubo) tocar('chapa' + (antes % 3), .3, lado * 2, 0, .8); else SONIDO.paso(MUNDO.pisada(yo.id, yo.x, yo.z), corre ? .8 : bajo ? .2 : .48, lado) }
 const CA = CAMARA.mira(dt, { paso: yo.paso, v: yo.v, corre: yo.corre, bajo: yo.bajo_, yaw: yo.yaw, lado: la, frente: av, aire: yo.aire, herido: RD()?.herido, quieto: E || viaja || F?.quieto }), libre_ = E || F?.y != null ? 0 : 1; CAMARA.respira(dt); const chispazo = yo.id !== 'O' && MUNDO.destello(yo.id, yo.t) > 0; if (chispazo && !yo.chispazo && yo.t - (yo.tZumba || 0) > .6) { yo.tZumba = yo.t; tocar('zumba', .16, Math.random() - .5, 0, .4) } yo.chispazo = chispazo;
 g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
 if (F?.pinta) F.pinta(g, dt); else O3D.salaViva([], yo.id, yo.t, O3D.hazSala(yo.id).color || LUZ[yo.id], g, { x: E ? E.x : yo.x + Math.cos(yo.yaw) * CA.x * libre_, y: F?.y ?? (E ? E.y : altoOjos() + CA.y + yo.alto), z: E ? E.z : yo.z - Math.sin(yo.yaw) * CA.x * libre_, adapta: F?.caja ? 2 : F?.y != null && F.quieto ? 1 : E && E.s > .5 ? E.q.t === 'dentro' ? 2 : 1 : 0, yaw: yo.yaw + CA.yaw * libre_, alza: yo.alza + CA.alza * (F?.quieto && F.y != null ? 0 : 1), giro: (F?.giro || 0) + CA.giro * libre_, mundo: MUNDO, humo: RD()?.humo, objetos, mano, quienes: RD()?.quienes, focos: RD()?.focos, clara: RD() ? 1 : 0, torcha: (RD() ? 1.7 : 1) * (F?.y != null && F.quieto ? 0 : 1) * linterna(dt) * (1 - .55 * suave(yo.mapa)) });
 RD()?.tras?.(g, dt); MUNDO.parpadeo = Math.max(0, MUNDO.parpadeo - dt); AMBIENTE.paso(dt, P?.tema || yo.id, RD()?.peligro || 0);
 grano(.05); vineta(.55); marcador(dt, E);
 return true;
}
function marcador(dt, E) {
 MOCHILA.dibuja(g, { huecos: yo.huecos, sel: yo.sel, pila: yo.pila, recarga: yo.recarga, dt, t: yo.t, esconde: E ? E.s : yo.F?.y != null ? 1 : suave(yo.mapa * 1.3) });
 MOCHILA.estado(g, { vida: yo.vida, aire: yo.aire, sinAire: yo.sinAire, azucar: yo.azucar, monedas: yo.monedas, t: yo.t, esconde: E ? E.s : yo.F?.y != null ? 1 : suave(yo.mapa * 1.3) });
 const nada = yo.F || E || yo.gatea || yo.uso || yo.lee || yo.mapa > .3, q = !nada && delante(), o = q && q.o, lleno = (yo.foco = o || null) && o.tipo !== 'moneda' && o.tipo !== 'hoja' && !yo.huecos.includes(null);
 const [tecla, txt] = E ? E.s > .9 ? ['E', 'Salir'] : ['', ''] : yo.tAviso > 0 ? ['', yo.aviso] : lleno ? ['G', 'Soltar ' + OBJ[yo.huecos[yo.sel]].nombre.toLowerCase()] : yo.lee ? ['E', 'Dejar la hoja  ' + leidas().length + '/' + HOJAS.length] : o?.tipo === 'hoja' ? ['E', 'Leer la hoja'] : o ? ['E', 'Coger ' + OBJ[o.tipo].nombre.toLowerCase()] : q ? ['E', q.txt] : yo.uso ? ['', yo.uso.tipo === 'refresco' ? 'Bebiendo...' : 'Curándote...'] : ['', ''];
 if (yo.lee) { const c = pagina(yo.lee.n), k = yo.lee.k = Math.min(1, yo.lee.k + dt * 4), s = 1 - (1 - k) ** 3; g.save(); g.globalAlpha = .62 * s; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360); g.globalAlpha = s; g.translate(320, 158 + (1 - s) * 60); g.rotate(-.02 + (1 - s) * .1); g.shadowColor = '#000'; g.shadowBlur = 24; g.drawImage(c, -116, -149, 232, 299); g.restore() }
 const bajo_ = E || yo.lee; MOCHILA.aviso(g, bajo_ ? 'dentro' : 'accion', tecla, txt, 320, bajo_ ? 330 : 229, dt); if (bajo_) MOCHILA.aviso(g, 'accion', '', '', 320, 229, dt); else MOCHILA.aviso(g, 'dentro', '', '', 320, 330, dt);
 const baja_ = yo.pila < .2 && yo.recarga <= 0, hay = yo.huecos.includes('pila'); yo.sinPila = baja_ && !hay ? (yo.sinPila || 0) + dt : 0; // sin repuesto, se avisa un rato y no se insiste
 MOCHILA.aviso(g, 'pila', baja_ && hay ? 'R' : '', baja_ && hay ? 'Cambiar pilas' : baja_ && yo.sinPila < 5 ? 'Se acaban las pilas' : yo.recarga > 0 ? 'Cambiando pilas...' : '', 320, 258, dt, 14, baja_);
 RD()?.marcador(g, dt); if (!yo) return; if (yo.t < 14 && !RD() && !MOVIL) { g.save(); g.globalAlpha = Math.min(1, (14 - yo.t) / 2); g.font = "11px 'VT323',Consolas,monospace"; g.textAlign = 'left'; ['WASD andar  ·  Shift correr  ·  C agacharse y levantarse', 'E lo que tienes delante  ·  Q usar lo de la mano', 'F linterna  ·  R cambiar pilas', '1-4 elegir  ·  G soltar  ·  Tab mapa  ·  Esc salir'].forEach((s, i) => { g.fillStyle = '#000d'; g.fillText(s, 15, 45 + i * 13); g.fillStyle = '#7dffa8'; g.fillText(s, 14, 44 + i * 13) }); g.restore() }
}
const mirar = e => { const v = .0024 * (RD() ? window.VOZ?.AJ.sens ?? 1 : 1); const [x, y] = RATON(e); yo.yaw -= x * v; yo.alza = Math.max(-1.35, Math.min(1.35, yo.alza - y * v)) }; // en línea, a la sensibilidad de cada uno
addEventListener('keydown', e => {
 if (!yo) return;
 e.stopImmediatePropagation(); const k = e.key.toLowerCase(); if (k.startsWith('arrow') || k === ' ' || k === 'tab') e.preventDefault();
 if (RD()?.tecla?.(k, e.repeat)) return; teclas[k] = true; if (k === 'c' && !e.repeat) yo.agacha = !yo.agacha; // agacharse: una vez para bajar y otra para subir
 if (k === 'e' && !e.repeat) usar();
 if (k === 'r' && !e.repeat) recargar();
 if (k === 'g' && !e.repeat) soltar();
 if (k === 'q' && !e.repeat) usarMano();
 if (/^[1-4]$/.test(k) && !e.repeat) elegir(+k - 1);
 if (k === 'f' && !e.repeat && yo.recarga <= 0) { yo.luz = !yo.luz; tocar('boton', .4, 0, 0, .1) }
 if (k === 'escape') { if (yo.F?.pinta && yo.F.e) return yo.F.e(); /* en los monitores: se levanta */ if (yo.lee) return usar(); salir() }
}, true);
const elegir = i => { if (yo.sel === i) return; yo.sel = i; tocar('boton', .16, 0, 0, .05) };
addEventListener('wheel', e => { if (yo && Math.abs(e.deltaY) > 2 && performance.now() - (yo.rueda || 0) > 90) { yo.rueda = performance.now(); elegir((yo.sel + (e.deltaY > 0 ? 1 : 3)) % 4) } }, { passive: true });
addEventListener('keyup', e => { teclas[e.key.toLowerCase()] = false }, true);
addEventListener('blur', () => { for (const k in teclas) teclas[k] = false });
addEventListener('mousemove', e => { if (yo && (document.pointerLockElement || e.tactil || e.buttons & 1)) mirar(e) }); // sin captura del ratón, se mira arrastrando
$('c').addEventListener('click', () => { if (!yo) return; try { audio = audio || new AudioContext(); audio.resume() } catch {} $('c').requestPointerLock?.()?.catch?.(() => {}) });
$('salir').addEventListener('click', e => { if (yo) { e.stopImmediatePropagation(); salir() } }, true);
return { red: null, teclas, cierra() { yo = null }, ciclo, entrar, cosaCerca, cofreCerca, destapar, esconderse, salirDeAhi, salir, delante, gatear, usarMano, largoDe, deRiel, libre: (x, z, id = yo.id) => MUNDO.libre(x, z, id), mover, usar, puertas, repartir, esconditeCerca, soltar, recargar, pide, get yo() { return yo } };
})();