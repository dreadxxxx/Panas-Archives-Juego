/* ===== EN ANTENA =====
 Guardias a pie contra los Panas, por todo el edificio. Los guardias apagan la emisora y escapan por la oficina; los Panas los derriban y los llevan
 a rastras a su sitio, donde salen por la radio hasta que alguien los suelta o se convierten en fantasmas, que asustan a todos y no hacen daño a nadie.
 Los guardias tienen otra forma de ganar: quemar las cintas maestras del programa en las calderas de la Smoke Factory. Y de vez en cuando pasa algo (sucesos). Reglas y pautas de equilibrio, en C.
 Este archivo son las reglas: quién manda (una sola partida, la del anfitrión), los que juega el ordenador y el simulador (ANTENA.simular).
 Lo que se ve y se oye, la sala de espera y la red están en antena_vista.js. */
window.ANTENA = (() => {
const C = {
 DURA: 900, // segundos de las 12 a las 6
 ANDA: 1.7, CORRE: 3.3, BAJO: 1.05, TIRADO: .42, AIRE: 5.5, RESPIRA: 13, // guardias
 PANA: 2.64, ARRASTRA: 2.3, ECO: 2.7, FURIA: 1.05, // Panas; FURIA, cuando la emisora se calla
 GOLPE: 1.45, PAUSA: 6.5, FALLO: 1.1, INMUNE: 5, VELOZ: 4, ATURDE: 1.8,
 TRABAJO: 24, AYUDA: .6, RESCATE: 2.8, LEVANTA: 3, SOLO: 18, // SOLO: lo que tarda en levantarse por su cuenta quien nadie recoge
  FORCEJEO: 40, TIRON: .009, CEDE: .03, PRESO: [140, 100, 1], ZAFA: 32, VOZ: 7, REVELA: 3.5, VISTA: 8, CALMA: 6, // VISTA: hasta dónde ven los Panas del ordenador; CALMA: lo que tarda un Pana en volver a correr tras encerrar a alguien
  ROMPE: 3.2, ARREGLA: { luz: 5, aire: 6, puerta: 6 }, PRIMERA: 40, ENTRE: 40, OLVIDO: 45, // sabotaje: lo que se tarda en romper y en arreglar, cuándo se puede el primero, cuánto entre uno y otro, y cuándo una puerta rota deja de contar
  CURA: 4, CEPO: 4.5, RADIO: 28, TABLAS: 3, FALSO: 45, IMITA: 45, // lo de cada clase y los trucos
  OFICINA: { camaras: .22, gasto: .05, puerta: .5, baja: .35, sube: .5, vuelve: 45, deja: 25, espera: 1.5, aturde: 3 }, // la oficina: energía por segundo (y por compuerta cerrada), lo que tarda la compuerta en bajar y en subir, a los cuántos segundos vuelve la luz sola y con cuánta energía, lo que no responde la palanca tras un golpe y lo que aturde a un Pana
  GAS: [13, 20], ACELERA: [2.6, 1.35], EMBISTE: [1.5, 1.8], CANSA: 1.8, // segundos de gas (y con la ventilación rota); cuánto y por cuánto corren Claudenso y Nikelu; lo que tarda Nikelu en recuperar el aliento
  LANZA: { lata: [1.8, 2], ladrillo: [3, 2], botella: [1.8, 3] }, DURO: 5, CRISTAL: 60, // lo que aturde y lo que suena cada cosa; lo que tarda en poder aturdirse otra vez a un Pana; lo que duran los cristales
  EQUIPO: [1, 1.2, 1.3, .8], // con dos Panas o más: (nada), lo que aguanta un preso, lo que tardan entre golpe y golpe, y la emisora
  PAREJA: [1, 1.25, 1.5, .72], POCOS: [1, 1.5, 1.9, .5], // lo mismo con dos Panas justos: contra cuatro guardias, y contra tres o dos
  MUCHOS: [.82, .95, .78, 1.3, 1.25], // por cada Pana de más a partir de dos: la emisora, lo que corren, zafarse, lo que aguanta un preso y lo que tardan en recuperarse de un golpe
  LLAVE: 1.4, PUERTAZO: { guardia: .8, pana: 1.4, patada: 1.3, cada: 4 }, // con una llave inglesa se repara antes; lo que aturde una puerta que te da
  FANTASMA: { susurro: [24, 7], puerta: 8, frio: [14, 4.5] }, // cada cuánto puede hacer cada cosa un fantasma, y lo que dura
  QUEMA: 8, CALDERAS: 2, CINTAS: [3, 6], // lo que tarda en arder una cinta maestra; las que hay, según los guardias
  SUCESO: [70, 30, 75, 35], // el primero, y lo que pasa entre uno y otro (más un rato al azar)
  CORTADO: 2.5, // lo que tarda en poder volver a cogerse a quien ha soltado una puerta
  AGARRA: 1.5, ATASCO: 8, PORTAZO: 1.1 // lo que tarda un Pana en echar abajo una puerta cerrada
};
const CLASES = {
 m: { n: 'Médico', d: 'Levanta el doble de rápido y cura a los demás. Empieza con un botiquín.', lleva: ['pila', 'botiquin'] },
 i: { n: 'Ingeniero', d: 'Repara y apaga la emisora más deprisa.', lleva: ['pila', 'pila'] },
 e: { n: 'Explorador', d: 'Más rápido y con más aire, pero solo lleva la linterna.', lleva: [], tope: 0 },
 t: { n: 'Trampero', d: 'Empieza con dos cepos que frenan a los Panas.', lleva: ['pila', 'cepo', 'cepo'] } };
const QUIENES = [2, 3, 0, 1, 5]; // Nikolas, Lenningo, Ethan, Claudenso y Nikelu, en el orden en que se ofrecen
const PANA = {
 0: { cd: 38, n: 'Gas', d: 'Llena tu sala de humo: los guardias tosen y se delatan. Agachados, no.' },
 1: { cd: 16, n: 'Acelerón', d: 'Corres mucho más durante unos segundos, pero se te oye venir.' },
 5: { cd: 27, n: 'Embestida', d: 'Sales disparado en línea recta y te llevas puertas y guardias. Si fallas, te quedas sin aliento.' },
 2: { cd: 20, n: 'Ruido falso', d: 'Los guardias oyen pasos donde no hay nadie.' }, 3: { cd: 26, n: 'Atascar puertas', d: 'Las puertas de tu sala no se abren durante 8 segundos.' } };
const PLAZAS = [[2, .4, 2.2], [6, 0, 2.2], [7, -.8, 2.6], ['zc', 0, 4], ['zt', 0, 5]], CARCELES = [ // cada Pana, su sitio: el cementerio, las puertas, el estudio, las piezas y los archivos
 { que: 'ataud', quien: 2, id: 5, x: 0, z: 3.3, a: 0, w: 1.08, d: .42 }, { que: 'silla', quien: 3, id: 3, x: 0, z: 1.6, a: 0, w: .42, d: .44 },
 { que: 'silla', quien: 0, id: 8, x: 0, z: 1.9, a: 0, w: .42, d: .44 }, { que: 'jaula', quien: 1, id: 4, x: 0, z: 2.4, a: 0, w: .47, d: .47 }, { que: 'archivador', quien: 5, id: 1, x: 0, z: 2.6, a: 0, w: 1.08, d: .42 }]; // cada Pana, su sitio
const HORNOS = [{ id: 6, x: -3.3, z: -.6 }, { id: 6, x: 3.3, z: -.6 }]; // las calderas donde arden las cintas
const SALEN = { guardia: [[11, 0, 2.4], [12, 0, 2.4], [11, .6, 3.4], [12, -.6, 3.4]], pana: [[1, 0, 3.6], [3, 0, 3], [5, 0, 1.6], [9, 0, 3.8]] };
const hyp = Math.hypot, mod = v => Math.atan2(Math.sin(v), Math.cos(v));

/* ---------- el mapa para los que juega el ordenador: el edificio entero en casillas de 20 cm ---------- */
const Q = .2; let N = null;
const clave = (x, z) => (Math.round(x / Q) + 200) * 1000 + Math.round(z / Q) + 200;
function construye() {
 if (N) return N; const puertas = MUNDO.PUERTAS_VIVAS.filter(p => !p.arco && !p.rejilla), antes = puertas.map(p => [p.ang, p.meta]), O = MUNDO.oficina, pp = [O.pI, O.pD]; for (const p of puertas) p.ang = p.meta = 1.75; O.pI = O.pD = 0;
 const S = [], X = [], Z = [], V = [], por = new Map(), cola = [], mete = (id, x, z) => { x = Math.round(x / Q) * Q; z = Math.round(z / Q) * Q; let m = por.get(id); if (!m) por.set(id, m = new Map()); const k = clave(x, z); let n = m.get(k); if (n == null) { if (!MUNDO.libre(x, z, id)) return -1; n = S.length; m.set(k, n); S.push(id); X.push(x); Z.push(z); V.push(-1, -1, -1, -1); cola.push(n) } return n };
 mete(3, 0, 3); while (cola.length) { const n = cola.shift(); [[Q, 0], [-Q, 0], [0, Q], [0, -Q]].forEach(([dx, dz], i) => { const o = { id: S[n], x: X[n], z: Z[n], yaw: 0 }; MUNDO.paso(o, dx, dz); if (o.id !== S[n]) { let q = -1; for (const [a, b] of [[0, 0], [Q, 0], [-Q, 0], [0, Q], [0, -Q], [Q, Q], [-Q, Q], [Q, -Q], [-Q, -Q]]) if ((q = mete(o.id, o.x + a, o.z + b)) >= 0) break; V[n * 4 + i] = q } else if (hyp(o.x - X[n] - dx, o.z - Z[n] - dz) < Q * .55) V[n * 4 + i] = mete(o.id, X[n] + dx, Z[n] + dz) }) }
 puertas.forEach((p, i) => { [p.ang, p.meta] = antes[i] }); [O.pI, O.pD] = pp; const n = S.length, OF = new Uint8Array(n), HU = new Uint8Array(n); for (let i = 0; i < n; i++) if (S[i] === 'O') { if (!MUNDO.enBoca(X[i], Z[i])) OF[i] = 1; for (const [l, bit] of [['I', 1], ['D', 2]]) { const [u, w] = MUNDO.relativo(MUNDO.LADOS[l], X[i], Z[i]); if (Math.abs(u) < .9 && w > -.45 && w < .3) HU[i] |= bit } } // OF: dentro de la oficina; HU: bajo cada compuerta
 const inv = Array.from({ length: n }, () => []); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (V[i * 4 + k] >= 0) inv[V[i * 4 + k]].push(i); // de dónde se puede venir
 return N = { S, X: Float32Array.from(X), Z: Float32Array.from(Z), V: Int32Array.from(V), inv, por, n, OF, HU, campos: new Map() };
}
function nodo(id, x, z) { const m = N.por.get(id); if (!m) return -1; const a = m.get(clave(x, z)); if (a != null) return a; let mejor = -1, d = 9; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const q = m.get(clave(x + i * Q, z + j * Q)); if (q != null && i * i + j * j < d) { d = i * i + j * j; mejor = q } } return mejor }
const DENTRO = 30000, cuanto = v => v > DENTRO && v < 65535 ? 40 + v - DENTRO : v;
function campo(meta, abierta) { // cuántas casillas hay desde cada una hasta `meta`. abierta: por qué compuertas de la oficina se pasa (1 la izquierda, 2 la derecha)
 const k = meta * 4 + abierta; let c = N.campos.get(k); if (c) return c; c = new Uint16Array(N.n).fill(65535); const cola = new Int32Array(N.n); let a = 0, b = 0; cola[b++] = meta; c[meta] = 0; const B = N.blk; let orilla = []; while (a < b) { const n = cola[a++], d = c[n] + 1; for (const m of N.inv[n]) if (c[m] === 65535 && (abierta || !N.OF[m]) && !(N.HU[m] & ~abierta)) { if (B?.[m] && !B[n]) { orilla.push(m); continue } c[m] = d; cola[b++] = m } }
 for (let d = DENTRO + 1; orilla.length; d++) { const sig = []; for (const n of orilla) if (c[n] === 65535) { c[n] = d; for (const m of N.inv[n]) if (B[m] && c[m] === 65535) sig.push(m) } orilla = sig } // lo que tapan los objetos de la partida: nadie se mete, pero quien esté dentro sabe salir
 if (N.campos.size > 900) N.campos.delete(N.campos.keys().next().value); N.campos.set(k, c); return c;
}
const PL = new Map(), planta = o => { const p = MUNDO.PLANTA[o.id], c = Math.cos(p.g), s = Math.sin(p.g); return [p.x + o.x * c + o.z * s, p.z - o.x * s + o.z * c, MUNDO.arriba(o.id) ? 1 : 0] };
const lejos = (a, b) => { const p = planta(a), q = planta(b); return p[2] !== q[2] ? 99 : hyp(p[0] - q[0], p[1] - q[1]) };
function recto(id, a, b) { const l = hyp(a.x - b.x, a.z - b.z), n = Math.ceil(l / .35); for (let i = 1; i < n; i++) { const q = nodo(id, a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n); if (q < 0 || N.blk?.[q]) return false } return true }
function ve(a, b) { // ¿se ven? en la misma sala, o por la puerta que las une
 if (a.id === b.id) return hyp(a.x - b.x, a.z - b.z) < 13 && recto(a.id, a, b); const v = MUNDO.vanos(a.id).find(v => v.otro === b.id && !v.p.rejilla); return !!v && hyp(a.x - v.m.x, a.z - v.m.z) < 5 && hyp(b.x - v.alla.x, b.z - v.alla.z) < 5;
}
function acomoda(id, x, z, w, d) { // el hueco más cercano donde cabe algo así dejando sitio para pasar alrededor
 for (let r = 0; r < 18; r++) for (let i = 0; i < Math.max(1, r * 6); i++) { const a = i / Math.max(1, r * 6) * 6.283, X = x + Math.cos(a) * r * .2, Z = z + Math.sin(a) * r * .2; let bien = true; for (let u = -w - .55; bien && u <= w + .56; u += .27) for (let q = -d - .55; q <= d + .56; q += .27) if (!MUNDO.libre(X + u, Z + q, id)) { bien = false; break } if (bien) return [X, Z] } return null;
}

/* según cuántos guardias haya por cada Pana: con menos, la emisora se apaga antes y los Panas van algo más despacio. Ajustado con el simulador */
const reparto = (g, p) => { const k = Math.max(.5, Math.min(2.5, g / Math.max(1, p))), n = Math.max(0, p - 2), m = i => C.MUCHOS[i] ** (n ** 1.5); const y = p === 2 ? k < 1.9 ? C.POCOS : C.PAREJA : p > 1 ? C.EQUIPO : [1, 1, 1, 1]; /* en equipo se cubren unos a otros: cada uno, un poco menos */ return { mu: { forcejeo: m(2), preso: m(3) * y[1], pausa: m(4) * y[2] }, trabajo: m(0) * y[3] * C.TRABAJO * (k <= 1 ? .667 * k : k < 1.5 ? .667 + .2 * (k - 1) : .767 + 2.7 * (k - 1.5)), pana: C.CORRE * Math.max(.8, Math.min(.85, .8 + .1 * (k - 1.5))) } };

/* ---------- lo que los Panas pueden romper: cuadros de luz, ventiladores y puertas ---------- */
let ROMPIBLE = null;
function rompible() {
 if (ROMPIBLE) return ROMPIBLE; const l = [], pon = (que, P, i, d, s) => { const e = P.ejes[i], a = Math.atan2(-s * e.q[0], -s * e.q[1]), [x, z] = P.en(i, d, s * (P.A - .02)), n = nodo(P.id, x + Math.sin(a) * .62, z + Math.cos(a) * .62); if (n >= 0) l.push({ que, id: P.id, x, z, a, n }) };
 for (const P of MUNDO.PASILLOS) { for (const [que, i, d, s] of P.cosas) if (que === 'cuadro_luz' && s) pon('luz', P, i, d, s); if (P.ventilador && !P.anexo) pon('aire', P, P.ventilador.i, P.ventilador.d, P.ventilador.s) } return ROMPIBLE = l;
}
function reparteSitios(azar_) { // tres de cada, repartidos por el edificio
 const r = []; for (const que of ['luz', 'aire']) { const l = rompible().filter(s => s.que === que), mios = []; while (l.length && mios.length < 3) { const p = l.map((s, i) => [i, mios.length ? Math.min(...mios.map(q => Math.min(40, lejos(q, s)))) + azar_() * 12 : azar_()]).sort((a, b) => b[1] - a[1])[0][0]; mios.push(l.splice(p, 1)[0]) } r.push(...mios) } return r;
}
const EXTRA = ['suceso', 'sucCd', 'sucAnt', 'cin']; // lo que añaden los sucesos y las cintas, para que también pase de un anfitrión a otro
const puertaRompible = p => !p.arco && !p.rejilla && !p.acero;

/* ---------- una partida ---------- */
/* gente: [{k, nom, rol: 'guardia' | 'pana', quien, bot}]. avisa(e): lo que pasa, para que lo vean y lo oigan todos */
function partida(gente, { avisa = () => {}, cosas = [], sim = false, azar_ = Math.random, sigue = null } = {}) {
 const G = { t: 0, jug: new Map(), em: null, car: [], cosas, salida: false, fin: null, revela: 0, ruidos: [], sit: reparteSitios(azar_), sab: null, sabCd: C.PRIMERA, rotas: new Map(), rompe: null, dano: new Map(), arreglo: new Map(), puestos: [], trancas: new Map(), np: 0, gas: [], vuelo: [], buscas: [], of: { e: 100, I: false, D: false, pI: 0, pD: 0, sin: 0, corte: null, cd: { I: 0, D: 0 } }, vistos: new Set(), cierre: {}, suceso: null, sucCd: C.SUCESO[0] + azar_() * C.SUCESO[1], sucAnt: '', cin: { n: Math.max(C.CINTAS[0], Math.min(C.CINTAS[1], gente.filter(q => q.rol === 'guardia').length + 2)), h: 0 }, dato: { sab: { luz: 0, aire: 0, puerta: 0 }, arreglos: 0, fus: 0, gas: 0, golpes: 0, presos: 0, rescates: 0, apagada: 0 } }, al = l => l[azar_() * l.length | 0];
 { MUNDO.estorbos = {}; const l = PLAZAS.map(p => [p, acomoda(p[0], p[1], p[2], .55, .36)]).filter(q => q[1]), [p, [x, z]] = al(l); G.em = { id: p[0], x, z, a: 0, fus: false, gas: false, p: 0, off: false, w: .55, d: .36 }; const mias = CARCELES.filter(c => gente.some(q => q.rol === 'pana' && q.quien === c.quien)); for (const c of CARCELES) if (mias.length < 2 && !mias.includes(c)) mias.push(c); for (const c of mias) { const [x, z] = acomoda(c.id, c.x, c.z, c.w, c.d) || [c.x, c.z]; G.car.push({ ...c, x, z, preso: null, p: 0 }) } estorba(G) }
 Object.assign(G, reparto(gente.filter(q => q.rol === 'guardia').length, gente.filter(q => q.rol === 'pana').length)); if (gente.filter(q => q.rol === 'guardia').length < 3 && gente.filter(q => q.rol !== 'guardia').length > 1 || gente.filter(q => q.rol !== 'guardia').length > 2) G.em.fus = true; // con pocos guardias o muchos Panas, el fusible ya está puesto
  let ng = 0, np = 0; for (const q of gente) { const [id, x, z] = q.rol === 'guardia' ? SALEN.guardia[ng++ % 4] : (s => np <= 2 ? s : [s[0], ...(acomoda(s[0], s[1], s[2], .05, .05) || [s[1], s[2]])])(SALEN.pana[np++ % 4]); G.jug.set(q.k, { ...q, era: q.rol, id, x, z, yaw: 0, est: 'libre', vida: 2, clase: q.rol === 'guardia' ? CLASES[q.clase] ? q.clase : 'mite'[ng % 2] : null, cepos: q.clase === 't' ? 2 : 0, aire: C.AIRE, cd: 0, lento: 0, veloz: 0, inmune: 0, aturdido: 0, golpeA: 0, poder: 8, capturas: 0, forcejeo: 0, tPreso: 0, p: 0, dec: 0, tr: 0, mv: 0, hace: null, oculto: null, arrastra: null }) }
 const todos = f => [...G.jug.values()].filter(f), guardias = () => todos(p => p.rol === 'guardia'), panas = () => todos(p => p.rol === 'pana'), ecos = () => todos(p => p.rol === 'eco');
 /* las compuertas de la oficina: con una bajada no se pasa, no se pega y no se ve a través */
 const ladoOf = (l, o) => { const [u, w] = MUNDO.relativo(MUNDO.LADOS[l], o.x, o.z); return Math.abs(u) < .95 && w < 0 ? -1 : 1 }, bajada = l => G.of['p' + l] > .35, tapa = (a, b) => a.id === 'O' && b.id === 'O' && ['I', 'D'].some(l => bajada(l) && ladoOf(l, a) !== ladoOf(l, b));
 const pasa = p => { if (p.rol === 'eco') return 3; const b = (G.of.I || bajada('I') ? 0 : 1) | (G.of.D || bajada('D') ? 0 : 2); if (p.rol !== 'guardia' && G.salida && !(p.id === 'O' && !MUNDO.enBoca(p.x, p.z))) return 0; return b }; // por qué compuertas puede ir uno del ordenador; con la emisora callada, los Panas ya no entran
 const veo = (a, b) => ve(a, b) && !tapa(a, b), cerca = (a, b, r) => a.id === b.id && hyp(a.x - b.x, a.z - b.z) < r && !tapa(a, b);
 const junto = (a, b, r) => cerca(a, b, r) || a.id !== b.id && lejos(a, b) < r && MUNDO.vanos(a.id).some(v => v.otro === b.id); // también a través de una puerta
 const ruido = (o, f) => { const [x, z, y] = planta(o); G.ruidos.push({ id: o.id, x: o.x, z: o.z, t: G.t, f }); if (G.ruidos.length > 12) G.ruidos.shift(); avisa({ t: 'ruido', x, z, y, f }) };
 const velocidad = p => { if (p.aturdido > 0 || p.agarra > 0 || p.cansa > 0) return 0; if (p.rol === 'guardia') return p.est === 'tirado' ? C.TIRADO : p.est !== 'libre' ? 0 : (p.bajo ? C.BAJO : p.corre && p.aire > 0 ? C.CORRE : C.ANDA) * (p.veloz > 0 ? 1.28 : 1) * (p.clase === 'e' ? 1.12 : 1); return (p.rol === 'eco' ? C.ECO : p.arrastra ? C.ARRASTRA : G.pana) * (p.sprint > 0 ? C.ACELERA[1] : p.carga > 0 ? C.EMBISTE[1] : 1) * (p.lento > 0 ? .3 : 1) * (G.salida ? C.FURIA : 1) };
 /* por dónde le ha dado: según de qué lado venía. 0 pecho, 1 espalda, 2 y 3 los brazos, 4 costado, 5 cabeza */
 function zona(m, a) { const [x, z] = planta(m), [u, w] = planta(a), g = MUNDO.PLANTA[a.id].g + a.yaw, dx = x - u, dz = z - w, l = hyp(dx, dz) || 1, f = (-Math.sin(g) * dx - Math.cos(g) * dz) / l, s = (Math.cos(g) * dx - Math.sin(g) * dz) / l, q = azar_(); return f < -.35 ? 1 : Math.abs(s) > .6 ? s > 0 ? 2 : 3 : q < .45 ? 0 : q < .7 ? 4 : q < .85 ? 5 : s > 0 ? 2 : 3 }
 function hiere(m, a, sacado) { const zo = zona(m, a); a.her = [...(a.her || []).filter(q => q !== zo), zo].slice(-4); a.vida = Math.max(0, a.vida - 1); a.inmune = C.INMUNE; a.veloz = C.VELOZ; a.hace = null; a.oculto = null; a.p = 0; m.lento = m.cd = C.PAUSA * G.mu.pausa; G.dato.golpes++; if (!a.vida) { a.est = 'tirado'; a.p = 0 } ruido(a, 2); avisa({ t: 'golpe', de: m.k, a: a.k, vida: a.vida, sacado, zo }) }
 function golpear(m) {
  if (m.cd > 0 || m.aturdido > 0 || m.cansa > 0 || m.arrastra || m.rol !== 'pana') return; m.golpeA = .6; let mejor = null, d = 9;
  for (const a of guardias()) { if (a.est !== 'libre' || a.oculto || a.inmune > 0 || !junto(m, a, C.GOLPE)) continue; const l = lejos(m, a), f = l < .6 || a.id !== m.id || (-Math.sin(m.yaw) * (a.x - m.x) - Math.cos(m.yaw) * (a.z - m.z)) / l > .35; if (f && l < d) { d = l; mejor = a } } if (mejor) return hiere(m, mejor);
  const e = guardias().find(a => a.est === 'libre' && a.oculto && a.id === m.id && hyp(a.oculto.x - m.x, a.oculto.z - m.z) < 1.75); if (e) { const o = e.oculto; for (const r of [.95, 1.15, .75, 1.4]) { const x = o.x + Math.sin(o.a) * r, z = o.z + Math.cos(o.a) * r; if (MUNDO.libre(x, z, e.id)) { e.x = x; e.z = z; e.mv++; break } } return hiere(m, e, true) } // lo saca de donde estaba
  const mira = o => { const dx = o.x - m.x, dz = o.z - m.z, l = hyp(dx, dz); return l < 1.6 && (l < .5 || (-Math.sin(m.yaw) * dx - Math.cos(m.yaw) * dz) / l > .3) };
  for (const [i] of G.trancas) { const v = MUNDO.vanos(m.id).find(v => v.p === MUNDO.PUERTAS_VIVAS[i]); if (v && mira(v.m)) { m.cd = .75; return astilla(i, m) } }
  const ra = G.puestos.find(o => o.tipo === 'radio' && o.id === m.id && mira(o)); if (ra) { G.puestos.splice(G.puestos.indexOf(ra), 1); m.cd = .6; return avisa({ t: 'radiorota', id: ra.id, x: ra.x, z: ra.z }) }
  m.cd = C.FALLO; avisa({ t: 'fallo', de: m.k });
 }
 /* tablones en las puertas: tres golpes cada una. trancas: puerta -> golpes que le quedan */
 function astilla(i, m, todo) { const de = G.trancas.get(i) || 0, n = todo ? 0 : de - 1; if (n > 0) G.trancas.set(i, n); else G.trancas.delete(i); avisa({ t: 'tabla', i, n: Math.max(0, n), de, id: m.id, a: m.k }) }
 const tablasEn = (a, b) => { for (const i of G.trancas.keys()) { const p = MUNDO.PUERTAS_VIVAS[i]; if (p.sala === a && p.pasillo === b || p.sala === b && p.pasillo === a) return i } return null };
 function atranca(i, p) { G.trancas.set(i, 3); G.arreglo.delete('b' + i); avisa({ t: 'atrancada', i, id: p.id, a: p.k }) }
 /* un objeto falso, en la mano de quien lo coge: chilla, y los Panas lo oyen */
 function muerde(p) { ruido(p, 2); p.veloz = 0; avisa({ t: 'mordisco', a: p.k }) }
 function planta_(p, que, m) { G.puestos.push({ k: 'u' + G.np++, tipo: que, id: p.id, x: m.x, z: m.z, y: m.y || 0, g: m.g || 0, de: p.k, t: 0, on: 1 }); const l = G.puestos.filter(o => o.tipo === que); if (l.length > (que === 'cepo' ? 5 : 3)) G.puestos.splice(G.puestos.indexOf(l[0]), 1) }
 function puestos(dt) {
  for (const o of [...G.puestos]) { o.t += dt;
   if (o.tipo === 'cepo') { if (o.on) { const m = panas().find(m => m.est === 'libre' && !(m.cepo > 0) && cerca(m, o, .5)); if (m) { o.on = 0; o.t = 0; m.lento = C.CEPO; m.cepo = C.CEPO + 3; m.aturdido = Math.max(m.aturdido, .7); avisa({ t: 'cepo', a: m.k }) } } else if (o.t > 25) G.puestos.splice(G.puestos.indexOf(o), 1) }
   if (o.tipo === 'cristal') { o.r = Math.max(0, (o.r || 0) - dt); if (o.t > C.CRISTAL) G.puestos.splice(G.puestos.indexOf(o), 1); else if (!o.r) { const p = todos(p => p.est === 'libre' && p.rol !== 'eco' && p.anda && !p.bajo && cerca(p, o, .6))[0]; if (p) { o.r = 1.1; if (p.rol === 'guardia') ruido(p, 1); avisa({ t: 'cruje', a: p.k, id: o.id, x: o.x, z: o.z }) } } }
   if (o.tipo === 'radio') { if ((o.r = (o.r || 0) - dt) <= 0 && o.t < C.RADIO) { o.r = 3.2; ruido(o, 2) } if (o.t > C.RADIO || o.t > 3 && panas().some(m => m.bot && !m.arrastra && cerca(m, o, 1))) { G.puestos.splice(G.puestos.indexOf(o), 1); avisa({ t: 'radiorota', id: o.id, x: o.x, z: o.z, sola: o.t > C.RADIO }) } } }
 }
 /* la embestida de Nikelu: recto hasta dar con alguien, con una pared o quedarse sin aire. Lo que tenga tablones, abajo */
 function para(m, dio) { m.carga = 0; if (dio) return; m.cansa = C.CANSA; avisa({ t: 'cansa', a: m.k }) }
 function embiste(m, dt) {
  if ((m.carga -= dt) <= 0) return para(m); if (m.bot) { const v = velocidad(m) * dt, x = m.x - Math.sin(m.yaw) * v, z = m.z - Math.cos(m.yaw) * v; if (nodo(m.id, x, z) < 0) { ruido(m, 2); avisa({ t: 'choque', a: m.k }); return para(m) } m.x = x; m.z = z; m.anda = true }
  for (const [i] of [...G.trancas]) { const v = MUNDO.vanos(m.id).find(v => v.p === MUNDO.PUERTAS_VIVAS[i]); if (v && hyp(v.m.x - m.x, v.m.z - m.z) < 1.3) astilla(i, m, true) }
  const a = guardias().find(a => a.est === 'libre' && !a.oculto && !(a.inmune > 0) && junto(m, a, 1.05)); if (a) { para(m, true); hiere(m, a) }
 }
 /* lo que se tira vuela de verdad: da a quien pilla por el camino, rebota en las paredes y suena donde cae */
 function cristales(o) { const c = G.cosas.findIndex(q => q.k === o.k); if (c >= 0) G.cosas.splice(c, 1); avisa({ t: 'quita', o: o.k }); G.puestos.push({ k: 'u' + G.np++, tipo: 'cristal', id: o.id, x: o.x, z: o.z, y: 0, g: azar_() * 6.28, t: 0, on: 1 }); const l = G.puestos.filter(q => q.tipo === 'cristal'); if (l.length > 6) G.puestos.splice(G.puestos.indexOf(l[0]), 1); avisa({ t: 'botella', id: o.id, x: o.x, z: o.z }) }
 function posa(o) { ruido(o, C.LANZA[o.tipo][1]); if (o.tipo === 'botella') return cristales(o); const c = G.cosas.find(q => q.k === o.k); if (c) { Object.assign(c, { id: o.id, x: o.x, z: o.z, y: 0, cae: false }); delete c.vx; delete c.vz; avisa({ t: 'posa', o: o.k, id: o.id, x: o.x, z: o.z }) } }
 function vuelan(dt) {
  for (const o of [...G.vuelo]) { let fin = false; const n = Math.max(1, Math.ceil(dt / .02)), h = dt / n;
   for (let i = 0; i < n && !fin; i++) {
    if (o.y > .02 || o.vy > 0) { const p = { id: o.id, x: o.x, z: o.z, yaw: 0 }, dx = o.vx * h, dz = o.vz * h; MUNDO.paso(p, dx, dz); let choca = false; if (p.id !== o.id) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), a = o.vx, b = o.vz; o.vx = a * c + b * s; o.vz = -a * s + b * c } else { if (Math.abs(p.x - o.x) < Math.abs(dx) * .5) { o.vx *= -.35; choca = true } if (Math.abs(p.z - o.z) < Math.abs(dz) * .5) { o.vz *= -.35; choca = true } } Object.assign(o, { id: p.id, x: p.x, z: p.z }); if (choca && o.tipo === 'botella') { fin = true; posa(o); break } }
    o.vy -= 9.8 * h; o.y += o.vy * h; if (!o.dio && o.y > .1 && o.y < 2.3) { const q = panas().find(q => q.rol === 'pana' && q.id === o.id && hyp(q.x - o.x, q.z - o.z) < .5 && !tapa(q, { id: o.id, x: o.x, z: o.z })); if (q) { o.dio = true; acierta(q, o); if (o.tipo === 'botella') { fin = true; ruido(o, C.LANZA.botella[1]); cristales(o); break } o.vx *= -.25; o.vz *= -.25 } }
    if (o.y <= 0) { fin = true; posa(o) } } if (fin || (o.t += dt) > 4) G.vuelo.splice(G.vuelo.indexOf(o), 1) }
 }
 function acierta(q, o) { const s = C.LANZA[o.tipo][0]; if (q.duro > 0) return avisa({ t: 'aturde', a: q.k, tipo: o.tipo, nada: 1 }); q.aturdido = Math.max(q.aturdido, s); q.duro = s + C.DURO; q.carga = q.sprint = 0; q.hace = null; const a = G.jug.get(q.arrastra); if (a) { q.arrastra = null; q.agarra = 0; Object.assign(a, { est: 'libre', vida: 1, inmune: C.INMUNE, veloz: C.VELOZ }) } avisa({ t: 'aturde', a: q.k, tipo: o.tipo }) }
 /* una puerta que le da a alguien: se para contra el cuerpo y lo deja tocado. fuerte: va lanzada (una patada o un portazo) */
 function puertazo(k, fuerte, de, cual, cierra) { const p = G.jug.get(k), otro = G.jug.get(de), lePara = otro?.rol === 'guardia' && otro.est === 'libre'; if ((p?.arrastra || p?.est === 'arrastrado') && !lePara) return; /* solo le quita la presa una puerta que mueva otro guardia: ni la suya, ni la que se cierra sola */ if (p?.est === 'arrastrado' && cierra && !G.fin) return corta(p, de, cual); if (!p || G.fin || p.rol === 'eco' || p.est !== 'libre' || p.noPuerta > 0 || p.oculto || p.carga > 0) return; p.noPuerta = C.PUERTAZO.cada; const pana = p.rol !== 'guardia'; if (pana && p.duro > 0) return; p.aturdido = Math.max(p.aturdido, fuerte ? C.PUERTAZO[pana ? 'pana' : 'patada'] : C.PUERTAZO.guardia); p.hace = null; p.sprint = 0; if (pana) { p.duro = p.aturdido + C.DURO; const a = G.jug.get(p.arrastra); if (a) corta(a, null, cual) } ruido(p, 2); avisa({ t: 'puertazo', a: k, de, f: fuerte ? 1 : 0 }) }
 function corta(a, de, cual) {
  const m = panas().find(m => m.arrastra === a.k); if (!m || m.k === de || m.agarra > 0) return; m.arrastra = null; m.cd = Math.max(m.cd, 1); m.lento = Math.max(m.lento, .8); Object.assign(a, { est: 'tirado', vida: 0, p: 0, forcejeo: 0, intocable: C.CORTADO });
  const v = MUNDO.vanos(m.id).find(v => v.p === MUNDO.PUERTAS_VIVAS[cual]); if (v) for (const r of [.75, .95, .6, 1.2]) { const x = v.alla.x + Math.sin(v.alla.a) * r, z = v.alla.z + Math.cos(v.alla.a) * r; if (MUNDO.libre(x, z, v.otro)) { Object.assign(a, { id: v.otro, x, z }); break } } a.mv++; ruido(a, 2); avisa({ t: 'cortada', a: a.k, de: m.k, por: de })
 }
 const enGas = id => G.gas.some(g => g.t > .8 && g.zona.includes(id));
 const suelta = (m, a) => { m.arrastra = null; if (a?.est === 'arrastrado') a.est = 'tirado' };
 function apresa(m, c) { const a = G.jug.get(m.arrastra); if (!a || c.preso) return; m.arrastra = null; a.est = 'preso'; a.id = c.id; a.x = c.x; a.z = c.z; a.tPreso = C.PRESO[Math.min(2, a.capturas++)] * G.mu.preso; a.tTotal = a.tPreso; a.voz = 4; c.preso = a.k; c.p = 0; m.cd = 1; m.lento = C.CALMA; G.dato.presos++; avisa({ t: 'preso', a: a.k, de: m.k, c: G.car.indexOf(c) }) }
 function sale(c) { const a = G.jug.get(c.preso); c.preso = null; c.p = 0; if (!a) return; for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283, x = c.x + Math.cos(an) * (c.w + .5), z = c.z + Math.sin(an) * (c.d + .5); if (MUNDO.libre(x, z, c.id)) { a.x = x; a.z = z; break } } a.mv++; return a }
 /* lo que pide un jugador. Todo se comprueba aquí */
 function pide(k, m) {
  const p = G.jug.get(k); if (!p || G.fin) return; const libre = p.est === 'libre' && p.aturdido <= 0;
  if (m.t === 'yo') { if (p.agarra > 0) return; if (p.est !== 'preso' && p.rol !== 'eco' && (m.mv ?? p.mv) === p.mv && m.id === 'O' && p.id === 'O' && tapa(p, { id: 'O', x: +m.x, z: +m.z })) { p.mv++; return } if (p.est === 'libre' || p.est === 'tirado') { if ((m.mv ?? p.mv) === p.mv && (m.id === 'O' || SALAS[m.id] || SALAS3D[m.id]) && isFinite(m.x) && isFinite(m.z)) Object.assign(p, { id: m.id, x: +m.x, z: +m.z }) } Object.assign(p, { yaw: +m.yaw || 0, anda: !!m.anda, corre: !!m.corre, bajo: !!m.bajo, luz: !!m.luz }); p.oculto = p.rol === 'guardia' && m.oculto && libre ? MUNDO.ESCONDITES[p.id]?.[m.oculto - 1] || null : null; p.tira = !!m.tira; p.patea = !!m.pa; p.u = /^(bebe|cura|pilas|tira|toca|gatea|camaras|planta)$/.test(m.u) ? m.u : ''; p.up = Array.isArray(m.up) && m.up.length === 3 && m.up.every(isFinite) ? m.up.map(Number) : null; p.it = /^[a-z]{1,10}$/.test(m.it) ? m.it : ''; p.en = p.rol === 'guardia' ? Math.max(0, Math.min(40, m.en | 0)) : 0 }
  else if (m.t === 'hace') { p.hace = m.que ? { que: m.que, a: m.a, bien: m.bien !== false, t: .6 } : null }
  else if (m.t === 'planta' && libre && p.rol === 'guardia' && (m.que === 'radio' || m.que === 'cepo' && p.cepos > 0) && isFinite(m.x) && isFinite(m.z) && hyp(m.x - p.x, m.z - p.z) < 1.6) { if (m.que === 'cepo') p.cepos--; planta_(p, m.que, { x: +m.x, z: +m.z, g: +m.g || 0 }) }
  else if (m.t === 'quitatabla' && libre && G.trancas.has(m.i) && (o => o && cerca(p, o, 1.95))(puntoDe('b' + m.i, p.id))) { astilla(m.i, p, true); ruido(p, 1) }
  else if (m.t === 'falso' && libre && p.rol === 'pana' && !(p.cdF > 0)) { const o = (MUNDO.MESAS[p.id] || []).filter(q => hyp(q.x - p.x, q.z - p.z) < 1.7 && !G.cosas.some(c => c.id === p.id && hyp(c.x - q.x, c.z - q.z) < .25)).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (o) { p.cdF = C.FALSO; for (const c of G.cosas.filter(c => c.falso === p.k)) { G.cosas.splice(G.cosas.indexOf(c), 1); avisa({ t: 'quita', o: c.k }) } /* uno por Pana: al poner otro, el de antes desaparece */ const c = { k: 'z' + G.np++, tipo: !G.em.fus && azar_() < .5 ? 'fusible' : al(['pila', 'refresco', 'pila']), id: p.id, x: o.x, y: o.y, z: o.z, giro: azar_() * 6.28 }; G.cosas.push({ ...c, falso: p.k }); avisa({ t: 'aparece', o: c, de: p.k }) } }
  else if (m.t === 'imita' && libre && p.rol === 'pana' && !(p.cdV > 0)) { const c = G.car.find(c => c.preso); if (c) { p.cdV = C.IMITA; avisa({ t: 'voz', a: c.preso, de: p.k, fx: panas().map(() => { const n = salaAl(); return { id: N.S[n], x: N.X[n], z: N.Z[n] } }) }) } }
  else if (m.t === 'avance' && libre && typeof m.a === 'string' && /^[sdb]\d+$/.test(m.a) && alcanza(p, m.a)) { const d = Math.max(0, Math.min(.3, +m.d || 0)) * (p.clase === 'i' ? 1.5 : 1) * (p.rol === 'guardia' && m.ll ? C.LLAVE : 1);
   if (m.a[0] === 'b') { const i = +m.a.slice(1), D = MUNDO.PUERTAS_VIVAS[i]; if (p.rol === 'guardia' && !G.trancas.has(i) && !G.rotas.has(i) && !D.meta && G.trancas.size < C.TABLAS) { const v = (G.arreglo.get(m.a) || 0) + d; if (v >= .97) atranca(i, p); else G.arreglo.set(m.a, v) } return }
   if (p.rol === 'guardia' && roto(m.a)) { const v = (G.arreglo.get(m.a) || 0) + d; if (v >= .97) arregla_(p, m.a); else G.arreglo.set(m.a, v) } else if (p.rol === 'pana' && !G.sab && G.sabCd <= 0 && !roto(m.a)) { if (G.rompe?.a !== m.a) G.rompe = { a: m.a, p: 0 }; G.rompe.p += d; dana(); if (G.rompe.p >= .97) rompe_(p, m.a) } }
  else if (m.t === 'pifia' && libre && typeof m.a === 'string' && alcanza(p, m.a)) { if (p.rol === 'guardia' && (roto(m.a) || m.a[0] === 'b')) { G.arreglo.set(m.a, Math.max(0, (G.arreglo.get(m.a) || 0) - .08)); ruido(p, 2); avisa({ t: 'pifia', a: k }) } else if (p.rol === 'pana' && G.rompe?.a === m.a) { G.rompe.p = Math.max(0, G.rompe.p - .08); const [x, z, y] = planta(p); avisa({ t: 'estruendo', a: k, x, z, y }) } } // a los Panas les llega el ruido del guardia, y a los guardias el del Pana
  else if (m.t === 'habla') { if (p.rol === 'guardia' && /libre|tirado/.test(p.est) && !(p.callado > 0)) { p.callado = 1.2; ruido(p, m.f > 1 ? 2 : 1) } } // quien habla se delata
  else if (m.t === 'espanta' && libre && p.rol === 'eco') espanta(p, m.q);
  else if (m.t === 'cuelga' && libre && p.rol === 'guardia' && G.suceso?.q === 'telefono' && cerca(p, G.suceso, 1.9)) { G.revela = 5; avisa({ t: 'cogido', a: k, id: p.id, x: G.suceso.x, z: G.suceso.z }); calla() }
  else if (m.t === 'tiron') { if (p.est === 'arrastrado' && G.t - (p.tTiron ?? -1) > .1) { p.tTiron = G.t; p.forcejeo += C.TIRON / G.mu.forcejeo } }
  else if (m.t === 'palanca') palanca(p, m.l);
  else if (m.t === 'golpe') golpear(p);
  else if (m.t === 'pon' && libre && p.rol === 'guardia' && cerca(p, G.em, 2)) { if (m.que === 'fusible' && !G.em.fus) G.em.fus = true; else if (m.que === 'gasolina' && !G.em.gas) G.em.gas = true; else return; G.dato[m.que.slice(0, 3)] = G.t; avisa({ t: 'puesto', que: m.que, a: k }); ruido(p, 1) }
  else if (m.t === 'cura' && libre && p.vida < 2) { p.vida = 2; p.her = []; avisa({ t: 'curado', a: k }) }
  else if (m.t === 'arrastra' && libre && p.rol === 'pana' && !p.arrastra) { const a = guardias().filter(a => a.est === 'tirado' && !(a.intocable > 0) && junto(p, a, 1.7)).sort((x, y) => lejos(p, x) - lejos(p, y))[0]; if (a) { const l = lejos(p, a), y = p.id === a.id && l > .1 ? Math.atan2(p.x - a.x, p.z - a.z) : p.yaw; if (a.id !== p.id) Object.assign(a, { id: p.id, x: p.x - Math.sin(y) * .9, z: p.z - Math.cos(y) * .9 }); p.arrastra = a.k; p.agarra = C.AGARRA; p.yawG = p.yaw = y; p.golpeA = 0; p.anda = false; a.est = 'arrastrado'; a.forcejeo = 0; avisa({ t: 'arrastra', de: k, a: a.k, y }) } }
  else if (m.t === 'mete' && p.arrastra && !p.agarra) { const c = G.car.find(c => !c.preso && cerca(p, c, c.w + 1.15)); if (c) apresa(p, c) }
  else if (m.t === 'suelta' && p.arrastra && !p.agarra) suelta(p, G.jug.get(p.arrastra));
  else if (m.t === 'voz' && p.est === 'preso' && p.voz <= 0 && p.tPreso > C.VOZ) { p.voz = 9; p.tPreso -= C.VOZ; G.revela = C.REVELA; avisa({ t: 'voz', a: k }) }
  else if (m.t === 'choca' && p.carga > 0 && !p.bot) { ruido(p, 2); avisa({ t: 'choque', a: k }); para(p) }
  else if (m.t === 'poder' && libre && p.rol === 'pana' && p.poder <= 0 && PANA[p.quien] && !(p.agarra > 0 || p.carga > 0 || p.cansa > 0) && !(p.arrastra && (p.quien === 1 || p.quien === 5)) && !(p.quien === 0 && p.id === 'O')) { p.poder = PANA[p.quien].cd; avisa({ t: 'poder', de: k, quien: p.quien, id: p.id });
   if (p.quien === 0) { const roto_ = G.sab?.que === 'aire'; G.gas = G.gas.filter(g => g.id !== p.id); G.gas.push({ id: p.id, t: 0, dur: C.GAS[roto_ ? 1 : 0], zona: [p.id, ...(roto_ ? MUNDO.vanos(p.id).filter(v => !v.p.rejilla && v.otro !== 'O').map(v => v.otro) : [])] }) }
   else if (p.quien === 1) { p.sprint = C.ACELERA[0]; p.lento = 0 }
   else if (p.quien === 5) { p.carga = C.EMBISTE[0]; p.lento = 0; p.hace = null }
   else if (p.quien === 2) { const a = al(guardias().filter(a => a.est === 'libre')); if (a) { const [x, z, y] = planta(a), an = azar_() * 6.28; avisa({ t: 'falso', x: x + Math.cos(an) * 5, z: z + Math.sin(an) * 5, y, a: a.k }) } } else if (p.quien === 3) avisa({ t: 'atasco', id: p.id, s: C.ATASCO }) }
  else if (m.t === 'lanza' && p.rol === 'guardia' && libre && C.LANZA[m.tipo] && [m.x, m.y, m.z, m.vx, m.vy, m.vz].every(isFinite) && hyp(m.vx, m.vz) < 10 && m.id === p.id && hyp(m.x - p.x, m.z - p.z) < 1.5) G.vuelo.push({ k: m.k, tipo: m.tipo, id: m.id, x: +m.x, y: +m.y, z: +m.z, vx: +m.vx, vy: +m.vy, vz: +m.vz, t: 0 })
 }
 /* los fantasmas: susurran por las radios, dan portazos y dejan a oscuras un momento a quien tienen cerca. Nunca hieren ni frenan a nadie */
 function espanta(p, q) {
  const F = C.FANTASMA; if (q === 'susurro' && !(p.cdS > 0)) { p.cdS = F.susurro[0]; p.su = F.susurro[1]; avisa({ t: 'susurro', de: p.k }) }
  else if (q === 'puerta' && !(p.cdP > 0)) { const v = MUNDO.vanos(p.id).filter(v => { const i = MUNDO.PUERTAS_VIVAS.indexOf(v.p); return puertaRompible(v.p) && !G.trancas.has(i) && !G.rotas.has(i) && hyp(v.m.x - p.x, v.m.z - p.z) < 4 }).sort((a, b) => hyp(a.m.x - p.x, a.m.z - p.z) - hyp(b.m.x - p.x, b.m.z - p.z))[0]; if (!v) return; p.cdP = F.puerta; p.su = Math.max(p.su || 0, .8); ruido(p, 1); avisa({ t: 'portazo', i: MUNDO.PUERTAS_VIVAS.indexOf(v.p), de: p.k }) }
  else if (q === 'frio' && !(p.cdL > 0)) { const a = todos(a => a.rol !== 'eco' && (a.est === 'libre' || a.est === 'tirado') && junto(p, a, 5)).sort((a, b) => lejos(p, a) - lejos(p, b))[0]; if (!a) return; p.cdL = F.frio[0]; p.su = Math.max(p.su || 0, 1.2); avisa({ t: 'frio', a: a.k, de: p.k, s: F.frio[1] }) }
 }
 /* sucesos: cada cierto tiempo pasa algo, y es para todos igual */
 function calla() { G.suceso = null; G.sucCd = C.SUCESO[2] + azar_() * C.SUCESO[3] }
 function sucesos(dt) {
  const s = G.suceso; if (G.salida) { if (s) calla(); return } if (s) { s.t += dt; if (s.q === 'telefono' && (s.r -= dt) <= 0) { s.r = 3.4; ruido(s, 2) } if (s.t > s.dur) { avisa({ t: 'finsuceso', q: s.q }); calla() } return }
  if ((G.sucCd -= dt) > 0 || !N) return; const q = al(['apagon', 'telefono', 'niebla', 'caja'].filter(q => q !== G.sucAnt && !(q === 'apagon' && G.sab?.que === 'luz'))), n = salaAl(), S_ = { q, t: 0, dur: 30, id: N.S[n], x: N.X[n], y: 0, z: N.Z[n] }; G.sucAnt = q;
  if (q === 'telefono') { const l = SITIOS.cinta.filter(s => !G.cosas.some(c => c.id === s.id && hyp(c.x - s.x, c.z - s.z) < .5)), m = al(l.length ? l : SITIOS.cinta); Object.assign(S_, { id: m.id, x: m.x, y: m.y, z: m.z, dur: 26, r: 0 }) }
  if (q === 'niebla') { const z = new Set([S_.id]); for (let k = 0; k < 2; k++) for (const id of [...z]) for (const v of MUNDO.vanos(id)) if (!v.p.rejilla && v.otro !== 'O') z.add(v.otro); S_.zona = [...z].slice(0, 7); S_.dur = 40 }
  if (q === 'caja') { S_.dur = 60; const m = N.por.get(S_.id), l = mezcla2([...m.values()].filter(i => { const d = hyp(N.X[i] - S_.x, N.Z[i] - S_.z); return d > .45 && d < 1.3 })), sitios = []; for (const i of l) if (sitios.length < 3 && !sitios.some(j => hyp(N.X[i] - N.X[j], N.Z[i] - N.Z[j]) < .4)) sitios.push(i); if (!sim) ['botiquin', 'pila', al(['llave', 'refresco', 'cepo'])].slice(0, sitios.length).forEach((tipo, j) => aparece(tipo, S_.id, N.X[sitios[j]], N.Z[sitios[j]])) }
  G.suceso = S_; const { r, t, ...e } = S_; avisa({ t: 'suceso', ...e });
 }
 const mezcla2 = l => { for (let i = l.length; i > 1;) { const k = azar_() * i-- | 0; [l[i], l[k]] = [l[k], l[i]] } return l }, aparece = (tipo, id, x, z) => { const o = { k: 'z' + G.np++, tipo, id, x, y: 0, z, giro: azar_() * 6.28 }; G.cosas.push(o); avisa({ t: 'aparece', o: { ...o } }) };
 const nublado = id => G.suceso?.q === 'niebla' && G.suceso.zona.includes(id), oscuro = () => G.sab?.que === 'luz' || G.suceso?.q === 'apagon';
 /* las cintas maestras: quien lleva una la quema en una caldera. Si arden todas, no queda programa y ganan los guardias */
 const horno = p => HORNOS.find(h => cerca(p, h, 1.75)), llevan = () => todos(p => p.cintas > 0).reduce((n, p) => n + p.cintas, 0);
 const arden = (antes = 0) => G.t + antes >= C.DURA * C.CALDERAS / 6; // hasta esa hora las calderas están frías: nadie gana quemando cintas nada más empezar
 function quema(p, dt) {
  if (!(p.cintas > 0) || !horno(p) || !arden()) { p.q = 0; return } if ((p.q = (p.q || 0) + dt / C.QUEMA) < 1) return; p.q = 0; p.cintas--; G.cin.h++; ruido(p, 3); avisa({ t: 'quemada', a: p.k, h: G.cin.h, n: G.cin.n });
  if (G.cin.h >= G.cin.n) { const era = todos(p => p.era === 'guardia'); G.fin = { gana: 'guardias', cintas: 1, fuera: era.filter(p => p.rol === 'guardia').length, de: era.length, tarde: false }; avisa({ t: 'fin', ...G.fin }) }
 }
 /* sabotaje. Un objetivo es 's3' (el sitio 3 de G.sit) o 'd12' (la puerta 12): puntoDe dice dónde se pone uno para tocarlo */
 function puntoDe(a, id) { const i = +a.slice(1); if (a[0] === 's') { const s = G.sit[i]; return s && { que: s.que, id: s.id, x: s.x, z: s.z } } const p = MUNDO.PUERTAS_VIVAS[i]; if (!p || !puertaRompible(p)) return null; const v = MUNDO.vanos(id).find(v => v.p === p); return v ? { que: 'puerta', id, x: v.m.x, z: v.m.z } : { que: 'puerta', id: null, x: 0, z: 0 } }
 const alcanza = (p, a) => { const o = puntoDe(a, p.id); return !!o && cerca(p, o, 1.55) }, roto = a => G.sab?.a === a || a[0] === 'd' && G.rotas.has(+a.slice(1));
 function rompe_(m, a) {
  const que = a[0] === 'd' ? 'puerta' : G.sit[+a.slice(1)].que, o = puntoDe(a, m.id); G.rompe = null; G.dano.delete(a); G.arreglo.delete(a); G.dato.sab[que]++; G.sab = { que, a, id: o.id, x: o.x, z: o.z, t: G.t };
  if (que === 'puerta') { const i = +a.slice(1), p = MUNDO.PUERTAS_VIVAS[i]; G.rotas.set(i, [p.sala + '|' + p.pasillo, p.pasillo + '|' + p.sala]); if (G.rotas.size > 3) G.rotas.delete(G.rotas.keys().next().value) }
  if (que === 'aire') G.sab.zona = [o.id, ...MUNDO.vanos(o.id).filter(v => !v.p.rejilla && v.otro !== 'O').map(v => v.otro)]; avisa({ t: 'rompe', que, a, id: o.id, de: m.k });
 }
 function arregla_(p, a) { const i = +a.slice(1), que = a[0] === 'd' ? 'puerta' : G.sit[i].que; G.arreglo.delete(a); if (a[0] === 'd') G.rotas.delete(i); if (G.sab?.a === a) { G.sab = null; G.sabCd = C.ENTRE } G.dato.arreglos++; avisa({ t: 'arreglado', que, a, id: p.id, de: p.k }) }
 const dana = () => G.dano.set(G.rompe.a, Math.min(.99, Math.max(G.dano.get(G.rompe.a) || 0, G.rompe.p))); // lo destrozado, destrozado se queda aunque no se acabe
 /* la oficina: dos palancas, una energía para todo y el apagón. Sin luz no responde nada y las compuertas se quedan como estén */
 function palanca(p, l) {
  const o = G.of; if (p.rol !== 'guardia' || p.est !== 'libre' || p.aturdido > 0 || !(l === 'I' || l === 'D') || p.id !== 'O' || MUNDO.enBoca(p.x, p.z) || hyp(p.x - (l === 'I' ? -1.12 : 1.12), p.z + 2.9) > 1.4) return;
  if (o.sin > 0) return avisa({ t: 'sinluz', a: p.k, l }); if (o.cd[l] > 0 || G.salida) return; o[l] = !o[l]; avisa({ t: 'palanca', l, on: o[l], a: p.k });
 }
 const debajo = l => [...G.jug.values()].filter(p => { if (p.id !== 'O' || p.rol === 'eco' || p.est === 'fuera' || p.est === 'preso') return false; const [u, w] = MUNDO.relativo(MUNDO.LADOS[l], p.x, p.z); return Math.abs(u) <= .8 && w >= -.45 && w <= .2 });
 function aplasta(l) { // a quien pilla debajo: el Pana se queda aturdido, el guardia cae, y la compuerta vuelve a subir
  const o = G.of; let dio = false; for (const p of debajo(l)) { dio = true;
   if (p.rol !== 'guardia') { const a = G.jug.get(p.arrastra); if (a) { p.arrastra = null; Object.assign(a, { est: 'libre', vida: 1, inmune: C.INMUNE, veloz: C.VELOZ }) } p.agarra = 0; p.hace = null; p.aturdido = C.OFICINA.aturde } else if (p.est === 'libre') { p.est = 'tirado'; p.vida = 0; p.p = 0; p.hace = null; p.oculto = null } avisa({ t: 'aplasta', a: p.k, l }) }
  if (dio) { o[l] = false; o.cd[l] = C.OFICINA.espera; ruido({ id: 'O', x: MUNDO.LADOS[l].x, z: MUNDO.LADOS[l].z }, 2) }
 }
 function oficina(dt) {
  const o = G.of, K = C.OFICINA, corte = G.sab?.que === 'luz' ? G.sab.a : null, cae = () => { o.sin = K.vuelve; for (const l of ['I', 'D']) if (o['p' + l] < 1 && debajo(l).length) o['p' + l] = Math.min(o['p' + l], .34); avisa({ t: 'apagon' }) };
  if (corte && corte !== o.corte && !(o.sin > 0)) cae(); if (!corte && o.corte && o.e > 0) o.sin = Math.min(o.sin, .001); o.corte = corte; // al arreglar el cuadro vuelve en el acto
  if (o.sin > 0) { if ((o.sin -= dt) > 0) return; o.sin = 0; o.e = Math.max(o.e, K.deja); avisa({ t: 'vuelve' }) }
  if (G.salida) o.I = o.D = false; else if ((o.e -= dt * (K.gasto + K.puerta * (o.I + o.D) + ([...G.jug.values()].some(p => p.u === 'camaras' && p.id === 'O' && p.est === 'libre') ? K.camaras : 0))) <= 0) { o.e = 0; return cae() }
  for (const l of ['I', 'D']) { const p = 'p' + l; o.cd[l] = Math.max(0, o.cd[l] - dt); if (o[l] && o[p] < 1) { o[p] = Math.min(1, o[p] + dt / K.baja); if (o[p] > .5) aplasta(l) } else if (!o[l]) o[p] = Math.max(0, o[p] - dt / K.sube) }
 }
 const humo = id => humo_(id) || enGas(id) || nublado(id), humo_ = id => G.sab?.que === 'aire' && G.t - G.sab.t > 4 && G.sab.zona.includes(id);
 function sabotaje(dt) {
  if (!G.sab) G.sabCd = Math.max(0, G.sabCd - dt); else if (G.sab.que === 'puerta' && G.t - G.sab.t > C.OLVIDO) { G.sab = null; G.sabCd = C.ENTRE / 2 } let rompen = false;
  for (const m of panas()) { const h = m.hace; if (!h) continue; if ((h.t -= dt) <= 0 || h.que !== 'rompe' || m.rol !== 'pana' || m.est !== 'libre' || m.aturdido > 0 || m.arrastra) { m.hace = null; continue } if (typeof h.a !== 'string' || !/^[sd]\d+$/.test(h.a) || G.sab || G.sabCd > 0 || roto(h.a) || !alcanza(m, h.a)) continue; if (G.rompe?.a !== h.a) G.rompe = { a: h.a, p: 0 }; rompen = true; if (m.bot) { G.rompe.p += dt / C.ROMPE; dana(); if (G.rompe.p >= 1) rompe_(m, h.a) } }
  if (!rompen && G.rompe && (G.rompe.p -= dt * .6) <= 0) G.rompe = null; const tocan = new Set();
  for (const p of guardias()) { const h = p.hace; if (h?.que !== 'arregla' || p.est !== 'libre' || typeof h.a !== 'string' || !roto(h.a) || !alcanza(p, h.a)) continue; const que = h.a[0] === 'd' ? 'puerta' : G.sit[+h.a.slice(1)].que, v = (G.arreglo.get(h.a) || 0) + (p.bot ? dt / C.ARREGLA[que] * (tocan.has(h.a) ? C.AYUDA : 1) * (p.clase === 'i' ? 1.5 : 1) : 0); if (p.bot && azar_() < dt * .05) ruido(p, 2); tocan.add(h.a); if (v >= 1) arregla_(p, h.a); else G.arreglo.set(h.a, v) }
  for (const g of [...G.gas]) if ((g.t += dt) > g.dur) G.gas.splice(G.gas.indexOf(g), 1); for (const p of guardias()) { const gas = enGas(p.id) && !p.bajo; if (p.est === 'libre' && (gas || G.sab?.que === 'aire' && humo_(p.id))) { if ((p.tos = Math.min(gas ? 1.6 : 9, p.tos ?? 1.5) - dt) <= 0) { p.tos = gas ? 1.6 : 4.5 + azar_() * 2.5; ruido(p, 1); avisa({ t: 'tos', a: p.k }) } } }
 }
 function acciones(dt) {
  let n = 0, mal = 0; const tocados = new Set(); for (const p of guardias()) { const h = p.hace; if (!h) continue; if ((h.t -= dt) <= 0 || p.est !== 'libre') { p.hace = null; continue }
   if (h.que === 'emisora') { if (G.em.fus && G.em.gas && !G.em.off && cerca(p, G.em, 1.7)) { if (h.bien) { G.em.p += dt / G.trabajo * (n ? C.AYUDA : 1) * (p.clase === 'i' ? 1.25 : 1); n++ } else mal++ } }
   else if (h.que === 'quema') { p.qa = 1; quema(p, dt); if (G.fin) return }
   else if (h.que === 'suelta') { const c = G.car[h.a]; if (c?.preso && cerca(p, c, c.w + 1.1)) { tocados.add(c); if ((c.p += dt / C.RESCATE) >= 1) { const a = sale(c); if (a) { Object.assign(a, { est: 'libre', vida: 1, veloz: 3, inmune: 4 }); G.dato.rescates++; avisa({ t: 'suelto', a: a.k, de: p.k }) } } } }
   else if (h.que === 'levanta') { const a = G.jug.get(h.a); if (a?.est === 'tirado' && junto(p, a, 1.6)) { tocados.add(a); if ((a.p += dt / C.LEVANTA * (p.clase === 'm' ? 2 : 1)) >= 1) { Object.assign(a, { est: 'libre', vida: 1, inmune: 1.5, p: 0 }); avisa({ t: 'levantado', a: a.k, de: p.k }) } } }
   else if (h.que === 'cura' && p.clase === 'm') { const a = G.jug.get(h.a); if (a && a !== p && a.est === 'libre' && a.vida < 2 && a.rol === 'guardia' && junto(p, a, 1.7)) { tocados.add(a); if ((a.p += dt / C.CURA) >= 1) { a.vida = 2; a.her = []; a.p = 0; avisa({ t: 'curado', a: a.k, de: p.k }) } } } }
  for (const p of guardias()) { if (!p.qa) p.q = 0; p.qa = 0 }
  for (const a of guardias()) if (a.est === 'libre' && a.p > 0 && !tocados.has(a)) a.p = Math.max(0, a.p - dt * .5);
  const solos = !guardias().some(p => p.est === 'libre' || p.est === 'tirado'); // si no queda nadie que venga, los presos se sueltan solos, despacio
  for (const c of G.car) if (!tocados.has(c)) { if (solos && c.preso) { if ((c.p += dt / C.ZAFA) >= 1) { const a = sale(c); if (a) { Object.assign(a, { est: 'libre', vida: 1, veloz: 3, inmune: 4 }); avisa({ t: 'suelto', a: a.k }) } } } else c.p = Math.max(0, c.p - dt * .4) } for (const a of guardias()) if (!tocados.has(a) && a.est === 'tirado' && (a.p += dt / C.SOLO) >= 1) { Object.assign(a, { est: 'libre', vida: 1, inmune: 1.5, p: 0 }); avisa({ t: 'levantado', a: a.k }) }
  G.em.usa = n; if ((n || mal) && (G.em.tr = (G.em.tr || 0) - dt * (mal ? 3 : 1)) <= 0) { G.em.tr = 8; ruido(G.em, mal ? 2 : 1) }
  if (G.em.p >= 1 && !G.em.off) { G.em.off = true; G.salida = true; G.dato.apagada = G.t; avisa({ t: 'apagada' }) }
 }
 function acaba() { if (G.fin) return; const era = todos(p => p.era === 'guardia'), fuera = era.filter(p => p.est === 'fuera').length, quedan = era.filter(p => p.rol === 'guardia' && p.est !== 'fuera'); if (!quedan.length || G.t >= C.DURA) { G.fin = { gana: fuera * 2 >= era.length ? 'guardias' : 'panas', fuera, de: era.length, tarde: G.t >= C.DURA }; avisa({ t: 'fin', ...G.fin }) } }
 function tick(dt) {
  if (G.fin) return; G.t += dt; G.revela = Math.max(0, G.revela - dt);
  for (const p of G.jug.values()) { for (const k of ['cd', 'lento', 'veloz', 'inmune', 'aturdido', 'golpeA', 'poder', 'voz', 'agarra', 'cepo', 'cdF', 'cdV', 'sprint', 'cansa', 'duro', 'noPuerta', 'intocable', 'callado', 'cdS', 'cdP', 'cdL', 'su']) p[k] = Math.max(0, (p[k] || 0) - dt);
   if (p.rol === 'guardia' && p.est === 'libre') { if (p.corre && p.anda) { if ((p.tr -= dt) <= 0) { p.tr = 1.3; ruido(p, 1) } } if (G.salida && p.id === 'O' && !MUNDO.enBoca(p.x, p.z)) { p.est = 'fuera'; avisa({ t: 'fuera', a: p.k }) } }
   if (p.bot) piensa(p, dt) }
  for (const m of panas()) { if (!m.arrastra) continue; const a = G.jug.get(m.arrastra); if (a?.est !== 'arrastrado') { m.arrastra = null; continue } if (m.agarra > 0) { const k = 1 - m.agarra / C.AGARRA, s = Math.min(1, dt * 5), w = Math.max(0, Math.min(1, (k - .52) / .4)); a.x += (m.x - Math.sin(m.yawG) * .9 - a.x) * s; a.z += (m.z - Math.cos(m.yawG) * .9 - a.z) * s; m.yaw = m.yawG + Math.PI * w * w * (3 - 2 * w); continue } a.id = m.id; a.x = m.x + Math.sin(m.yaw) * .85; a.z = m.z + Math.cos(m.yaw) * .85; a.yaw = m.yaw; a.forcejeo = Math.max(0, a.forcejeo + (a.bot ? dt / (C.FORCEJEO * G.mu.forcejeo) : -dt * C.CEDE)); /* quien juega solo avanza a tirones (A y D por turnos); si para, pierde terreno */ if (a.forcejeo >= 1) { Object.assign(a, { est: 'libre', vida: 1, inmune: 3, veloz: 2.5, x: m.x, z: m.z, mv: a.mv + 1 }); m.arrastra = null; m.aturdido = C.ATURDE; avisa({ t: 'escapa', a: a.k, de: m.k }) } }
  for (const c of G.car) { const a = G.jug.get(c.preso); if (!a) { c.preso = null; continue } if ((a.tPreso -= dt) <= 0) { sale(c); for (; a.cintas > 0; a.cintas--) aparece('cinta', a.id, a.x + azar_() * .3 - .15, a.z + azar_() * .3 - .15); Object.assign(a, { rol: 'eco', est: 'libre', vida: 2, her: [], cd: 0, aturdido: 1.5, arrastra: null, oculto: null, hace: null, cdS: 4, cdP: 2, cdL: 4 }); avisa({ t: 'eco', a: a.k }) } }
  for (const m of panas()) if (m.carga > 0) { if (m.aturdido > 0 || m.est !== 'libre') m.carga = 0; else embiste(m, dt) }
  vuelan(dt); acciones(dt); sabotaje(dt); oficina(dt); puestos(dt); sucesos(dt); acaba();
 }

 /* ---------- los que lleva el ordenador ---------- */
 function hacia(p, meta, dt, corre) { // un paso por el camino más corto. Devuelve las casillas que faltan
  if (meta < 0) return 0; const c = campo(meta, pasa(p)), n = nodo(p.id, p.x, p.z); if (n < 0) { const q = N.por.get(p.id) && [...N.por.get(p.id).values()][0]; if (q != null) { p.x = N.X[q]; p.z = N.Z[q] } return 9 } if (c[n] === 65535 || c[n] === 0) { p.anda = false; return c[n] === 0 ? 0 : 9999 }
  p.corre = !!corre && p.rol === 'guardia' && p.aire > 0; const v = velocidad(p) * dt; let q = n, r = n; for (let i = 0; i < 5; i++) { let m = -1, d = c[q]; for (let k = 0; k < 4; k++) { const w = N.V[q * 4 + k]; if (w >= 0 && c[w] < d) { d = c[w]; m = w } } if (m < 0) break; if (N.S[m] !== p.id) { if (q === n && p.rol !== 'eco') { const tb = tablasEn(p.id, N.S[m]); if (tb != null) { if ((p.empuja = (p.empuja ?? (p.rol === 'guardia' ? 1.4 : 1.3 * G.trancas.get(tb))) - dt) > 0) { p.anda = false; return c[n] } p.empuja = null; astilla(tb, p, true) } const kk = N.S[m] < p.id ? N.S[m] + '|' + p.id : p.id + '|' + N.S[m]; if (p.rol === 'guardia') { if (p.miedo > 0 && ![...G.rotas.values()].some(q => q.includes(kk))) { G.cierre[kk] = G.t; if (p.bot && azar_() < .09 && G.trancas.size < C.TABLAS) { const i = MUNDO.PUERTAS_VIVAS.findIndex(d => puertaRompible(d) && (d.sala === p.id && d.pasillo === N.S[m] || d.sala === N.S[m] && d.pasillo === p.id)); if (i >= 0 && !G.rotas.has(i)) p.clava = i } } } else if (cerrada_(p, N.S[m], kk)) { if ((p.empuja = (p.empuja ?? C.PORTAZO) - dt) > 0) { p.anda = false; return cuanto(c[n]) } delete G.cierre[kk] } p.empuja = null; p.id = N.S[m]; p.x = N.X[m]; p.z = N.Z[m]; if (p.clava != null) { atranca(p.clava, p); p.clava = null } r = -1 } break } q = r = m; if (i > 1 && !recto(p.id, p, { x: N.X[m], z: N.Z[m] })) break }
  if (r >= 0) { const dx = N.X[r] - p.x, dz = N.Z[r] - p.z, l = hyp(dx, dz) || 1, s = Math.min(v, l); p.x += dx / l * s; p.z += dz / l * s; if (l > .05) p.yaw += mod(Math.atan2(-dx, -dz) - p.yaw) * Math.min(1, dt * 9) } p.anda = v > 0; return cuanto(c[n]);
 }
 const cerrada_ = (p, otra, kk) => sim ? G.t - (G.cierre[kk] ?? -99) < 30 : MUNDO.vanos(p.id).some(v => v.otro === otra && !v.p.arco && !v.p.rejilla && Math.abs(v.p.ang) < .9);
 const metaEn = o => nodo(o.id, o.x, o.z), junto_ = (o, r) => { r = Math.round(r * 4) / 4; const kn = '_n' + r; if (o[kn] != null) return o[kn]; let m = -1, d = 99; for (const n of N.por.get(o.id).values()) { const l = hyp(N.X[n] - o.x, N.Z[n] - o.z); if (l < d && l >= r && !N.blk?.[n]) { d = l; m = n } } Object.defineProperty(o, kn, { value: m, configurable: true }); return m }, salaAl = () => { const l = [...N.por.keys()].filter(id => id !== 'O'), id = al(l); return al([...N.por.get(id).values()].filter(n => !N.blk?.[n])) };
 const pasos_ = (p, meta) => { const n = nodo(p.id, p.x, p.z), c = campo(meta, pasa(p)); return n < 0 ? 9999 : cuanto(c[n]) }, DEF = nodo('O', 0, 1.1);
 function sitiosDe(que) { const l = []; if (que === 'cinta') { for (const id in MUNDO.MESAS) if (N.por.has(+id || id)) MUNDO.MESAS[id].forEach((m, i) => l.push({ k: 't' + id + i, id: +id || id, x: m.x, y: m.y, z: m.z, r: .5 })) } else if (que === 'fusible') { for (const id in MUNDO.COFRES) if (N.por.has(+id || id)) MUNDO.COFRES[id].forEach((c, i) => c.que === 'herramientas' && l.push({ k: 'c' + id + i, id: +id || id, x: c.x, z: c.z, r: .55, c })); for (const id in MUNDO.MESAS) if (N.por.has(+id || id)) MUNDO.MESAS[id].forEach((m, i) => ['mesa_taller', 'lavadora'].includes(m.que) && l.push({ k: 'm' + id + i, id: +id || id, x: m.x, z: m.z, r: .5 })) } else for (const P of MUNDO.PASILLOS) if (!P.ducto && ['tecnico', 'almacen', 'generador', 'lavanderia'].includes(P.tema) && N.por.has(P.id)) { const e = P.ejes[P.ejes.length >> 1]; l.push({ k: 'g' + P.id, id: P.id, x: e.x + e.f[0] * e.L / 2, z: e.z + e.f[1] * e.L / 2, r: 0, ancho: 1 }) } return l }
 function nodoDe(a, id) { if (a[0] === 's') return G.sit[+a.slice(1)].n; const v = MUNDO.vanos(id).find(v => v.p === MUNDO.PUERTAS_VIVAS[+a.slice(1)]); return v ? nodo(id, v.m.x + Math.sin(v.m.a) * .6, v.m.z + Math.cos(v.m.a) * .6) : -1 }
 const SITIOS = N ? { fusible: sitiosDe('fusible'), gasolina: sitiosDe('gasolina'), cinta: sitiosDe('cinta') } : {};
 function quita(o, p) { const i = G.cosas.indexOf(o); if (i < 0) return; G.cosas.splice(i, 1); avisa({ t: 'quita', o: o.k, a: p.k }); return o.falso ? muerde(p) : true }
 function piensa(p, dt) {
  if (p.est === 'preso') { if (!p.voz && p.tPreso > 25 && azar_() < dt * .06) pide(p.k, { t: 'voz' }); p.anda = false; return } if (p.est !== 'libre') { p.anda = false; return } if (p.aturdido > 0) { p.anda = false; return } p.dec -= dt; if (p.rol === 'guardia') { if (p.corre && p.anda) p.aire = Math.max(0, p.aire - dt); else p.aire = Math.min(C.AIRE, p.aire + dt * C.AIRE / C.RESPIRA); if (p.aire <= 0) p.cansado = true; if (p.aire > C.AIRE * .4) p.cansado = false; piensaGuardia(p, dt) } else if (p.rol === 'eco') piensaEco(p, dt); else piensaPana(p, dt);
 }
 function piensaEco(p, dt) { // ronda a los vivos y, de vez en cuando, les da un susto
  if (p.dec <= 0) { p.dec = 7 + azar_() * 9; p.ronda = al(todos(a => a.rol !== 'eco' && a.est === 'libre')) || null } const a = p.ronda; if (a && a.est !== 'fuera') { if (a.id === p.id && lejos(p, a) < 3) { p.anda = false; p.yaw += mod(Math.atan2(p.x - a.x, p.z - a.z) - p.yaw) * Math.min(1, dt * 5); if (azar_() < dt * .22) espanta(p, al(['susurro', 'puerta', 'frio'])) } else hacia(p, metaEn(a), dt) } else p.anda = false;
 }
 function piensaGuardia(p, dt) {
  const v = panas().filter(m => m.aturdido <= 0 && !m.arrastra).map(m => ({ m, l: lejos(p, m) })).filter(q => q.l < (humo(p.id) ? 3.5 : oscuro() ? 6.5 : 9) && veo(p, q.m) || q.l < 3.2 && !tapa(p, q.m)).sort((a, b) => a.l - b.l)[0]; p.miedo = v ? 3 : Math.max(0, (p.miedo || 0) - dt); if (v) p.deQuien = v.m; p.luz = true; p.bajo = !v && enGas(p.id); // en el gas, agachado y sin toser
  if (p.oculto) { p.anda = false; p.tEsc -= dt; if (p.tEsc <= 0) p.oculto = null; return }
  if (v && p.cepos > 0 && v.l < 7 && v.l > 1.6 && azar_() < dt * .8) { p.cepos--; planta_(p, 'cepo', { x: p.x, z: p.z }) }
  if (p.miedo > 0 && !(p.modo === 'rescata' && p.capt && p.capt.p > .5)) { p.hace = null; const m = p.deQuien;
   if (p.modo !== 'huye' || p.dec <= 0 || p.falta < 3) { p.modo = 'huye'; p.dec = 3; let mejor = -1, s = -1e9; for (let i = 0; i < 7; i++) { const n = i === 6 && G.salida ? DEF : salaAl(), a = pasos_(p, n), b = pasos_(m, n), w = Math.min(b - a, 60) - Math.abs(a - 90) * .12 + (n === DEF ? 40 : 0); if (a < 9000 && w > s) { s = w; mejor = n } } p.meta = mejor }
   if (!v && p.miedo < 2.2) { const e = (MUNDO.ESCONDITES[p.id] || []).find(e => hyp(e.x - p.x, e.z - p.z) < 1.6); if (e && azar_() < dt * 1.2) { p.oculto = e; p.tEsc = 6 + azar_() * 7; p.anda = false; return } }
   p.falta = hacia(p, p.meta, dt, !p.cansado && (!v || v.l < 6.5 || p.miedo > 2)); return }
  if (p.dec <= 0 || p.modo === 'huye') { p.dec = 1 + azar_(); decideGuardia(p) }
  const cd = p.modo;
  if (cd === 'levanta' || cd === 'rescata') { const o = p.capt, preso = cd === 'rescata'; if (preso ? !o.preso : o.est !== 'tirado') { p.dec = 0; return } const n = preso ? junto_(o, o.w + .25) : metaEn(o); if (cerca(p, o, preso ? o.w + 1 : 1.4)) { p.anda = false; p.hace = { que: preso ? 'suelta' : 'levanta', a: preso ? G.car.indexOf(o) : o.k, t: .3 } } else hacia(p, n, dt, lejos(p, o) < 14); return }
  if (cd === 'arregla') { if (!roto(p.sab.a)) { p.dec = 0; return } if (alcanza(p, p.sab.a) && hyp(p.x - N.X[p.sab.n], p.z - N.Z[p.sab.n]) < .5) { p.anda = false; encara(p, p.sab.a, dt); p.hace = { que: 'arregla', a: p.sab.a, t: .3 } } else hacia(p, p.sab.n, dt, lejos(p, G.sab || p) < 14); return }
  if (cd === 'quema') { if (!(p.cintas > 0)) { p.dec = 0; return } if (horno(p)) { p.anda = false; p.hace = { que: 'quema', t: .3 } } else hacia(p, junto_(HORNOS[lejos(p, HORNOS[0]) < lejos(p, HORNOS[1]) ? 0 : 1], 1.2), dt, lejos(p, HORNOS[0]) < 16); return }
  if (cd === 'sale') return void hacia(p, DEF, dt, !p.cansado);
  if (cd === 'lleva' || cd === 'trabaja') { if (cerca(p, G.em, 1.5)) { p.anda = false; for (const q of ['fusible', 'gasolina']) if (p[q]) { p[q] = false; pide(p.k, { t: 'pon', que: q }) } if (G.em.fus && G.em.gas) { p.sint = (p.sint || 0) - dt; if (p.sint < -1.2) p.sint = 1.4 + azar_() * 4; p.hace = { que: 'emisora', bien: p.sint > 0, t: .3 } } else p.dec = 0 } else hacia(p, junto_(G.em, .85), dt, false); return }
  if (cd === 'busca' && p.sitio) { const s = p.sitio; if (cerca(p, s, s.ancho ? 3 : 1.35)) { p.anda = false; if ((p.mira -= dt) <= 0) { G.vistos.add(s.k); const o = sim ? null : G.cosas.find(o => o.tipo === p.quiere && o.id === s.id && (s.ancho || hyp(o.x - s.x, o.z - s.z) < 1)); if (s.c && !sim) avisa({ t: 'cofre', id: s.id, i: MUNDO.COFRES[s.id].indexOf(s.c) }); if (o || sim && azar_() < (p.quiere === 'cinta' ? Math.min(1, quedanC() / Math.max(1, p.quedan_ || 1)) : s.c ? .36 : s.ancho ? .34 : .16)) { if (!o || quita(o, p)) { if (p.quiere === 'cinta') p.cintas = (p.cintas || 0) + 1; else p[p.quiere] = true } } p.dec = 0; p.sitio = null } } else { p.mira = p.quiere === 'cinta' ? 2.4 : 1.8; hacia(p, s.ancho ? metaEn(s) >= 0 ? metaEn(s) : junto_(s, 0) : junto_(s, .45), dt, false) } return }
  p.falta = hacia(p, p.meta ?? (p.meta = salaAl()), dt, false); if (p.falta < 3) p.meta = null;
 }
 const quedanC = () => G.cin.n - G.cin.h - llevan(), buscaC = p => { if (!arden(60)) return false; if (p.modo === 'busca' && p.sitio && p.quiere === 'cinta') return true; const otros = guardias().filter(a => a !== p), l = p.clase !== 'e' && quedanC() > 0 ? SITIOS.cinta.filter(s => !G.vistos.has(s.k) && !otros.some(a => a.sitio === s)) : []; /* no saben dónde están: miran sitio por sitio */ if (!l.length) return false; p.quiere = 'cinta'; p.quedan_ = l.length; p.sitio = l.map(s => [s, lejos(p, s) + azar_() * 22]).sort((a, b) => a[1] - b[1])[0][0]; p.mira = 2.4; p.modo = 'busca'; return true };
 function decideGuardia(p) {
  const otros = guardias().filter(a => a !== p), peligro = o => panas().some(m => lejos(m, o) < 6 && !m.arrastra && veo(m, o)), masCerca = o => !otros.some(a => a.est === 'libre' && a.bot && lejos(a, o) < lejos(p, o));
  const t = otros.filter(a => a.est === 'tirado' && lejos(p, a) < 22 && !peligro(a) && masCerca(a))[0]; if (t) { p.modo = 'levanta'; p.capt = t; return }
  const c = G.car.filter(c => c.preso && masCerca(c) && (!peligro(c) || G.jug.get(c.preso).tPreso < 32))[0]; if (c && !(G.salida && G.jug.get(c.preso).tPreso < 12)) { p.modo = 'rescata'; p.capt = c; return }
  if (G.salida) { p.modo = 'sale'; return } const S = G.sab, e = G.em; if (S && !otros.some(a => a.modo === 'arregla' && a.est === 'libre') && masCerca(S) && !peligro(S) && (S.que !== 'puerta' || lejos(p, S) < 8) && !(e.p > .8 && lejos(p, e) < 3)) { const n = nodoDe(S.a, S.id); if (n >= 0) { p.modo = 'arregla'; p.sab = { a: S.a, n }; return } } if (p.fusible || p.gasolina) { p.modo = 'lleva'; return } if (p.cintas > 0 && arden(25) && (p.cintas > 1 || quedanC() <= 0 || lejos(p, HORNOS[0]) < 14)) { p.modo = 'quema'; return } if (guardias().length > 1 && guardias().filter(a => a.clase !== 'e').indexOf(p) === 1 && e.p < .6 && buscaC(p)) return; if (e.fus && e.gas) { p.modo = 'trabaja'; return }
  const tiene = q => e[q === 'fusible' ? 'fus' : 'gas'] || otros.some(a => a[q]), que = ['fusible', 'gasolina'].filter(q => !tiene(q)); if (!que.length) { if (!buscaC(p)) p.modo = p.cintas > 0 && arden(25) ? 'quema' : 'ronda'; return } if (p.modo === 'busca' && p.sitio && que.includes(p.quiere)) return;
  if (p.clase === 'e') { p.modo = 'ronda'; return } if (azar_() < .16) { p.modo = 'ronda'; p.meta = salaAl(); p.dec = 5 + azar_() * 6; return } /* duda, se da una vuelta, mira otra cosa */
  p.quiere = que.length > 1 && otros.some(a => a.modo === 'busca' && a.quiere === que[0]) ? que[1] : al(que); const l = SITIOS[p.quiere].filter(s => !G.vistos.has(s.k) && !otros.some(a => a.sitio === s)); if (!l.length) { G.vistos.clear(); p.modo = 'ronda'; return } p.sitio = l.map(s => [s, lejos(p, s) + azar_() * 22]).sort((a, b) => a[1] - b[1])[0][0]; p.mira = 1.8; p.modo = 'busca';
 }
 function encara(p, a, dt) { const s = a[0] === 's' && G.sit[+a.slice(1)]; if (!s) return; const k = Math.min(1, dt * 6), d = window.AVERIAS ? AVERIAS.lejosDe(p.rol === 'guardia' ? 'arregla' : 'rompe', (q => q?.talla || q?.escala)(window.MODELOS?.[PANAS[p.quien]?.nombre])) : .66, x = s.x + Math.sin(s.a) * d, z = s.z + Math.cos(s.a) * d; p.yaw += mod(s.a - p.yaw) * k; if (MUNDO.libre(x, z, s.id)) { p.x += (x - p.x) * k; p.z += (z - p.z) * k } } // de frente a lo que toca
 const deCara = (p, a) => { if (lejos(p, a) < 3) return true; const [x, z] = planta(p), [u, w] = planta(a), g = MUNDO.PLANTA[p.id].g + p.yaw, l = hyp(u - x, w - z) || 1; return (-Math.sin(g) * (u - x) - Math.cos(g) * (w - z)) / l > -.15 }; // lo que tiene a la espalda no lo ve, salvo que esté encima
 function piensaPana(p, dt) {
  if (p.agarra > 0 || p.cansa > 0) { p.anda = false; return } if (p.carga > 0) return; if (p.arrastra) { const c = G.car.filter(c => !c.preso).map(c => [c, pasos_(p, junto_(c, c.w + .3))]).sort((a, b) => a[1] - b[1])[0]; if (!c) { suelta(p, G.jug.get(p.arrastra)); return } if (cerca(p, c[0], c[0].w + 1)) apresa(p, c[0]); else hacia(p, junto_(c[0], c[0].w + .3), dt); return }
  if ((p.mirar = (p.mirar || 0) - dt) <= 0) { p.mirar = .2; const l = guardias().filter(a => (a.est === 'libre' && !a.oculto || a.est === 'tirado' && G.car.some(c => !c.preso)) && !tapa(p, a) && (lejos(p, a) < 2.2 || lejos(p, a) < (nublado(a.id) ? 4.5 : G.suceso?.q === 'apagon' ? 7 : C.VISTA) && deCara(p, a) && ve(p, a))).map(a => [a, lejos(p, a) + (a.est === 'tirado' ? 4 : 0) - (a.vida === 1 ? 1.5 : 0)]).sort((a, b) => a[1] - b[1]); p.ve = l[0]?.[0] || null; if (p.ve) { p.rastro = { id: p.ve.id, x: p.ve.x, z: p.ve.z, t: G.t }; p.modo = 'caza' } }
  if (p.ve && (p.ve.est === 'libre' && !p.ve.oculto || p.ve.est === 'tirado' && G.car.some(c => !c.preso))) { const a = p.ve; if (a.est === 'tirado') { if (junto(p, a, 1.5)) return void pide(p.k, { t: 'arrastra' }) } else if (p.cd <= 0 && a.inmune <= 0 && lejos(p, a) < C.GOLPE - .15) { const [x, z] = planta(p), [u, w] = planta(a); if (p.id === a.id) p.yaw = Math.atan2(p.x - a.x, p.z - a.z); return golpear(p) } if (p.id === a.id && !tapa(p, a) && recto(p.id, p, a)) { const l = hyp(a.x - p.x, a.z - p.z) || 1, s = Math.min(l, velocidad(p) * dt); p.x += (a.x - p.x) / l * s; p.z += (a.z - p.z) / l * s; p.yaw = Math.atan2(p.x - a.x, p.z - a.z); p.anda = true } else hacia(p, metaEn(a), dt); if (p.poder <= 0 && a.est === 'libre') { const l = lejos(p, a); if (p.quien === 3 && l < 7 || p.quien === 0 && l < 6 && p.id === a.id || p.quien === 1 && l > 3 && l < 9 || p.quien === 5 && p.id === a.id && l > 1.8 && l < 6 && recto(p.id, p, a)) { if (p.quien === 5) p.yaw = Math.atan2(p.x - a.x, p.z - a.z); pide(p.k, { t: 'poder' }) } } return }
  if (p.quien === 0 && p.rol === 'pana' && p.poder <= 0 && G.em.usa > 0 && p.id === G.em.id) pide(p.k, { t: 'poder' }); // a los que están en la emisora, humo
  if (p.rastro) { if (G.t - p.rastro.t < 9) { const f = hacia(p, metaEn(p.rastro), dt); if (f > 3) return; const l = MUNDO.ESCONDITES[p.id] || []; if (l.length && azar_() < .5) p.revisa = al(l) /* a ver si está en alguno: no sabe en cuál */ } p.rastro = null }
  if (p.revisa) { const q = p.revisa; if (q._id == null) q._id = p.id; const o = { id: p.id, x: q.x + Math.sin(q.a) * .9, z: q.z + Math.cos(q.a) * .9 }, n = metaEn(o); if (n < 0 || hyp(q.x - p.x, q.z - p.z) < 1.5) { if (n >= 0) golpear(p); p.revisa = null } else { const f = hacia(p, n, dt); if (f > 400 || f < 1) p.revisa = null } return }
  if (p.modo === 'rompe') { if (G.sab || G.sabCd > 0) { p.modo = 'ronda'; p.dec = 0; p.hace = null } else if (alcanza(p, p.sab.a) && hyp(p.x - N.X[p.sab.n], p.z - N.Z[p.sab.n]) < .5) { p.anda = false; encara(p, p.sab.a, dt); p.hace = { que: 'rompe', a: p.sab.a, t: .3 }; return } else { p.falta = hacia(p, p.sab.n, dt); if (p.falta > 9000) p.modo = 'ronda'; return } }
  const r = G.ruidos.filter(r => G.t - r.t < 4 && lejos(p, r) < (r.f > 2 ? 50 : r.f > 1 ? 34 : 17)).pop(); if (r && p.modo !== 'ruido') { p.modo = 'ruido'; p.meta = metaEn(r); p.dec = 9 }
  if (p.dec <= 0 || p.falta < 3 || p.meta == null || p.meta < 0) { p.dec = 14 + azar_() * 10; if (p.rol === 'pana' && !G.sab && G.sabCd <= 0 && azar_() < .5 && !panas().some(m => m !== p && m.modo === 'rompe')) { const v = azar_() < .2 && MUNDO.vanos(p.id).filter(v => puertaRompible(v.p) && !G.rotas.has(MUNDO.PUERTAS_VIVAS.indexOf(v.p)))[0], a = v ? 'd' + MUNDO.PUERTAS_VIVAS.indexOf(v.p) : 's' + G.sit.map((s, i) => [i, pasos_(p, s.n) + azar_() * 120]).sort((x, y) => x[1] - y[1])[0][0], n = nodoDe(a, p.id); if (n >= 0) { p.modo = 'rompe'; p.sab = { a, n }; return } } const c = G.car.find(c => c.preso), q = azar_(); p.modo = 'ronda'; p.meta = G.salida && q < .7 ? metaEn(azar_() < .5 ? { id: 11, x: 0, z: 0 } : { id: 12, x: 0, z: 0 }) : c && q < .3 ? junto_(c, 3) : q < .62 ? junto_(G.em, 1.5 + azar_()) : salaAl(); if (p.poder <= 0 && p.quien === 2 && azar_() < .5) pide(p.k, { t: 'poder' }); if (p.rol === 'pana') { if (!sim && azar_() < .35) pide(p.k, { t: 'falso' }); if (azar_() < .2) pide(p.k, { t: 'imita' }) } }
  p.falta = hacia(p, p.meta, dt);
 }
 /* la partida entera en una copia: si el anfitrión se va, otro la revive y sigue por donde iba. Lo que piensan los del ordenador no se guarda: lo deciden otra vez */
 const suelto = v => v === null || /^(number|string|boolean)$/.test(typeof v);
 function copia() {
  const g = {}; for (const k of ['t', 'salida', 'revela', 'sabCd', 'np', 'trabajo', 'pana']) g[k] = G[k]; for (const k of ['em', 'car', 'sit', 'sab', 'puestos', 'gas', 'of', 'dato', 'mu', 'senuelos', ...EXTRA]) g[k] = G[k]; for (const k of ['rotas', 'dano', 'arreglo', 'trancas']) g[k] = [...G[k]];
  g.jug = [...G.jug.values()].map(p => { const o = {}; for (const k in p) if (suelto(p[k])) o[k] = p[k]; o.her = p.her || []; o.oc = p.oculto ? (MUNDO.ESCONDITES[p.id] || []).indexOf(p.oculto) : -1; return o }); return g;
 }
 function revive(g) {
  g = structuredClone(g); for (const k of ['t', 'salida', 'revela', 'sabCd', 'np', 'trabajo', 'pana', 'em', 'car', 'sit', 'sab', 'puestos', 'gas', 'of', 'dato', 'mu', 'senuelos', ...EXTRA]) if (g[k] !== undefined) G[k] = g[k]; for (const k of ['rotas', 'dano', 'arreglo', 'trancas']) G[k] = new Map(g[k]);
  G.jug = new Map(g.jug.map(({ oc, ...o }) => [o.k, { ...o, hace: null, oculto: oc >= 0 ? MUNDO.ESCONDITES[o.id]?.[oc] || null : null, modo: null, meta: null, dec: 0, up: null }])); estorba(G);
 }
 if (sigue) revive(sigue);
 return Object.assign(G, { ecos, copia, palanca, puertazo, muerde, puntoDe, tick, pide, velocidad, guardias, panas, cerca, junto, lejos, quita });
}
const estorba = G => { MUNDO.estorbos = {}; for (const o of [G.em, ...G.car]) (MUNDO.estorbos[o.id] = MUNDO.estorbos[o.id] || []).push([o.x, o.z, o.w, o.d, o.a]); if (N) { // y las casillas que tapan, para que los del ordenador los rodeen en vez de atravesarlos
 N.blk = new Uint8Array(N.n); N.campos.clear(); for (const id in MUNDO.estorbos) for (const i of (N.por.get(isNaN(+id) ? id : +id) || new Map()).values()) for (const [a, b, w, d, g = 0] of MUNDO.estorbos[id]) { const c = Math.cos(g), s = Math.sin(g), u = (N.X[i] - a) * c - (N.Z[i] - b) * s, v = (N.X[i] - a) * s + (N.Z[i] - b) * c; if (Math.hypot(Math.max(0, Math.abs(u) - w), Math.max(0, Math.abs(v) - d)) < .2) N.blk[i] = 1 } } };

/* ---------- el simulador: muchas partidas seguidas entre ordenadores, sin dibujar nada ---------- */
async function simular(n = 40, g = 2, p = 2, cambios = {}, quienes = [2, 3]) {
 const antes = { ...C }, est = MUNDO.estorbos; Object.assign(C, cambios); construye(); const r = { partidas: 0, guardias: 0, seg: 0, golpes: 0, presos: 0, rescates: 0, apagadas: 0, tApaga: 0, tarde: 0, fus: 0, gas: 0, em: 0, ecos: 0, cintas: 0, quemadas: 0, sucesos: 0, fueraMedia: 0, luz: 0, aire: 0, puerta: 0, arreglos: 0 }, D = .1;
 for (let i = 0; i < n; i++) { const gente = []; for (let k = 0; k < g; k++) gente.push({ k: 'g' + k, rol: 'guardia', bot: true, clase: 'imtm'[k] }); for (let k = 0; k < p; k++) gente.push({ k: 'p' + k, rol: 'pana', quien: quienes[k % quienes.length], bot: true }); const G = partida(gente, { sim: true, avisa: e => { if (e.t === 'suceso') r.sucesos++ } }); while (!G.fin) G.tick(D); r.cintas += !!G.fin.cintas; r.quemadas += G.cin.h; r.partidas++; r.guardias += G.fin.gana === 'guardias'; r.seg += G.t; r.golpes += G.dato.golpes; r.presos += G.dato.presos; r.rescates += G.dato.rescates; r.apagadas += !!G.dato.apagada; r.tApaga += G.dato.apagada; r.tarde += G.fin.tarde; for (const k in G.dato.sab) r[k] += G.dato.sab[k]; r.arreglos += G.dato.arreglos; r.fus += !!G.dato.fus; r.gas += !!G.dato.gas; r.em += Math.min(1, G.em.p); r.fueraMedia += G.fin.fuera / g; r.ecos += [...G.jug.values()].filter(q => q.rol === 'eco').length; if (i % 4 === 3) await new Promise(q => setTimeout(q, 0)) }
 for (const k of ['seg', 'golpes', 'presos', 'rescates', 'ecos', 'fueraMedia', 'em', 'luz', 'aire', 'puerta', 'arreglos', 'quemadas', 'sucesos']) r[k] = +(r[k] / n).toFixed(2); r.tApaga = Math.round(r.tApaga / (r.apagadas || 1)); r.gananGuardias = Math.round(r.guardias / n * 100) + '%'; Object.assign(C, antes); MUNDO.estorbos = est; return r;
}
return { C, HORNOS, PANA, QUIENES, CLASES, puertaRompible, construye, partida, simular, estorba, planta, lejos, ve, nodo, campo, get N() { return N } };
})();
