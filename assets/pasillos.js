/* ===== LOS PASILLOS =====
 Lo que hay entre las salas: un pasillo por cada unión del mapa, con su puerta en cada punta. Solo existen andando
 por dentro (assets/paseo.js); las puertas de las salas están en paredes que las cámaras de seguridad no ven.
 Cada pasillo es una sala más para el motor. Medidas en metros: empieza en (0,0) y avanza hacia +z;
 `tramos` = [largo, giro al final (1 = hacia +x, -1 = hacia -x, 0 = puerta)]. */
window.MUNDO = (() => {
const PI = Math.PI, A = 1.2, ALTO = 3.3; // medio ancho y alto
const HOJA = { tono: [.6, .5, .43] }, CERCO = { tono: [.5, .4, .34] }, HIERRO = { tono: [.62, .37, .26] }, CHAPA = { tono: [.62, .6, .56] }, GOMA = { tono: [.4, .38, .36] }, PIEDRA = { tono: [.34, .36, .39] }, CARTON = { tono: [.5, .41, .31] }, TRONCO = { tono: [.8, .52, .33] };

/* dónde está cada puerta en las salas: [vecina, x, z, hacia dónde mira] */
const E = PI / 2, PARED = 5.41;
const PUERTAS = {
 1: [[2, -4.4, 4.2, E], [3, 4.4, 4.2, -E], ['d1-c', 0, PARED, PI, 'v']], 2: [[1, 4.4, 4.2, -E], [7, -2.7, PARED, PI], [5, 2.6, PARED, PI]],
 3: [[1, -4.4, 4.2, E], [5, -2.6, PARED, PI], [6, 2.6, PARED, PI], [8, 4.4, 4.2, -E], ['r101', -3.2, -1.3, 0], ['r102', -1.6, -1.3, 0], ['r103', 0, -1.3, 0], ['r104', 1.6, -1.3, 0], ['r105', 3.2, -1.3, 0]], 4: [[11, -2.6, PARED, PI], [12, 2.6, PARED, PI], ['d4-g', 0, PARED, PI, 'v'], ['d5-4', 1.8, -1.3, 0, 'v'], ['d9-4', -4.4, .3, E, 'v'], ['d4-10', 4.4, .3, -E, 'v']],
 5: [[2, -7.45, 2.65, E], [3, 7.45, 2.65, -E], ['d5-4', 1.8, 6.2, PI, 'v']], 6: [[3, -4.4, 4.2, E], [10, 0, PARED, PI], ['d8-6', 4.4, 4.2, -E, 'v'], ['d6-10', -2.5, PARED, PI, 'v']], 7: [[2, 4.4, 4.2, -E], [9, 0, PARED, PI], ['d7-9', 2.5, PARED, PI, 'v']], 8: [[3, -4.4, 4.2, E], ['d8-6', 1.5, PARED, PI, 'v']],
 9: [[7, -4.4, 4.2, E], [11, 0, PARED, PI], ['d7-9', -4.4, 2.1, E, 'v'], ['d9-4', 4.4, 3.9, -E, 'v'], ['e9', 0, -1.3, 0, 'a']], 10: [[6, 4.4, 4.2, -E], [12, 0, PARED, PI], ['d6-10', 4.4, 2.1, -E, 'v'], ['d4-10', -4.4, 3.9, E, 'v'], ['e10', 0, -1.3, 0, 'a']], 11: [[9, 0, PARED, PI], [4, -2.5, -2.7, E], ['h-lav2', 2.5, -.7, -E], ['w11c', 2.5, -2.7, -E], ['w11c', 2.5, -4.7, -E], ['w11a', -2.5, -.7, E], ['w11b', -2.5, -4.7, E]], 12: [[10, 0, PARED, PI], [4, 2.5, -2.7, -E], ['h-alm2', -2.5, -.7, E], ['w12c', -2.5, -2.7, E], ['w12c', -2.5, -4.7, E], ['w12a', 2.5, -.7, -E], ['w12b', 2.5, -4.7, -E]]
};

/* cada ambiente: pared, suelo, lámpara y niebla */
const TEMAS = {
 escuela: { pared: [301, { claro: '#8a8068', otro: '#847a62' }], suelo: 'baldosas', color: '#ffe0b0', niebla: [.008, .008, .007, .012], rodapie: 1 },
 hotel: { pared: [317, { claro: '#7c6550', otro: '#725c49', zocalo: ['#3a1c16', '#1c0c0a88', '#5a302433'] }], suelo: 'tablas', color: '#ffc890', niebla: [.01, .006, .004, .016], rodapie: 1, moldura: 1 },
 tunel: { pared: [331, { claro: '#57442f', otro: '#4c3b29', zocalo: null }], suelo: 'tierra', color: '#ffb868', niebla: [.012, .009, .006, .05] },
 tecnico: { pared: [347, { claro: '#77756c', otro: '#6e6c65', zocalo: ['#4a4a44', '#1c1c1a88', '#6a6a6033'] }], suelo: 'cemento', color: '#ffd09a', niebla: [.016, .012, .008, .03] },
 ruina: { pared: [359, { claro: '#77756c', otro: '#6e6c65', zocalo: null }], suelo: 'baldosas', color: '#d6e4ff', niebla: [.01, .012, .016, .03] },
 servicio: { pared: [373, { claro: '#7d7a64', otro: '#76725c', zocalo: ['#26333a', '#12181c88', '#4a5a6233'] }], suelo: 'baldosas', color: '#cfe0ff', niebla: [.007, .009, .011, .014], rodapie: 1 },
 comedor: { pared: [389, { claro: '#80796a', otro: '#777061', zocalo: ['#2f3f3a', '#16201d88', '#50625a33'] }], suelo: 'baldosas', color: '#ffe2b8', niebla: [.008, .008, .008, .014], rodapie: 1 },
 lavanderia: { pared: [401, { claro: '#7b817c', otro: '#717873', zocalo: ['#3d5558', '#1a262888', '#6a848833'] }], suelo: 'baldosas', color: '#d8f0ff', niebla: [.009, .011, .012, .02] },
 almacen: { pared: [419, { claro: '#77706a', otro: '#6d6660', zocalo: null }], suelo: 'cemento', color: '#ffd8a0', niebla: [.01, .009, .008, .018] },
 generador: { pared: [433, { claro: '#6f6a62', otro: '#666159', zocalo: ['#5a4a20', '#241c0c88', '#7a6a3a33'] }], suelo: 'cemento', color: '#ffb070', niebla: [.014, .01, .007, .03] },
 ducto: { pared: [0, {}], suelo: 'chapa', color: '#c8d4e0', niebla: [.004, .005, .006, .03] }
};
/* medio largo, medio fondo y separación de la pared de cada cosa */
const TAM = { taquillas: [.62, .2], banco: [.7, .2], cubo_fregona: [.25, .22, .34], expendedora: [.46, .35], carton: [.36, .31], columna_media: [.36, .36], columna_baja: [.36, .36], columna_alta: [.36, .36], escombros: [.7, .3],
 estanteria1: [.8, .24], estanteria2: [.8, .24], maquina: [.62, .36], bajante: [.19, .19], silla: [.22, .24], foco_estudio: [.3, .3, .36], camara_tv: [.3, .3, .42], lapida1: [.38, .2], lapida2: [.42, .2], lapida3: [.35, .2], pupitre: [.5, .3], fuste_caido: [.85, .27], papelera: [.17, .17], techo_caido: [.75, .45], tele_rota: [.32, .3], silla_ruedas: [.42, .42], caida: [.95, .62], mesa_comedor: [1.1, .66], lavadora: [.36, .36], generador: [.92, .5], caldera: [.8, .8], armario: [.66, .33], bidon: [.18, .1], cama: [1.02, .5], mesilla: [.23, .2], inodoro: [.21, .34], lavabo: [.29, .22], sofa: [.93, .41], maceta: [.2, .2], mostrador: [1.12, .32], carrito: [.55, .26], mesa_taller: [1.32, .44], herramientas: [.29, .14] };
const COLGADO = { cuadro_luz: .01, rejilla: .01, tablon: .01, tubos_pared: .01, conducto: .4, reloj: .04, altavoz: .1, cables: .06, tuberia: .16, tablones: .04, of_extintor: .07, of_radiador: .1, of_espuma: .06, riel: .1, tubo_roto: .01, boquete: .01, cuadro: .002, aplique: .002, espejo: .002, armarito: .002 };
/* solo a la vista: lo que se metía en otra cosa se aparta unos centímetros. Lo que estorba al andar y los escondites no cambian.
 [cosa, cuál (función o número de orden), {d: a lo largo, l: a lo ancho, giro, x: escala a lo largo}] */
const RETOQUE = {
 zl: [['lavadora', o => Math.abs(o.lat || 0) === .37, { giro: Math.PI }]], za: [['estanteria1', o => o.lat === -.6, { d: -.25, x: .68 }], ['estanteria2', o => o.lat === -.6, { d: .25, x: .68 }], ['carton', o => o.lat === 2.2, { d: .12, l: .16 }]],
 cons: [['of_extintor', 0, { d: .42 }]], h9b: [['sofa', 0, { d: -.3 }]], h10b: [['sofa', 0, { d: -.3 }]], 'p3-8': [['maceta', 0, { d: .07, l: -.09 }], ['maceta', 1, { d: .1 }]], zc: [['maceta', 0, { d: .16 }]], 'h-lav2': [['herramientas', 0, { d: -.1 }]], limp: [['herramientas', 0, { d: -.03, l: -.05 }]], 'h-alm': [['conducto', 0, { d: -.35 }], ['conducto', 1, { d: .3 }]]
}, retoca = (id, que, n, o) => RETOQUE[id]?.find(([q, cual]) => q === que && (typeof cual === 'function' ? cual(o) : cual === n))?.[2];
const TONO = { of_extintor: { tono: [.74, .6, .54] }, carton: CARTON, taquillas: { tono: [.55, .6, .56] }, banco: HOJA, silla: HOJA, pupitre: HOJA, cables: GOMA, tuberia: HIERRO, puntal: TRONCO, raices: { tono: [.42, .34, .28] }, tablones: HOJA, escombros: PIEDRA, columna_media: PIEDRA, columna_baja: PIEDRA, columna_alta: PIEDRA, fuste_caido: PIEDRA, lapida1: PIEDRA, lapida2: PIEDRA, lapida3: PIEDRA, conducto: { tono: [.5, .5, .5] }, tubos_pared: CHAPA, estanteria1: CHAPA, estanteria2: CHAPA, expendedora: { tono: [.7, .55, .52] }, of_espuma: { tono: [.3, .32, .38] }, brazo_colgado: CHAPA, bajante: CHAPA, maquina: CHAPA, tablon: { tono: [.75, .68, .6] }, techo_caido: PIEDRA, silla_ruedas: HIERRO, tubo_roto: HIERRO, tele_rota: CHAPA, cuadro_luz: { tono: [.36, .38, .36] }, cristales: { tono: [.7, .8, .78] }, boquete: { tono: [.42, .38, .34] }, fluor_roto: CHAPA, armario: { tono: [.5, .4, .34] }, lavadora: { tono: [.62, .64, .62] }, generador: { tono: [.6, .56, .5] }, mesa_comedor: { tono: [.6, .56, .5] }, sabana: { tono: [.5, .47, .42] }, caldera: { tono: [.55, .4, .32] }, cama: { tono: [.5, .46, .42] }, mesilla: { tono: [.6, .5, .43] }, inodoro: { tono: [.62, .6, .54] }, lavabo: { tono: [.62, .6, .54] }, sofa: { tono: [.62, .5, .44] }, mostrador: { tono: [.62, .48, .38] }, mesa_taller: HOJA, cuadro: { tono: [.36, .32, .26] }, aplique: { tono: [.66, .56, .42] }, carrito: { tono: [.66, .62, .56] }, maceta: { tono: [.66, .56, .46] }, bidon: { tono: [.68, .52, .46] }, herramientas: { tono: [.62, .5, .46] }, armarito: { tono: [.66, .64, .58] } };

/* LA PLANTA: dónde está cada sala en el edificio, en metros, con la silla del guardia en (0,0) y el norte hacia -z.
 Los pasillos se calculan a partir de aquí para que todo encaje: si se da una vuelta entera, se vuelve al mismo sitio.
 El plano (assets/plano.js) dibuja esto mismo. 11 y 12 van en diagonal porque siguen los pasillos de la oficina. */
const SESGO = .571, PLANTA = { O: { x: 0, z: 0, g: 0 } };
for (const [id, x, z] of [[1, 0, -57.5], [2, -14, -49], [3, 14, -49], [4, 0, -29.7], [5, 0, -38.5], [6, 24.9, -41], [7, -24.9, -41], [8, 30, -49], [9, -16.2, -33.3], [10, 16.2, -33.3]]) PLANTA[id] = { x, z, g: 0 };
const gira = (g, x, z) => [x * Math.cos(g) + z * Math.sin(g), -x * Math.sin(g) + z * Math.cos(g)];
const enPlanta = (id, x, z) => { const p = PLANTA[id], [a, b] = gira(p.g, x, z); return [p.x + a, p.z + b] };
const FONDO_O = 10.34, bocaO = s => ({ x: s * 2.05 + s * FONDO_O * Math.sin(SESGO) * 1, z: -2.55 - FONDO_O * Math.cos(SESGO), a: -s * SESGO });
for (const [id, s] of [[11, -1], [12, 1]]) { const g = PI - s * SESGO, m = bocaO(s), [a, b] = gira(g, 0, -5.93); PLANTA[id] = { x: m.x - a, z: m.z - b, g } }
function trazado(P) { // de puerta a puerta: recto, con un codo o con dos
 const puerta = (s, o) => { if (P.puntas) { const q = P.puntas[o]; return { x: q.x, z: q.z, a: q.a } } const q = PUERTAS[s].find(v => v[0] === o), [x, z] = enPlanta(s, q[1], q[2]); return { x, z, a: PLANTA[s].g + q[3] } }, A_ = P.puntas ? puerta(0, 0) : puerta(P.de, P.a), B_ = P.puntas ? puerta(0, 1) : puerta(P.a, P.de), h1 = A_.a + PI, h2 = B_.a, f = [Math.sin(h1), Math.cos(h1)], k = [Math.sin(h2), Math.cos(h2)], dx = B_.x - A_.x, dz = B_.z - A_.z;
 PLANTA[P.id] = { x: A_.x, z: A_.z, g: h1 };
 const giro = Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1)), largo = dx * f[0] + dz * f[1], lado = dx * f[1] - dz * f[0];
 if (Math.abs(giro) < .01) return Math.abs(lado) < .05 ? [[largo, 0]] : [[largo / 2, Math.sign(lado)], [Math.abs(lado), -Math.sign(lado)], [largo / 2, 0]];
 const det = f[0] * k[1] - f[1] * k[0]; return [[(dx * k[1] - dz * k[0]) / det, giro / (PI / 2)], [(f[0] * dz - f[1] * dx) / det, 0]];
}

/* [cosa, tramo, distancia aproximada, lado (-1, 0, 1), {y, sep, giro, esc, titulo...}]. Se colocan solas en el hueco libre más cercano.
 luz: cómo está la bombilla (bien, falla, rota). focos: [tramo, distancia, fuerza, 1 = parpadea, 2 = roto] */
const PASILLOS = [
 { de: 1, a: 2, tema: 'escuela', luz: 'falla', focos: [[1, 6.6, 2.6, 2]], lampara: [1, 2.6], papeles: 34, rastro: [[1, 8, .2], [1, 5.4, -.3], [1, 2.6, .1], [1, .6, .3]], charcos: [[1, 7.6, .3, .45], [1, 4.2, -.4, .4, 1]],
  cosas: [['tablon', 0, 1.2, 1, { y: 1.6 }], ['papelera', 0, 1.4, -1], ['taquillas', 1, 1.9, 1], ['taquillas', 1, 3.2, 1], ['banco', 1, 2.6, -1], ['reloj', 1, 2.6, -1, { y: 2.4 }], ['caida', 1, 5.6, -1], ['cristales', 1, 6.4, 0, { lat: .2 }], ['boquete', 1, 5.1, 1, { y: 1.5 }], ['taquillas', 1, 6.8, 1], ['cartel', 1, 7.3, -1, { y: 1.75, t: 'CLASE', p: 'SILENCIO' }], ['libros_suelo', 1, 4.4, 0, { lat: .3 }], ['altavoz', 2, 1.6, 1, { y: 2.7 }], ['mochila', 2, 1.5, -1, { sep: .25 }], ['techo_caido', 1, 7.4, -1, { esc: .75 }]] },
 { de: 1, a: 3, tema: 'hotel', luz: 'bien', focos: [[1, 6.4, 1.8, 1]], lampara: [1, 2.2], papeles: 18, charcos: [[1, 4.2, .2, .5], [1, 7.4, -.3, .35, 1]], rastro: [[1, 4.2, .2], [1, 5.6, -.1], [1, 7.6, .1]],
  cosas: [['armario', 1, 3.1, -1], ['cartel', 0, 1.2, 1, { y: 1.75, t: 'HUESPEDES', p: 'NO HAY' }], ['puerta', 1, 1.8, 1, { n: '106' }], ['puerta', 1, 2.4, -1, { n: '107' }], ['puerta', 1, 4.4, 1, { n: '108' }], ['puerta', 1, 5.4, -1, { n: '109' }], ['puerta', 1, 7, 1, { n: '110' }], ['silla_ruedas', 1, 6.7, -1, { giro: -.9 }], ['cables', 1, 3.4, 1, { y: 3 }], ['boquete', 1, 3.9, -1, { y: 1.35, esc: .8 }], ['silla', 1, 3.2, 1, { giro: .5 }], ['carton', 2, 1.6, 1, { esc: .8, giro: .3 }]] },
 { de: 2, a: 7, tema: 'escuela', luz: 'rota', focos: [[0, 1.8, 1.9, 1]], lampara: [0, 4], papeles: 28, charcos: [[0, 4.6, -.2, .5, 1], [1, 1.6, .1, .4]],
  cosas: [['taquillas', 0, 5.6, -1], ['taquillas', 0, 1.6, -1], ['tablon', 0, 1.8, 1, { y: 1.6 }], ['pupitre', 0, 3, 1, { giro: PI + .2, sep: .4 }], ['caida', 0, 3.4, -1], ['techo_caido', 0, 4.9, 1, { esc: .8 }], ['cristales', 0, 4.2, 0, { lat: -.2 }], ['cables', 0, 4.6, 1, { y: 3 }], ['boquete', 0, 4.8, -1, { y: 1.4 }], ['escombros', 1, 2.3, 1, { esc: .8 }], ['tablones', 1, 2.4, -1, { y: 1.7 }], ['columna_baja', 1, 1.5, 1]] },
 { de: 2, a: 5, tema: 'tunel', luz: 'bien', focos: [[1, 2.2, 1.1, 1]], lampara: [0, 3.4], papeles: 5, rastro: [[0, 1.4, .1], [0, 4, -.2], [0, 6.6, .1], [1, 1.4, -.1], [1, 3.2, .1]], charcos: [[0, 5.6, .3, .5, 1]],
  cosas: [['puntal', 0, 1.4, 0], ['raices', 0, 2.4, 0, { y: ALTO }], ['puntal', 0, 3.9, 0], ['raices', 0, 5, 0, { y: ALTO }], ['puntal', 0, 6.2, 0], ['pupitre', 0, 2.6, -1, { giro: PI - .2, sep: .4 }], ['escombros', 0, 5, 1, { esc: .85 }], ['tablones', 0, 2.6, 1, { y: 1.6 }], ['lapida3', 0, 5.2, -1, { giro: .2 }], ['puntal', 1, 2.3, 0], ['raices', 1, 3, 0, { y: ALTO }], ['hierba', 1, 3, 1, { sep: .3 }], ['hierba', 1, 2.4, -1, { sep: .3 }]] },
 { de: 3, a: 5, tema: 'tunel', luz: 'falla', focos: [[0, 1.7, 1, 1]], lampara: [0, 4.6], papeles: 4, charcos: [[0, 3.6, 0, .5], [1, 2, .2, .4, 1]],
  cosas: [['puntal', 0, 1.5, 0], ['raices', 0, 2.7, 0, { y: ALTO }], ['puerta', 0, 2.4, 1, { n: '113' }], ['puntal', 0, 3.6, 0], ['lapida1', 0, 4.6, -1], ['escombros', 0, 4.8, 1, { esc: .8 }], ['puntal', 0, 5.8, 0], ['raices', 0, 6.4, 0, { y: ALTO }], ['lapida2', 0, 2.4, -1, { giro: -.15 }], ['puntal', 1, 2.2, 0], ['lapida3', 1, 2.7, -1], ['hierba', 1, 3, 1, { sep: .3 }], ['raices', 1, 1.6, 0, { y: ALTO }]] },
 { de: 3, a: 6, tema: 'tecnico', luz: 'bien', focos: [[0, 5.6, 1.8, 1]], lampara: [0, 3], papeles: 8, charcos: [[0, 4.4, .1, .6, 1], [1, 2, -.1, .4, 1]],
  cosas: [['tubos_pared', 0, 2, 1, { y: 1.5 }], ['tubo_roto', 0, 4.2, 1, { y: 1.45 }], ['conducto', 0, 2.8, -1, { y: 2.75 }], ['cuadro_luz', 0, 1.9, -1, { y: 1.4 }], ['bajante', 0, 5.3, 1, { y: 1.8 }], ['carton', 0, 3.4, -1, { esc: .85, giro: .2 }], ['tele_rota', 0, 4.6, -1, { giro: .5 }], ['maquina', 1, 2.2, -1], ['of_extintor', 1, 2, 1, { y: .7 }], ['rejilla', 1, 2.4, 1, { y: 2.4 }], ['cubo_fregona', 0, 6, -1]] },
 { de: 3, a: 8, tema: 'hotel', luz: 'falla', focos: [[0, 5.2, 1.5, 2]], lampara: [0, 2], papeles: 24, charcos: [[0, 4.4, .2, .45, 1]],
  cosas: [['armario', 0, 2.6, 1], ['puerta', 0, 1.3, -1, { n: '111' }], ['puerta', 0, 1.6, 1, { n: '112' }], ['cartel', 0, 2.5, -1, { y: 1.75, t: 'PANAS', p: 'EN DIRECTO' }], ['espumas', 0, 3.2, 1], ['espumas', 0, 4, -1], ['espumas', 0, 5, 1], ['foco_estudio', 0, 3.4, -1, { apagado: 1 }], ['camara_tv', 0, 4.2, 1, { giro: .4 }], ['cables', 0, 3.6, 1, { y: 3 }], ['tele_rota', 0, 5.4, -1, { giro: -.4 }], ['cristales', 0, 4.9, 0, { lat: -.2 }], ['cartel', 0, 6.2, -1, { y: 1.75, t: 'SILENCIO', p: 'SE GRABA' }], ['silla', 0, 6, 1, { giro: .3 }], ['rotulo', 0, 7.2, 0]] },
 { de: 7, a: 9, tema: 'ruina', luz: 'rota', focos: [[1, 2.4, 1.5, 1]], lampara: [0, 3], papeles: 16, rastro: [[0, 1.6, .1], [0, 4.4, -.2], [1, 1, .1], [1, 3.4, -.1]], charcos: [[0, 3.2, 0, .55], [1, 2, .3, .4, 1]],
  cosas: [['columna_media', 0, 1.5, 1], ['techo_caido', 0, 2.8, 1], ['boquete', 0, 2.6, -1, { y: 1.4 }], ['tablones', 0, 4, -1, { y: 1.6 }], ['fuste_caido', 0, 4, -1], ['cables', 0, 3.4, 1, { y: 3 }], ['escombros', 0, 1.5, -1, { esc: .8 }], ['cartel', 0, 4.2, 1, { y: 1.7, t: 'PANAS', p: 'RUINAS' }], ['escombros', 1, 2.6, 1, { esc: .8 }], ['carton', 1, 2.8, -1, { esc: .8 }], ['silla_ruedas', 1, 1.8, -1, { giro: .8 }]] },
 { de: 6, a: 10, tema: 'tecnico', luz: 'falla', focos: [[1, 2.4, 1.6, 1]], lampara: [0, 2.8], papeles: 8, charcos: [[0, 3.6, -.2, .6, 1], [1, 1.6, .2, .4, 1]],
  cosas: [['tubo_roto', 0, 2, 1, { y: 1.5 }], ['tubos_pared', 0, 3.6, 1, { y: 1.5 }], ['cuadro_luz', 0, 1.8, -1, { y: 1.4 }], ['conducto', 0, 2.4, -1, { y: 2.75 }], ['maquina', 0, 3.2, -1], ['bajante', 0, 4.4, -1, { y: 1.8 }], ['carton', 1, 2.6, 1, { giro: .1 }], ['carton', 1, 2.6, 1, { y: .56, giro: -.2, esc: .9 }], ['of_extintor', 1, 2.2, -1, { y: .7 }], ['rejilla', 1, 3, -1, { y: 2.4 }], ['cubo_fregona', 1, 3.2, -1]] },
 { de: 9, a: 11, tema: 'servicio', luz: 'bien', focos: [[1, 3, 1.8, 1]], lampara: [0, 1.8], papeles: 20, rastro: [[1, 4, 0], [1, 2, .3], [0, 2.4, -.1], [0, .8, .2]], charcos: [[1, 2, .3, .45]],
  cosas: [['expendedora', 0, 1.3, 1], ['tablon', 0, 1.5, -1, { y: 1.65 }], ['banco', 0, 1.6, -1], ['papelera', 0, 2.2, 1], ['of_radiador', 1, 1.2, -1], ['tele_rota', 1, 2.2, 1, { giro: .3 }], ['of_extintor', 1, 2.3, -1, { y: .7 }], ['puerta', 1, 3.2, -1, { n: 'ASEO' }], ['cartel', 1, 3.2, 1, { y: 1.75, t: 'TURNO', p: 'DE NOCHE' }], ['carton', 1, 3.6, 1, { giro: -.2, esc: .85 }], ['tuberia', 1, 2.2, 1, { y: 3 }], ['cristales', 1, 1.4, 0, { lat: .3 }]] },
 { de: 10, a: 12, tema: 'servicio', luz: 'falla', focos: [[1, 2.6, 1.6, 2]], lampara: [0, 1.8], papeles: 20, charcos: [[1, 1.4, 0, .5, 1], [1, 3.4, -.3, .35]],
  cosas: [['taquillas', 0, 1.4, -1], ['banco', 0, 1.6, 1], ['cartel', 0, 1.6, 1, { y: 1.7, t: 'PANAS', p: 'ESTE' }], ['cuadro_luz', 1, 1, -1, { y: 1.4 }], ['puerta', 1, 2.2, 1, { n: 'ALMACEN' }], ['silla_ruedas', 1, 2.5, -1, { giro: 1 }], ['of_extintor', 1, 3.2, 1, { y: .7 }], ['reloj', 1, 3.4, -1, { y: 2.4 }], ['techo_caido', 1, 3.6, 1, { esc: .65 }], ['tuberia', 1, 2.2, 1, { y: 3 }]] },
 { de: 4, a: 11, tema: 'tecnico', luz: 'bien', focos: [[1, 3.4, 1.7, 1]], lampara: [0, 2.8], papeles: 16, rastro: [[0, 1.2, .2], [0, 3.8, -.1], [1, .8, .2], [1, 3.6, 0]], charcos: [[0, 3.6, .2, .5]],
  cosas: [['estanteria2', 0, 1.7, 1], ['carton', 0, 1.4, -1, { giro: .1 }], ['carton', 0, 1.4, -1, { y: .56, giro: -.15 }], ['brazos', 0, 3.4, 1], ['cuadro_luz', 0, 2.8, -1, { y: 1.4 }], ['conducto', 0, 3.4, -1, { y: 2.75 }], ['tubo_roto', 0, 4.1, -1, { y: 1.5 }], ['tele_rota', 0, 4, 1, { giro: .5 }], ['banco', 1, 2, -1], ['tablon', 1, 2, -1, { y: 1.6 }], ['tubos_pared', 1, 2.4, 1, { y: 1.5 }], ['carton', 1, 3.6, -1, { giro: .3, esc: .85 }], ['cristales', 1, 1.8, 0, { lat: .3 }], ['boquete', 1, 4.1, 1, { y: 1.4, esc: .8 }]] },
 { de: 4, a: 12, tema: 'tecnico', luz: 'rota', focos: [[0, 4.4, 1.7, 1]], lampara: [0, 2.2], papeles: 14, charcos: [[0, 3.4, .1, .5, 1], [1, 2.8, 0, .4]],
  cosas: [['carton', 0, 1.2, 1, { giro: .1 }], ['carton', 0, 2, 1, { giro: -.2 }], ['tubos_pared', 0, 1.8, -1, { y: 1.5 }], ['brazos', 0, 3.4, -1], ['estanteria1', 0, 3.4, 1], ['conducto', 0, 2.4, -1, { y: 2.75 }], ['techo_caido', 0, 4.2, -1, { esc: .8 }], ['cubo_fregona', 1, 1, 1], ['taquillas', 1, 2.4, 1], ['caida', 1, 3.2, -1], ['of_extintor', 1, 1.6, -1, { y: .7 }], ['cables', 1, 2.6, -1, { y: 3 }], ['rejilla', 1, 4, 1, { y: 2.4 }]] }
];

/* ===== RUTAS ALTERNATIVAS =====
 Zonas grandes y pasillos que rodean, para que nadie se quede sin salida, y conductos de ventilación por los que solo cabe
 una persona a gatas (los Panas no pasan). punta(sitio, x, z, a): dónde acaba, en metros de la planta, y hacia dónde entra. */
const punta = (id, x, z, a, rotulos) => ({ id, x, z, a, rotulos }), enPared = (id, con) => { const q = PUERTAS[id].find(v => v[0] === con), [x, z] = enPlanta(id, q[1], q[2]); return punta(id, x, z, PLANTA[id].g + q[3]) };
const zona = (id, nombre, corto, A, x, z, L, mas) => ({ id, nombre, corto, zona: 1, A, origen: { x, z, g: 0 }, tramos: [[L, 0]], ...mas });
const ducto = (id, a, b) => ({ id, nombre: 'CONDUCTO', ducto: 1, A: .45, alto: .85, tema: 'ducto', luz: 'rota', focos: [], lampara: [0, .4], papeles: 0, cosas: [], puntas: [a, b] });
PASILLOS.push(
 zona('zc', 'COMEDOR', 'CO', 5.8, 0, -51.2, 8.3, { tema: 'comedor', focos: [[0, 2.2, 2.4, 1], [0, 6, 2, 2]], lampara: [0, 4], papeles: 40, charcos: [[0, 5.6, 2.2, .9, 1], [0, 3, -3.4, .6], [0, 6.8, -1.2, .5]], rastro: [[0, 7.4, -1], [0, 5, -.4], [0, 3.4, -2.6], [0, 1.2, -4]],
  cosas: [['armario', 0, 4.6, 1], ['mesa_comedor', 0, 2.1, 0, { lat: -3, giro: PI / 2 + .06 }], ['mesa_comedor', 0, 2.2, 0, { lat: 2.8, giro: PI / 2 - .1 }], ['mesa_comedor', 0, 5.9, 0, { lat: -3.1, giro: PI / 2 + .3 }], ['mesa_comedor', 0, 6, 0, { lat: .3, giro: PI / 2 - .04 }], ['mesa_comedor', 0, 6.1, 0, { lat: 3.4, giro: PI / 2 + .5 }], ['expendedora', 0, 1.4, 1], ['expendedora', 0, 2.5, 1], ['estanteria1', 0, 6.6, 1], ['tablon', 0, 2, -1, { y: 1.6 }], ['cartel', 0, 6.4, -1, { y: 1.75, t: 'MENU', p: 'NO QUEDA' }], ['reloj', 0, 5.4, 1, { y: 2.5 }], ['techo_caido', 0, 7, -1], ['silla_ruedas', 0, 4.1, 0, { lat: 1.2, giro: .8 }], ['caida', 0, 6.4, -1], ['cristales', 0, 4.4, 0, { lat: -1.4 }], ['cables', 0, 2.6, 1, { y: 3 }], ['boquete', 0, 7, 1, { y: 1.4 }]] }),
 zona('zl', 'LAVANDERÍA', 'LA', 4, -18, -8.5, 10, { tema: 'lavanderia', focos: [[0, 2.4, 2.2, 1], [0, 7.6, 2, 2]], lampara: [0, 5], papeles: 8, charcos: [[0, 3.4, 1.6, 1, 1], [0, 7, -1.4, .9, 1]], rastro: [[0, 8.4, 1], [0, 6, .4], [0, 4.4, 2]],
  cosas: [['armario', 0, 1.6, -1], ['lavadora', 0, 5.6, -1], ['lavadora', 0, 6.4, -1], ['lavadora', 0, 7.2, -1], ['lavadora', 0, 8, -1], ['lavadora', 0, 2, 1], ['lavadora', 0, 2.8, 1], ['lavadora', 0, 3.6, 1], ['estanteria2', 0, 5.6, 1], ['tubo_roto', 0, 2.6, -1, { y: 1.5 }], ['tubos_pared', 0, 7, 1, { y: 1.6 }], ['sabana', 0, 3, 0, { lat: -1, y: 2.15, giro: .1 }], ['sabana', 0, 4.9, 0, { lat: .7, y: 2.2, giro: -.12 }], ['sabana', 0, 6.7, 0, { lat: -.8, y: 2.15, giro: .05 }], ['cubo_fregona', 0, 1.4, -1], ['conducto', 0, 7, -1, { y: 2.8 }], ['tele_rota', 0, 7.2, 1, { giro: .4 }]] }),
 zona('za', 'ALMACÉN', 'AL', 4, 18, -8.5, 10, { tema: 'almacen', focos: [[0, 2.4, 1.8, 2], [0, 7.6, 1.9, 1]], lampara: [0, 5], papeles: 18, charcos: [[0, 5, 1, .8, 1], [0, 8, -1.8, .5]],
  cosas: [['armario', 0, 8.6, 1], ['estanteria1', 0, 1.6, -1], ['estanteria2', 0, 7, -1], ['estanteria1', 0, 2.4, 1], ['estanteria2', 0, 5.2, 1], ['estanteria1', 0, 3, 0, { lat: -.6, giro: PI / 2 }], ['estanteria2', 0, 3.6, 0, { lat: -.6, giro: -PI / 2 }], ['estanteria1', 0, 7, 0, { lat: 1, giro: PI / 2 + .12 }], ['carton', 0, 5.2, 0, { lat: 1.8, giro: .4 }], ['carton', 0, 5.7, 0, { lat: 2.2, giro: -.2 }], ['carton', 0, 8.6, -1, { giro: .2 }], ['silla_ruedas', 0, 5, 0, { lat: -2.2, giro: 2 }], ['cuadro_luz', 0, 7.4, 1, { y: 1.4 }], ['techo_caido', 0, 8.6, 0, { lat: -.6, esc: .9 }], ['cables', 0, 5, -1, { y: 3 }], ['caida', 0, 7.2, 1]] }),
 zona('zg', 'GENERADOR', 'GE', 1.4, 0, -22.6, 8.6, { tema: 'generador', focos: [[0, 6, 1.6, 1]], lampara: [0, 3], papeles: 5, charcos: [[0, 5, .2, .7, 1]],
  cosas: [['generador', 0, 5.4, 1], ['cuadro_luz', 0, 4.4, -1, { y: 1.4 }], ['tubos_pared', 0, 6.4, -1, { y: 1.6 }], ['bidon', 0, 6.8, 1], ['of_extintor', 0, 3.3, 1, { y: .7 }], ['conducto', 0, 6, -1, { y: 2.75 }], ['carton', 0, 7.8, -1, { giro: .2 }], ['rejilla', 0, 7.6, -1, { y: 2.4 }]] }),
 { id: 'h-lav', nombre: 'GALERÍA OESTE', tema: 'ruina', luz: 'rota', puntas: [punta('p7-9', -24.6, -27.9, PI), punta('zl', -22, -4.5, E)], focos: [[0, 5, 1.6, 2], [0, 15, 1.6, 1]], lampara: [0, 10], papeles: 40, charcos: [[0, 4, .2, .6, 1], [0, 11, -.2, .6], [0, 18, .1, .7, 1]], rastro: [[0, 8, .2], [0, 11, -.2], [0, 14, .3], [0, 17, 0]],
  cosas: [['armario', 0, 1.4, -1], ['columna_media', 0, 2.4, 1], ['escombros', 0, 3.6, -1], ['boquete', 0, 5, 1, { y: 1.4 }], ['silla_ruedas', 0, 7.2, -1, { giro: .4 }], ['techo_caido', 0, 9, 1], ['tablones', 0, 8.4, -1, { y: 1.6 }], ['cables', 0, 10.4, 1, { y: 3 }], ['tele_rota', 0, 11.6, 1, { giro: .4 }], ['fuste_caido', 0, 13, -1], ['cartel', 0, 14, 1, { y: 1.7, t: 'VUELVE', p: 'ATRAS' }], ['boquete', 0, 15.6, -1, { y: 1.35 }], ['columna_baja', 0, 16.6, 1], ['escombros', 0, 18.4, -1], ['carton', 0, 20, 1, { giro: .2 }], ['cristales', 0, 12.4, 0, { lat: .2 }], ['cables', 0, 19, -1, { y: 3 }]] },
 { id: 'h-alm', nombre: 'GALERÍA ESTE', tema: 'tecnico', luz: 'falla', puntas: [punta('p6-10', 24.6, -27.9, PI), punta('za', 22, -4.5, -E)], focos: [[0, 7, 1.6, 1], [0, 17, 1.6, 2]], lampara: [0, 12], papeles: 16, charcos: [[0, 5, .1, .6, 1], [0, 13, -.2, .7, 1], [0, 19, .2, .5, 1]],
  cosas: [['taquillas', 0, 10.6, -1], ['tubos_pared', 0, 2, 1, { y: 1.5 }], ['tubo_roto', 0, 4.6, 1, { y: 1.5 }], ['tubos_pared', 0, 7, 1, { y: 1.5 }], ['bajante', 0, 8.8, 1, { y: 1.8 }], ['maquina', 0, 4.4, -1], ['conducto', 0, 6.6, -1, { y: 2.75 }], ['cuadro_luz', 0, 7.6, -1, { y: 1.4 }], ['carton', 0, 9.6, -1, { giro: .2 }], ['tubos_pared', 0, 11, 1, { y: 1.5 }], ['caida', 0, 12.4, -1], ['tubo_roto', 0, 14.2, 1, { y: 1.45 }], ['rejilla', 0, 13, 1, { y: 2.4 }], ['maquina', 0, 16, -1], ['bajante', 0, 17.4, -1, { y: 1.8 }], ['cubo_fregona', 0, 18.6, 1], ['tele_rota', 0, 20, -1, { giro: -.4 }], ['conducto', 0, 18.6, -1, { y: 2.75 }]] },
 { id: 'h-lav2', nombre: 'PASO DE LAVANDERÍA', tema: 'servicio', luz: 'rota', puntas: [punta('zl', -17.6, -8.5, 0), enPared(11, 'h-lav2')], focos: [[1, 3, 1.4, 1]], lampara: [1, 1.6], papeles: 12, charcos: [[1, 2.4, .1, .5, 1]], rastro: [[0, 1, 0], [1, 1, .1], [1, 4, -.1]],
  cosas: [['banco', 1, 2.4, 1], ['cartel', 1, 2.4, 1, { y: 1.7, t: 'TURNO', p: 'TERMINADO' }], ['cubo_fregona', 1, 3.4, -1], ['of_extintor', 1, 2, -1, { y: .7 }], ['carton', 1, 4.4, 1, { giro: .2 }], ['tuberia', 1, 2.6, -1, { y: 3 }]] },
 { id: 'h-alm2', nombre: 'PASO DEL ALMACÉN', tema: 'servicio', luz: 'rota', puntas: [punta('za', 17.6, -8.5, 0), enPared(12, 'h-alm2')], focos: [[1, 3, 1.4, 2]], lampara: [1, 1.6], papeles: 12, charcos: [[1, 2.8, -.1, .5, 1]],
  cosas: [['taquillas', 1, 2.2, -1], ['carton', 1, 2, 1, { giro: .1 }], ['carton', 1, 3, 1, { giro: -.2 }], ['cuadro_luz', 1, 3.6, -1, { y: 1.4 }], ['papelera', 1, 4.2, 1], ['tuberia', 1, 2.6, 1, { y: 3 }]] },
 ducto('d1-c', enPared(1, 'd1-c'), punta('zc', 0, -51.2, 0)), ducto('d4-g', enPared(4, 'd4-g'), punta('zg', 0, -22.6, 0)), ducto('d7-9', enPared(7, 'd7-9'), enPared(9, 'd7-9')), ducto('d6-10', enPared(6, 'd6-10'), enPared(10, 'd6-10')), ducto('d8-6', enPared(8, 'd8-6'), enPared(6, 'd8-6')),
 ducto('d5-4', enPared(5, 'd5-4'), enPared(4, 'd5-4')), ducto('d9-4', enPared(9, 'd9-4'), enPared(4, 'd9-4')), ducto('d4-10', enPared(4, 'd4-10'), enPared(10, 'd4-10')), // por el Cuarto de piezas se cruza el edificio
 ducto('dO-l', punta('O', -3, .95, E), punta('zl', -14, .95, -E)), ducto('dO-a', punta('O', 3, .95, -E), punta('za', 14, .95, E))
);
/* ===== HABITACIONES =====
 Detrás de cada puerta hay algo. anexo(id, nombre, letras en el plano, medio ancho, fondo, dónde empieza (en la planta) y hacia dónde va). */
const anexo = (id, nombre, corto, A, L, origen, mas) => ({ id, nombre, corto, zona: 1, anexo: 1, A, origen, tramos: [[L, 0]], luz: 'rota', focos: [[0, L / 2, 1.4, id.length % 2 + 1]], lampara: [0, L / 2], papeles: 8, ...mas });
const deSala = (id, x, z, a) => () => { const [u, w] = enPlanta(id, x, z); return { x: u, z: w, g: PLANTA[id].g + a } }, enMuro = (id, i, d, s) => { const P = PASILLOS.find(P => P.id === id), e = P.ejes[i], [x, z] = enPlanta(id, ...P.en(i, d, s * P.A)); return { x, z, g: PLANTA[id].g + Math.atan2(s * e.q[0], s * e.q[1]) } }; // hacia fuera de esa pared
const alFondo = (que, lat, L, o) => [que, 0, L - TAM[que][1] - .02, 0, { lat, giro: PI, fijo: 1, ...o }], alEntrar = (que, lat, o) => [que, 0, TAM[que][1] + .02, 0, { lat, fijo: 1, ...o }], colgado = (que, lat, d, y, giro, o) => [que, 0, d, 0, { lat, y, giro, fijo: 1, ...o }];
const cuarto_ = (id, n, x, lado, cosas, mas) => anexo(id, 'HABITACIÓN ' + n, '', .76, 5, { x, z: -55.3, g: 0 }, { tema: 'hotel', papeles: 6, focos: [[0, 3.2, 1.3, 1 + n % 2]], lampara: [0, 3], cosas: [['cama', 0, 1.07, 0, { lat: lado * .24, giro: -PI / 2, fijo: 1, pies: .62 }], colgado('cuadro', 0, .002, 1.85, 0, { n: n % 6 }), ...cosas], ...mas });
PASILLOS.push(
 // las cinco de Doors: estrechas y hondas, con la cama al fondo. Una puerta, una habitación
 cuarto_('r101', 101, 10.8, 1, [['mesilla', 0, 2.6, -1], ['cuadro', 0, 3.2, 1, { y: 1.7, n: 0 }], ['maceta', 0, 3.9, 1], ['aplique', 0, 2.5, 1, { y: 1.9 }]], { charcos: [[0, 3.4, -.1, .4, 1]] }),
 cuarto_('r102', 102, 12.4, -1, [['mesilla', 0, 2.6, 1], ['cuadro', 0, 3, -1, { y: 1.7, n: 3 }], ['silla', 0, 3.7, 1, { giro: .4 }], ['aplique', 0, 2.6, 1, { y: 1.95 }]], { rastro: [[0, 2.4, .3], [0, 3.6, 0], [0, 4.7, -.1]] }),
 anexo('r103', 'CUARTO DE ROPA 103', '', .75, 3, { x: 14, z: -53.3, g: 0 }, { tema: 'hotel', papeles: 3, cosas: [alEntrar('taquillas', 0), ['tuberia', 0, 1.4, 1, { y: 3 }], ['cuadro', 0, 1.6, -1, { y: 1.65, n: 3 }]] }),
 cuarto_('r104', 104, 15.6, 1, [['carton', 0, 3.7, 1, { esc: .7, giro: .2 }], ['cuadro', 0, 3.3, -1, { y: 1.7, n: 1 }], ['mesilla', 0, 2.6, -1], ['aplique', 0, 2.6, -1, { y: 1.95 }]], { rastro: [[0, 2.3, .1], [0, 3.4, -.2], [0, 4.8, .1]] }),
 cuarto_('r105', 105, 17.2, -1, [['tele_rota', 0, 2.7, 1, { giro: -.5, esc: .8 }], ['cuadro', 0, 3.4, 1, { y: 1.7, n: 5 }], ['maceta', 0, 3.8, -1], ['tablones', 0, 3, -1, { y: 1.6 }]], { charcos: [[0, 3, .1, .45]] }),
 anexo('r106', 'ASEO DE HUÉSPEDES', '', .9, 6.6, { x: 9.1, z: -57, g: 0 }, { tema: 'lavanderia', papeles: 6, cosas: [['inodoro', 0, .6, 1], ['inodoro', 0, 1.5, 1], ['lavabo', 0, 2.5, 1], ['lavabo', 0, 3.3, 1], ['espejo', 0, 2.5, 1, { y: 1.55 }], ['espejo', 0, 3.3, 1, { y: 1.55 }], ['tubo_roto', 0, 1.4, -1, { y: 1.5 }], alFondo('taquillas', 0, 6.6), ['papelera', 0, 2.3, -1]], charcos: [[0, 1.6, -.2, .5, 1], [0, 3.4, 0, .4]] }),
 anexo('r108', 'CUARTO DE SERVICIO', '', .66, 4.15, { x: 8.86, z: -50.25, g: 0 }, { tema: 'hotel', papeles: 3, cosas: [alEntrar('armario', 0), ['conducto', 0, 2.4, 1, { y: 2.8 }]] }),
 anexo('r111', 'HABITACIÓN 111', '', 1.325, 5.4, { x: 19.125, z: -43.6, g: 0 }, { tema: 'hotel', cosas: [alFondo('cama', .27, 5.4), alFondo('mesilla', -1.04, 5.4), ['armario', 0, 3.4, 1], colgado('cuadro', .3, 5.398, 1.75, PI, { n: 2 }), ['cuadro', 0, 1.4, 1, { y: 1.7, n: 4 }], ['aplique', 0, 3.7, -1, { y: 1.9 }], ['silla', 0, 1.6, 1, { giro: .4 }]], charcos: [[0, 3.9, -.3, .4]] }),
 anexo('r112', 'SALÓN DE HUÉSPEDES', 'SH', 3.45, 5, { x: 22, z: -51, g: 0 }, { tema: 'hotel', papeles: 14, focos: [[0, 2.4, 1.8, 1]], cosas: [['mesa_comedor', 0, 2.5, 0, { lat: 0, giro: .08 }], alEntrar('sofa', -1.9), alEntrar('sofa', 1.9), alEntrar('maceta', 0), ['armario', 0, 1.9, -1], ['armario', 0, 1.9, 1], ['cuadro', 0, 3.2, -1, { y: 1.7, n: 5 }], ['cuadro', 0, 3.2, 1, { y: 1.7, n: 1 }], colgado('cuadro', -1.9, .002, 1.85, 0, { n: 3 }), colgado('cuadro', 1.9, .002, 1.85, 0, { n: 0 }), ['tele_rota', 0, 4.2, -1, { giro: .4 }], ['aplique', 0, 4, 1, { y: 1.9 }]], charcos: [[0, 3.9, 1.6, .6], [0, 1.4, -.2, .5, 1]] }),
 anexo('r113', 'TRASTERO 113', '', 1.4, 5.9, { x: 14, z: -43.5, g: 0 }, { tema: 'almacen', cosas: [alEntrar('armario', 0), alFondo('estanteria1', 0, 5.9), ['carton', 0, 1.2, 1, { giro: .2 }], ['carton', 0, 5, -1, { giro: -.2 }], ['silla_ruedas', 0, 3.2, -1, { giro: 1 }], ['cables', 0, 3, 1, { y: 3 }], ['cuadro_luz', 0, 1.2, -1, { y: 1.4 }]] }),
 anexo('rp', 'SALA DE PROFESORES', '', 1.45, 5.9, { x: -14.05, z: -43.5, g: 0 }, { tema: 'escuela', papeles: 18, cosas: [alEntrar('estanteria2', 0), alFondo('sofa', 0, 5.9), ['taquillas', 0, 2.2, -1], ['pupitre', 0, 3.9, 1, { giro: PI, sep: .34 }], ['tablon', 0, 3.6, 1, { y: 1.6 }], colgado('cuadro', 0, 5.898, 1.8, PI, { n: 4 }), ['reloj', 0, 1.2, -1, { y: 2.4 }]], charcos: [[0, 3, .1, .4, 1]] }),
 anexo('aseo', 'ASEO', 'WC', 1.9, 3.6, () => enMuro('p9-11', 1, 2.2, -1), { tema: 'lavanderia', papeles: 8, cosas: [alFondo('inodoro', -1.3, 3.6), alFondo('inodoro', -.1, 3.6), alFondo('inodoro', 1.1, 3.6), ['lavabo', 0, 1.1, -1], ['lavabo', 0, 1.9, -1], ['espejo', 0, 1.1, -1, { y: 1.55 }], ['espejo', 0, 1.9, -1, { y: 1.55 }], ['taquillas', 0, 1.5, 1], colgado('tubo_roto', .4, 3.59, 1.9, PI)], charcos: [[0, 2.2, .2, .7, 1], [0, 1.2, -.7, .4]] }),
 anexo('limp', 'CUARTO DE LIMPIEZA', 'LI', 1.9, 3.6, () => enMuro('p10-12', 1, 2.2, 1), { tema: 'tecnico', cosas: [['carrito', 0, 1.9, 0, { lat: 0, giro: .5 }], alFondo('estanteria1', -.9, 3.6), alFondo('lavadora', .6, 3.6), alFondo('lavadora', 1.4, 3.6), ['armario', 0, 1.6, 1], ['cubo_fregona', 0, 1.2, -1], ['tubos_pared', 0, 2, -1, { y: 1.5 }]], charcos: [[0, 2.6, .8, .6, 1]] }),
 anexo('cons', 'CUARTO DEL CONSERJE', 'CJ', 1.5, 5, { x: -21.9, z: -17, g: 0 }, { tema: 'servicio', cosas: [['cama', 0, 2.5, 1], ['mesilla', 0, 3.9, 1], ['cuadro', 0, 2.4, 1, { y: 1.75, n: 2 }], ['cuadro_luz', 0, 2.5, -1, { y: 1.4 }], alFondo('armario', .2, 5), alEntrar('mesa_taller', 0), ['of_extintor', 0, 3.3, -1, { y: .7 }]], charcos: [[0, 3.4, -.5, .4]] }),
 anexo('tall', 'TALLER', 'TA', 1.5, 5, { x: 21.9, z: -17, g: 0 }, { tema: 'almacen', cosas: [['mesa_taller', 0, 2.5, -1], ['tubos_pared', 0, 2.5, -1, { y: 1.7 }], alFondo('estanteria2', 0, 5), alEntrar('taquillas', -.6), ['bidon', 0, 4.3, -1], ['maquina', 0, 2.5, 1]], charcos: [[0, 2.6, .2, .6, 1]] }),
 ...[[11, -1, ['VESTUARIO', 'VE'], ['CALDERAS', 'CA'], 'ESCOBERO'], [12, 1, ['SALA DE DESCANSO', 'DE'], ['TALLER ELÉCTRICO', 'TE'], 'TRASTERO']].flatMap(([id, s, c, a, b]) => [
  anexo('w' + id + 'c', c[0], c[1], 1.95, 3.4, deSala(id, -s * 2.5, -3.9, -s * E), { tema: 'servicio', papeles: 8, cosas: id === 11 ? [['taquillas', 0, 1.62, 0, { lat: 0, giro: PI, fijo: 1 }], ['taquillas', 0, 2.03, 0, { lat: 0, fijo: 1 }], ['banco', 0, 2.2, -1], ['taquillas', 0, 2.3, 1], alFondo('lavabo', -1.2, 3.4), alFondo('lavabo', 1.2, 3.4), colgado('espejo', -1.2, 3.398, 1.55, PI), colgado('espejo', 1.2, 3.398, 1.55, PI)] : [['mesa_comedor', 0, 1.75, 0, { lat: 0, giro: .05, esc: .66 }], alFondo('sofa', -.75, 3.4), alFondo('expendedora', 1.2, 3.4), ['cartel', 0, 1.8, -1, { y: 1.7, t: 'CAFE', p: 'NO HAY' }]], charcos: [[0, 2.7, .5, .5, 1]] }),
  anexo('w' + id + 'a', a[0], a[1], 1.9, 3.4, deSala(id, s * 2.5, .45, s * E), { tema: 'tecnico', cosas: id === 11 ? [alFondo('caldera', -.9, 3.4), alFondo('taquillas', .9, 3.4), ['maquina', 0, 1.6, 1], ['tubos_pared', 0, 1.6, -1, { y: 1.5 }], ['tubo_roto', 0, 1.6, 1, { y: 2 }]] : [alFondo('mesa_taller', 0, 3.4), colgado('cuadro_luz', -.9, 3.398, 1.6, PI), colgado('cuadro_luz', .7, 3.398, 1.6, PI), ['armario', 0, 1.6, -1], ['tele_rota', 0, 1.6, 1, { giro: .4 }], ['conducto', 0, 1.7, 1, { y: 2.75 }]], charcos: [[0, 1.6, .1, .6, 1]] }),
  anexo('w' + id + 'b', b, '', .975, 3, deSala(id, s * 2.5, -4.925, s * E), { tema: id === 11 ? 'servicio' : 'almacen', papeles: 4, cosas: [alFondo('armario', 0, 3), ['cubo_fregona', 0, 1.4, s], ['cables', 0, 1.5, -s, { y: 3 }]] })]),
 /* la planta de arriba: por las dos escaleras se llega a un salón grande, con sitio para dar vueltas */
 ...[[9, -1], [10, 1]].flatMap(([id, s]) => [
  { id: 'e' + id, nombre: 'ESCALERA ' + (s < 0 ? 'OESTE' : 'ESTE'), arriba: 1, escalera: 1, tema: s < 0 ? 'servicio' : 'hotel', luz: 'rota', alto: 5.4, focos: [[0, 4, 1.4, 1]], lampara: [0, 4.4], papeles: 0, puntas: [{ ...enPared(id, 'e' + id), arco: [2.04, 0] }, { ...punta('g' + id, s * 16.2, -39.6, PI), arco: [0, 2.04] }], cosas: [['cuadro', 0, 1.6, 1, { y: 2.5, n: 3 }], ['cuadro', 0, 2.9, 1, { y: 3.3, n: 0 }], ['cuadro', 0, 2.2, -1, { y: 2.9, n: 5 }]] },
  { id: 'g' + id, nombre: 'GALERÍA ALTA ' + (s < 0 ? 'OESTE' : 'ESTE'), arriba: 1, tema: 'hotel', luz: 'rota', puntas: [{ ...punta('e' + id, s * 16.2, -39.6, 0), ya: 1 }, punta('zt', s * 9, -48, -s * E, ['GRAN SALÓN', s < 0 ? 'ESCALERA OESTE' : 'ESCALERA ESTE'])], focos: [[0, 4, 1.7, 1], [1, 4, 1.6, 2]], lampara: [0, 6], papeles: 20, charcos: [[0, 3.2, .2, .5], [1, 3, -.2, .5, 1]], rastro: [[0, 1.4, .1], [0, 4, -.2], [0, 7, .1]],
   cosas: [['maceta', 0, 1.2, 1], ['maceta', 0, 1.2, -1], ['armario', 0, 7, -s], ['cuadro', 0, 1.9, 1, { y: 1.7, n: 1 }], ['cuadro', 0, 1.9, -1, { y: 1.7, n: 2 }], ['aplique', 0, 2.7, 1, { y: 1.95 }], ['aplique', 0, 2.7, -1, { y: 1.95 }], ['cuadro', 0, 6.3, s, { y: 1.7, n: 4 }], ['mesilla', 0, 6.4, s], ['carrito', 1, 2.6, 1, { giro: .1 }], ['cuadro', 1, 3.6, 1, { y: 1.7, n: 5 }], ['cuadro', 1, 4.6, -1, { y: 1.7, n: 0 }], ['silla', 1, 4.4, -1, { giro: .3 }], ['maceta', 1, 6.2, 1], ['aplique', 1, 5.4, 1, { y: 1.95 }], ['taquillas', 1, 5.6, -1]] },
  anexo('h' + id + 'a', 'HABITACIÓN ' + (s < 0 ? 201 : 203), s < 0 ? '201' : '203', 2, 3.6, { x: s * 17.4, z: -44, g: s * E }, { arriba: 1, tema: 'hotel', cosas: [alFondo('cama', .2, 3.6), alFondo('mesilla', -1.2, 3.6), colgado('cuadro', .2, 3.598, 1.75, PI, { n: s < 0 ? 2 : 4 }), ['armario', 0, 1.8, 1], ['lavabo', 0, 1.6, -1], ['espejo', 0, 1.6, -1, { y: 1.55 }], alEntrar('maceta', 1.6)], charcos: [[0, 1.8, 0, .5]] }),
  anexo('h' + id + 'b', 'HABITACIÓN ' + (s < 0 ? 202 : 204), s < 0 ? '202' : '204', 2, 3.6, { x: s * 15, z: -44.4, g: -s * E }, { arriba: 1, tema: 'hotel', cosas: [alFondo('cama', -.6, 3.6), alFondo('mesilla', .8, 3.6), alFondo('mesilla', 1.5, 3.6), ['sofa', 0, 1.9, -1], ['armario', 0, 1.8, 1], colgado('cuadro', -.6, 3.598, 1.75, PI, { n: s < 0 ? 3 : 1 }), ['tele_rota', 0, 1, -1, { giro: .4 }]], charcos: [[0, 2, .3, .4, 1]] })]),
 zona('zt', 'GRAN SALÓN', 'SALÓN', 9, 0, -54, 12, { arriba: 1, alto: 4.2, tema: 'comedor', focos: [[0, 3, 2.4, 1], [0, 9, 2.2, 2]], lampara: [0, 6], papeles: 60, charcos: [[0, 4.4, 2.4, .9], [0, 8, -4, .8, 1], [0, 9.6, 3.6, .7], [0, 6, 0, 1, 1]], rastro: [[0, 1, 0], [0, 3, .6], [0, 5, 1.8], [0, 7.4, 3], [0, 9.6, 3.6]],
  cosas: [...[[-4.6, 3], [4.6, 3], [-4.6, 9], [4.6, 9]].map(([x, d], i) => ['columna_alta', 0, d, 0, { lat: x }]), ...[[-6.6, 6, .1], [-2.4, 3.4, PI / 2 - .1], [2.6, 3, PI / 2 + .15], [6.5, 6.1, -.1], [-2.6, 8.8, PI / 2 + .2], [2.4, 9, PI / 2 - .1]].map(([x, d, a]) => ['mesa_comedor', 0, d, 0, { lat: x, giro: a }]), ['mostrador', 0, 10.4, 0, { lat: 0, giro: PI }], ['sofa', 0, 2, -1], ['sofa', 0, 2, 1], ['armario', 0, 9.4, -1], ['armario', 0, 9.4, 1], alEntrar('taquillas', -7), alEntrar('estanteria1', 5.4), alEntrar('estanteria2', -4.6), alFondo('armario', 6.6, 12), alFondo('estanteria2', -6.6, 12), ['silla_ruedas', 0, 6.4, 0, { lat: .6, giro: .7 }], ['maceta', 0, 3.8, -1], ['maceta', 0, 3.8, 1], ['maceta', 0, 7.6, -1], ['maceta', 0, 7.6, 1],
   ...[[-1, 3, 0], [1, 3, 1], [-1, 8, 2], [1, 8, 3], [-1, 10.8, 4], [1, 10.8, 5]].map(([s, d, n]) => ['cuadro', 0, d, s, { y: 1.9, n }]), ...[4.6, 7].flatMap(d => [-1, 1].map(s => ['aplique', 0, d, s, { y: 2.1 }])), ['silla', 0, 5, 0, { lat: -1, giro: 2 }], ['silla', 0, 7.2, 0, { lat: 4, giro: .4 }], ['tele_rota', 0, 11, 0, { lat: -3.4, giro: 2.6 }]] }),
 anexo('dir', 'DESPACHO DEL DIRECTOR', 'DIR', 3, 4.4, { x: 0, z: -58.4, g: 0 }, { arriba: 1, tema: 'hotel', papeles: 26, focos: [[0, 2.2, 1.6, 1]], cosas: [['mesa_taller', 0, 1.7, 0, { lat: 0 }], ['silla', 0, 1, 0, { lat: .1, giro: PI + .3, fijo: 1 }], alEntrar('estanteria1', -1.9), alEntrar('estanteria2', 1.9), ['armario', 0, 2.4, -1], ['sofa', 0, 2.4, 1], ['cuadro', 0, 3.8, -1, { y: 1.7, n: 4 }], ['cuadro', 0, 2.4, 1, { y: 1.8, n: 0 }], colgado('cuadro', 0, .002, 1.9, 0, { n: 5 }), ['maceta', 0, 3.9, 1]], charcos: [[0, 2.8, .6, .7]] })
);
/* lo que se añade a los pasillos de siempre para que no estén desnudos */
const MAS = {
 'p1-2': [['cuadro', 1, 4, -1, { y: 1.6, n: 4 }], ['papelera', 1, 7.8, 1], ['maceta', 0, 2.2, -1], ['of_extintor', 1, 4.3, 1, { y: .7 }], ['silla', 2, 1.4, 1, { giro: .3 }], ['cuadro', 1, 1, -1, { y: 1.6, n: 2 }]],
 'p1-3': [['cuadro', 1, 1, -1, { y: 1.7, n: 0 }], ['cuadro', 1, 4.4, -1, { y: 1.7, n: 1 }], ['cuadro', 1, 7.6, -1, { y: 1.7, n: 5 }], ['cuadro', 1, 2.8, 1, { y: 1.7, n: 3 }], ['aplique', 1, 2, 1, { y: 1.95 }], ['aplique', 1, 5.3, 1, { y: 1.95 }], ['aplique', 1, 5.2, -1, { y: 1.95 }], ['maceta', 1, 2, 1], ['maceta', 1, 5.3, 1], ['carrito', 1, 7.6, 1, { giro: PI / 2 - .1, sep: .55 }], ['mesilla', 1, 1.2, -1]],
 'p2-7': [['maceta', 0, 1.1, 1], ['cuadro', 0, 5.6, 1, { y: 1.6, n: 2 }], ['papelera', 0, 5.4, 1], ['silla', 1, 1.4, -1, { giro: .4 }], ['reloj', 1, 2, -1, { y: 2.4 }]],
 'p2-5': [['bidon', 0, 6.4, 1], ['carton', 0, 1.2, 1, { giro: .3 }], ['silla_ruedas', 1, 1.6, 1, { giro: 2 }], ['armario', 0, 6.6, -1]],
 'p3-5': [['armario', 0, 6.6, 1], ['carton', 0, 1.2, -1, { giro: .2 }], ['bidon', 0, 3.8, -1], ['tele_rota', 1, 1.6, 1, { giro: .4 }]],
 'p3-6': [['taquillas', 0, 5.4, -1], ['of_extintor', 0, 1.2, 1, { y: .7 }], ['bidon', 0, 3.4, 1], ['papelera', 1, 3, 1]],
 'p3-8': [['cuadro', 0, 3.8, -1, { y: 1.7, n: 3 }], ['aplique', 0, 3.6, 1, { y: 1.95 }], ['maceta', 0, 6.6, 1], ['maceta', 0, 4.6, 1], ['mesilla', 0, 2.2, -1], ['cuadro', 0, 5, -1, { y: 1.7, n: 0 }]],
 'p7-9': [['armario', 0, 5.6, 1], ['maceta', 1, 3.4, 1], ['cuadro', 1, 1.6, 1, { y: 1.6, n: 5 }], ['tele_rota', 0, 5.4, -1, { giro: .3 }]],
 'p6-10': [['taquillas', 0, 5.6, 1], ['bidon', 0, 1.2, 1], ['tele_rota', 1, 1.4, 1, { giro: .4 }]],
 'p9-11': [['taquillas', 1, 1.4, 1], ['maceta', 0, 2.4, -1], ['cuadro', 1, 3.6, -1, { y: 1.6, n: 1 }]],
 'p10-12': [['maceta', 0, 2.6, 1], ['cuadro', 1, 3.6, 1, { y: 1.6, n: 4 }], ['taquillas', 1, 3.4, -1]],
 'p4-11': [['taquillas', 1, 1, 1], ['bidon', 0, 5, -1], ['of_extintor', 0, 5, 1, { y: .7 }]],
 'p4-12': [['bidon', 0, 5.2, -1], ['maquina', 1, 4.4, 1]],
 'h-lav': [['cuadro', 0, 6.2, 1, { y: 1.6, n: 1 }], ['maceta', 0, 9.8, -1], ['taquillas', 0, 17.6, 1], ['sofa', 0, 6.4, 1], ['cuadro', 0, 19.4, 1, { y: 1.6, n: 3 }], ['carrito', 0, 10.6, -1], ['silla', 0, 2.2, -1, { giro: .4 }]],
 'h-alm': [['armario', 0, 2.6, -1], ['bidon', 0, 6.2, 1], ['banco', 0, 14.4, -1], ['carrito', 0, 19.6, 1], ['estanteria2', 0, 8, 1], ['silla_ruedas', 0, 21.4, -1, { giro: .5 }], ['of_extintor', 0, 12, 1, { y: .7 }]],
 'h-lav2': [['armario', 1, 1.2, -1], ['maceta', 0, 1.4, 1], ['cuadro', 1, 4.6, -1, { y: 1.6, n: 2 }]], 'h-alm2': [['maceta', 0, 1.4, -1], ['cuadro', 1, 1.2, 1, { y: 1.6, n: 0 }], ['bidon', 1, 4.4, -1]],
 zc: [['mostrador', 0, 7.2, 0, { lat: -3.8, giro: PI }], ['cuadro', 0, 3.4, -1, { y: 1.8, n: 1 }], ['maceta', 0, 5.4, 1], ['cuadro', 0, 7.6, 1, { y: 1.8, n: 4 }]],
 zl: [['lavadora', 0, 4.6, 0, { lat: -.37, giro: PI / 2 }], ['lavadora', 0, 5.4, 0, { lat: -.37, giro: PI / 2 }], ['lavadora', 0, 4.6, 0, { lat: .37, giro: -PI / 2 }], ['lavadora', 0, 5.4, 0, { lat: .37, giro: -PI / 2 }], ['carrito', 0, 8.6, 1, { giro: .1 }], ['banco', 0, 3.8, -1]],
 za: [['taquillas', 0, 5, -1], ['bidon', 0, 9, 0, { lat: 2.6, giro: .4 }]], zg: [['taquillas', 0, 7.4, -1]]
};
/* donde se guardan las cosas: cajas de herramientas en el suelo de los sitios de trabajo y armaritos con la cruz roja en aseos y pasillos */
const GUARDA = { herramientas: { 'p3-6': [0, 6.4, -1], 'p6-10': [1, 1.6, -1], 'p4-11': [0, 5.6, -1], 'p4-12': [0, 1.6, -1], 'h-alm': [0, 15, 1], 'p2-5': [0, 4.4, 1], zg: [0, 2.2, -1], za: [0, 4, -1], zl: [0, 8.8, 1], tall: [0, 1.6, -1], cons: [0, 3.9, -1], limp: [0, 2.6, 1], w11a: [0, 1.2, -1], w12a: [0, 2.4, 1], r113: [0, 3.6, 1], 'h-lav2': [1, 3.8, 1], 'p1-2': [1, 7, -1], h10b: [0, 2.8, 1] },
 armarito: { r106: [0, 4.4, 1], aseo: [0, 2.6, -1], zl: [0, 4.6, 1], tall: [0, 4, 1], w11c: [0, 1, 1], 'p10-12': [1, 1.6, -1], 'p1-3': [1, 6.2, 1], cons: [0, 1.2, -1], h10a: [0, 2.6, -1], zc: [0, 4.4, -1], 'p7-9': [0, 1.2, -1], g9: [1, 2.4, -1] } };
for (const que in GUARDA) for (const id in GUARDA[que]) (MAS[id] = MAS[id] || []).push([que, ...GUARDA[que][id], que === 'armarito' ? { y: 1.5 } : {}]);
for (const P of PASILLOS) { const id = P.id || 'p' + P.de + '-' + P.a; const m = MAS[id] || [], e = c => ['taquillas', 'armario', 'herramientas', 'armarito'].includes(c[0]); P.cosas = [...m.filter(e), ...P.cosas.filter(c => c[0] !== 'puerta'), ...m.filter(c => !e(c))] } // los escondites, primero: que no se queden sin sitio
/* lo que se añade a las salas, en los rincones que las cámaras no ven: dónde esconderse y con qué dar vueltas. [cosa, x, z, hacia dónde mira] */
const EXTRAS = {
 1: [['armario', 4.05, 2.7, -E], ['estanteria1', -2.8, 3.1, E], ['estanteria2', -3.28, 3.1, -E]], 2: [['taquillas', 4.18, 2.7, -E]], 3: [['armario', -4.05, 2.4, E], ['mostrador', 0, 3.6, PI]], 4: [['taquillas', -4.18, 2.6, E], ['armario', 4.05, 3.2, -E]],
 5: [['armario', -6.4, 5.35, PI]], 6: [['taquillas', 4.18, 2.4, -E], ['maquina', -2.62, 3, E], ['maquina', -3.34, 3, -E]], 7: [['armario', -4.05, 2.6, E], ['columna_media', 2.7, 2.9, 0], ['fuste_caido', 2.9, 3.6, .2]], 8: [['armario', 4.05, 2.8, -E], ['mesa_taller', -2.1, 3.6, E]],
 9: [['taquillas', 4.18, 2.9, -E]], 10: [['taquillas', -4.18, 2.9, E]], 11: [['armario', -2.15, 4.1, E], ['taquillas', 2.28, 3.6, -E]], 12: [['armario', 2.15, 4.1, -E], ['taquillas', -2.28, 3.6, E]]
};
/* puertas que dan directamente de un pasillo a una zona: [zona, pasillo, x, z, hacia dónde se entra en la zona, rótulo dentro, rótulo fuera] */
const DIRECTAS = [['zc', 'p1-2', -5.8, -47, E, 'ARCHIVOS', 'COMEDOR'], ['zc', 'p1-3', 5.8, -47, -E, 'DOORS', 'COMEDOR'], ['zg', 'p4-11', -1.4, -20.5, E, 'PUERTA OESTE', 'GENERADOR'], ['zg', 'p4-12', 1.4, -20.5, -E, 'PUERTA ESTE', 'GENERADOR']];
const PUERTAS_MAS = () => { const mu = (id, i, d, s) => { const q = enMuro(id, i, d, s); return [q.x, q.z, q.g] }; return [
 ['r106', 'p1-3', 8.2, -53.3, E, 'PASILLO', 'ASEO'], ['r108', 'p1-3', 8.2, -48.9, E, 'PASILLO', 'CUARTO DE SERVICIO'],
 ['r111', 'p3-8', 19.4, -43.6, 0, 'PASILLO', 'HABITACIÓN 111'], ['r112', 'p3-8', 20, -46, PI, 'PASILLO', 'SALÓN DE HUÉSPEDES'], ['r112', 'p3-8', 24, -46, PI, 'PASILLO', 'SALÓN DE HUÉSPEDES'],
 ['r113', 'p3-6', 15.4, -39.4, -E, 'PASILLO', 'TRASTERO 113'], ['rp', 'p2-7', -15.5, -39.6, E, 'PASILLO', 'SALA DE PROFESORES'], ['rp', 'p2-5', -12.6, -41.4, -E, 'TÚNEL', 'SALA DE PROFESORES'],
 ['aseo', 'p9-11', ...mu('p9-11', 1, 2.2, -1), 'PASILLO', 'ASEO'], ['limp', 'p10-12', ...mu('p10-12', 1, 2.2, 1), 'PASILLO', 'CUARTO DE LIMPIEZA'],
 ['cons', 'h-lav', -23.4, -15.8, E, 'GALERÍA', 'CUARTO DEL CONSERJE'], ['tall', 'h-alm', 23.4, -15.8, -E, 'GALERÍA', 'TALLER'],
 ['h9a', 'g9', -17.4, -44, -E, 'GALERÍA', 'HABITACIÓN 201'], ['h9b', 'g9', -15, -44.4, E, 'GALERÍA', 'HABITACIÓN 202'], ['h10a', 'g10', 17.4, -44, E, 'GALERÍA', 'HABITACIÓN 203'], ['h10b', 'g10', 15, -44.4, -E, 'GALERÍA', 'HABITACIÓN 204'], ['dir', 'zt', 0, -54, PI, 'GRAN SALÓN', 'DESPACHO DEL DIRECTOR'],
 ...[3, 11, 12].flatMap(id => PUERTAS[id].filter(q => /^[rw]/.test(q[0])).map((q, i) => { const [x, z] = enPlanta(id, q[1], q[2]), P = PASILLOS.find(P => P.id === q[0]); return [q[0], id, x, z, PLANTA[id].g + q[3] + PI, { 3: 'DOORS', 11: 'PUERTA OESTE', 12: 'PUERTA ESTE' }[id], id === 3 ? String(101 + i) : P.nombre] }))
] };
const ROTULOS = { 'h-lav': ['LAVANDERÍA', 'RUINAS'], 'h-alm': ['ALMACÉN', 'SMOKE FACTORY'], 'h-lav2': ['PUERTA OESTE', 'LAVANDERÍA'], 'h-alm2': ['PUERTA ESTE', 'ALMACÉN'] }; // [en la primera punta, en la segunda]

/* geometría: ejes de cada tramo, paredes, zonas pisables y las dos puertas */
const LARGO_ = { cuadro_luz: .5, rejilla: .36, tablon: .72, tubos_pared: 1.22, conducto: 1.22, reloj: .17, altavoz: .16, cuadro: .34, aplique: .1, espejo: .34, armarito: .27, cables: .45, tuberia: 1.15, tablones: .72, of_extintor: .14, of_radiador: .46, espumas: .5, cartel: .3, puerta: .62, brazos: .95, tubo_roto: .82, boquete: .72, hierba: .3, mochila: .2 };
const ALTOS = ['taquillas', 'expendedora', 'estanteria1', 'estanteria2', 'maquina', 'columna_media', 'columna_baja', 'puerta', 'bajante', 'foco_estudio', 'camara_tv', 'cubo_fregona', 'armario', 'lavadora', 'generador'];
for (const P of PASILLOS) {
 P.A = P.A || A; P.alto = P.alto || ALTO; P.id = P.id || 'p' + P.de + '-' + P.a; if (P.origen) PLANTA[P.id] = typeof P.origen === 'function' ? P.origen() : P.origen; else P.tramos = trazado(P); const A_ = P.A, fino = P.ducto ? .12 : .3; let x = 0, z = 0, h = 0; P.ejes = []; P.paredes = []; P.zonas = [];
 const n = P.tramos.length, codo = v => A_ * Math.tan(Math.abs(v) * PI / 4);
 P.tramos.forEach(([L, giro], i) => {
  const f = [Math.sin(h), Math.cos(h)], q = [f[1], -f[0]], previo = i ? P.tramos[i - 1][1] : 0, eje = { x, z, h, L, f, q };
  P.ejes.push(eje);
  for (const s of [-1, 1]) { const a = i ? s === Math.sign(previo) ? codo(previo) : -codo(previo) : 0, b = i < n - 1 ? s === Math.sign(giro) ? L - codo(giro) : L + codo(giro) : L; if (b > a) P.paredes.push({ eje, s, a, b }) }
  const m = A_ - (P.zona ? .32 : .28); P.zonas.push({ eje, m, a: i ? -codo(previo) * m / A_ : fino, b: i < n - 1 ? L + codo(giro) * m / A_ : L - fino });
  x += f[0] * L; z += f[1] * L; h += giro * PI / 2;
 });
 P.fin = { x, z, a: h + PI };
 P.dentro = (x, z, mas = 0) => P.zonas.some(({ eje: e, m, a, b }) => { const dx = x - e.x, dz = z - e.z, d = dx * e.f[0] + dz * e.f[1], l = dx * e.q[0] + dz * e.q[1]; return d > a - mas && d < b + mas && Math.abs(l) < m + mas });
 P.en = (i, d, lat = 0) => { const e = P.ejes[i]; return [e.x + e.f[0] * d + e.q[0] * lat, e.z + e.f[1] * d + e.q[1] * lat] };
 const puntos = P.zonas.flatMap(({ a, b }, i) => [a - .4, b + .4].flatMap(d => [-A_ - .1, A_ + .1].map(l => P.en(i, d, l))));
 P.caja = [Math.min(...puntos.map(v => v[0])), Math.max(...puntos.map(v => v[0])), Math.min(...puntos.map(v => v[1])), Math.max(...puntos.map(v => v[1]))];
 const cabe = (i, d) => Math.max(.5, Math.min(P.ejes[i].L - .5, d));
 P.charcos = P.charcos?.map(([i, d, ...r]) => [i, cabe(i, d), ...r]); P.rastro = P.rastro?.map(([i, d, l]) => [i, cabe(i, d), l]);
}
/* las puertas de verdad: una por punta de pasillo, compartida por los dos lados. ang > 0: abierta hacia el pasillo */
const VANOS = {}, PUERTAS_VIVAS = [], ESCALERAS = Object.fromEntries(PASILLOS.filter(P => P.escalera).map(P => [P.id, P.ejes[0]]));
for (const P of PASILLOS) if (P.de) for (const [sala, otra, marco] of [[P.de, P.a, { x: 0, z: 0, a: 0 }], [P.a, P.de, P.fin]]) {
 const q = PUERTAS[sala].find(v => v[0] === otra), p = { ang: 0, meta: 0, sala, otra, pasillo: P.id }, enSala = { x: q[1], z: q[2], a: q[3] };
 PUERTAS_VIVAS.push(p);
 (VANOS[sala] = VANOS[sala] || []).push({ p, m: enSala, otro: P.id, alla: marco, desdeSala: true, rotulo: otra });
 (VANOS[P.id] = VANOS[P.id] || []).push({ p, m: marco, otro: sala, alla: enSala, desdeSala: false, rotulo: sala });
}
for (const [sala, s] of [[11, -1], [12, 1]]) {
 const a = -s * .571, p = { ang: 0, meta: 0, sala, otra: 'O', pasillo: 'O', acero: true }, enSala = { x: 0, z: -5.93, a: 0 }, marco = bocaO(s);
 PUERTAS_VIVAS.push(p);
 VANOS[sala].push({ p, m: enSala, otro: 'O', alla: marco, desdeSala: true, rotulo: 'O' });
 (VANOS.O = VANOS.O || []).push({ p, m: marco, otro: sala, alla: enSala, desdeSala: false, rotulo: sala });
}
const enLocal = (id, x, z, a) => { const p = PLANTA[id], [u, w] = gira(-p.g, x - p.x, z - p.z); return { x: u, z: w, a: a - p.g } };
function abertura(sala, sitio, x, z, a, rs, rp, mas) { // `a`: hacia dónde se entra en la sala, en la planta
 const p = { ang: 0, meta: 0, sala, otra: sitio, pasillo: sitio, ...mas }, uno = enLocal(sala, x, z, a), dos = enLocal(sitio, x, z, a + PI); PUERTAS_VIVAS.push(p);
 if (p.arco) { [uno.y, dos.y] = p.arco; for (const k of ['ang', 'meta']) Object.defineProperty(p, k, { get: () => 2, set() {} }) } // un arco: siempre abierto, y puede estar a otra altura en cada lado
 (VANOS[sala] = VANOS[sala] || []).push({ p, m: uno, otro: sitio, alla: dos, desdeSala: true, rotulo: sitio, texto: rs }); (VANOS[sitio] = VANOS[sitio] || []).push({ p, m: dos, otro: sala, alla: uno, desdeSala: false, rotulo: sala, texto: rp });
}
for (const P of PASILLOS) if (P.puntas) P.puntas.forEach((q, i) => q.ya || abertura(q.id, P.id, q.x, q.z, q.a, q.rotulos?.[1] ?? ROTULOS[P.id]?.[i], q.rotulos?.[0] ?? ROTULOS[P.id]?.[1 - i], P.ducto ? { rejilla: true } : q.arco && { arco: q.arco }));
for (const [z, h, x, y, a, dentro, fuera] of [...DIRECTAS, ...PUERTAS_MAS()]) abertura(z, h, x, y, a, dentro, fuera);
/* muebles que estorbaban al andar o al perseguir: fuera uno por cada nombre. Los escondites, las mesas de las cintas y las cajas de herramientas se quedan */
const SOBRA = { r102: ['silla'], r105: ['tele_rota', 'maceta'], r101: ['maceta'], limp: ['lavadora', 'carrito'], w11c: ['banco', 'taquillas'], cons: ['mesilla'], h10b: ['sofa', 'mesilla'], h9b: ['sofa', 'mesilla'], dir: ['maceta', 'silla'], 'p3-8': ['tele_rota', 'silla', 'maceta'], 'p7-9': ['fuste_caido', 'silla_ruedas', 'maceta', 'tele_rota', 'escombros', 'columna_media'], 'p2-7': ['pupitre', 'silla', 'maceta', 'papelera', 'columna_baja'], 'p4-12': ['cubo_fregona', 'bidon', 'maquina'], 'p9-11': ['banco', 'papelera', 'maceta'], 'p10-12': ['banco', 'maceta'] };
/* los muebles, cuando ya se sabe dónde hay puertas */
for (const P of PASILLOS) {
 const n = P.tramos.length, A = P.A;
 P.cajas = []; P.apoyos = []; P.sinSitio = []; const puestos = [];
 for (const v of VANOS[P.id]) for (const w of P.paredes) { const e = w.eje, dx = v.m.x - e.x, dz = v.m.z - e.z, d = dx * e.f[0] + dz * e.f[1], l = dx * e.q[0] + dz * e.q[1]; if (Math.abs(l - w.s * A) < .05 && d > w.a && d < w.b) puestos.push({ w, d, medio: v.p.rejilla ? .55 : .75, capa: v.p.rejilla ? [0] : [0, 1, 2, 3], que: 'vano', prof: v.p.rejilla ? .9 : 1.1 }) }
 for (const q of SOBRA[P.id] || []) { const i = P.cosas.findLastIndex(c => c[0] === q && c[4]?.y !== .56); if (i >= 0) P.cosas.splice(i, 1) }
 P.cosas = P.cosas.flatMap(([que, i, d, s, o = {}]) => {
  const k = o.esc || 1, t = TAM[que], e = P.ejes[i], suelo = !!t && (!o.y || que === 'bajante'), medio = (t ? t[0] : LARGO_[que] || .1) * k;
  if (!s && o.fijo) return [[que, i, d, s, o]]; if (!s) return [[que, i, Math.max(que === 'rotulo' ? 0 : 1, Math.min(e.L - (que === 'rotulo' ? 0 : 1), d)), s, o]];
  const w = P.paredes.find(w => w.eje === e && w.s === s), libre = suelo && que !== 'puerta' ? .62 : .12, a = w.a + medio + (i ? .04 : libre), b = w.b - medio - (i < n - 1 ? .04 : libre), capa = suelo ? ALTOS.includes(que) ? [0, 1, 2] : [0] : que === 'puerta' ? [0, 1, 2] : o.apila ? [3] : o.y > 2.25 ? [4] : o.y > 1.1 || que === 'espumas' || que === 'brazos' ? [1, 2] : [0];
  if (o.y === .56) { const base = puestos.findLast(q => q.w === w && q.que === 'carton'); if (!base) { P.sinSitio.push(que); return [] } return [[que, i, base.d, s, o]] } // la caja de encima, con la de abajo
  const prof = suelo && que !== 'puerta' ? (o.sep ?? (t[2] || t[1] + .02) * k) + t[1] * k : 0, paso = q => !prof || !puestos.some(v => v.prof && v.w.eje === e && v.w !== w && Math.abs(v.d - q) < v.medio + medio + .25 && v.prof + prof > 2 * A - .78); // enfrente de otro bulto tiene que quedar sitio para pasar
  let mejor = null; for (let u = 0; u < 6 && mejor == null; u += .1) for (const q of [d + u, d - u]) if (q >= a && q <= b && paso(q) && !puestos.some(v => v.w === w && Math.abs(v.d - q) < v.medio + medio + .03 && v.capa.some(c => capa.includes(c)))) { mejor = q; break }
  if (mejor == null) { P.sinSitio.push(que + ' ' + i); return [] }
  puestos.push({ w, d: mejor, medio, capa, que, prof }); return [[que, i, mejor, s, o]];
 });
 if (!P.ducto && !P.escalera) { let m = null; for (const w of P.paredes) for (let d = w.a + .75; d < w.b - .75; d += .15) { const l = Math.abs(d - (w.a + w.b) / 2) - (w.b - w.a) * .2; if ((!m || l < m.l) && !puestos.some(v => v.w === w && Math.abs(v.d - d) < v.medio + .5 && v.capa.some(c => c < 3))) m = { l, i: P.ejes.indexOf(w.eje), d, s: w.s } } P.ventilador = m } // dónde cabe un ventilador al que se pueda llegar
 for (const [que, i, d, s, o] of P.cosas) { // lo que estorba al andar
  const t = TAM[que]; if (!t || !s && o.lat == null || o.y && que !== 'bajante') continue;
  const k = o.esc || 1, e = P.ejes[i], [cx, cz] = P.en(i, d, s ? s * (A - (o.sep ?? (t[2] || t[1] + .02) * k)) : o.lat);
  P.cajas.push(s ? [cx, cz, t[1] * k, t[0] * k, e.h + (Math.abs(o.giro) > .7 ? o.giro : 0)] : [cx, cz, t[0] * k, t[1] * k, e.h + (o.giro || 0)]); P.apoyos.push([cx, cz, Math.max(t[0], t[1]) * k]);
 }
}

const vanos = id => VANOS[id] || [];
const relativo = (m, x, z) => { const dx = x - m.x, dz = z - m.z, c = Math.cos(m.a), s = Math.sin(m.a); return [dx * c - dz * s, dx * s + dz * c] }; // [a lo ancho, hacia dentro]
function cruza(o, v) { // el mismo punto y la misma mirada, en las medidas del otro lado de la puerta
 const [u, w] = relativo(v.m, o.x, o.z), m = v.alla, c = Math.cos(m.a), s = Math.sin(m.a);
 return { ...o, ...(o.y == null ? 0 : { y: o.y - (v.m.y || 0) + (m.y || 0) }), x: m.x - u * c - w * s, z: m.z + u * s - w * c, yaw: o.yaw - v.m.a + m.a + PI };
}
const VENT = [.42, .85]; // medio ancho y alto de una rejilla
const huecos = (id, pared) => (PUERTAS[id] || []).filter(q => pared === 'f' ? q[3] === PI : pared === 'n' ? q[3] === 0 : pared === 'i' ? q[3] === E : q[3] === -E).map(q => { const v = pared === 'f' || pared === 'n' ? q[1] : q[2]; return q[4] === 'a' ? [v, .7, 4.34, 2.04] : q[4] ? [v, ...VENT] : [v, .5, 2.3] });
const huecosEn = (id, m, a, b) => vanos(id).flatMap(v => { const [u, w] = relativo(m, v.m.x, v.m.z); return Math.abs(w) < .04 && u > a - .01 && u < b + .01 ? [v.p.rejilla ? [u, ...VENT] : v.p.arco ? [u, .7, (v.m.y || 0) + 2.3, v.m.y || 0] : [u, .5, 2.3]] : [] }); // los que caen en una pared
const marco3 = (K, v) => K.M(K.T(v.m.x, v.m.y || 0, v.m.z), K.RY(v.m.a));
/* las rajas de una puerta a patadas: cada golpe abre más, siempre desde donde dio el pie */
const GRIETAS = {}; function grietas(K, n) { // la madera se abre a lo largo de la veta, con algún salto de una raja a otra, y se hunde donde dio el pie
 return GRIETAS[n] ??= K.textura(K.lz(400, 750, x => { const r = K.dado('grietas' + n), cx = 215, cy = 440; x.lineCap = 'butt';
  for (let i = 0; i < 4 + n * 4; i++) { let px = cx + (r() - .5) * (50 + n * 75), py = cy + (r() - .5) * 60; const s = r() < .5 ? -1 : 1, l = 60 + r() * (70 + n * 75), w = .8 + r() * (1 + n * .9); let y = 0; x.beginPath(); x.moveTo(px, py); while (y < l) { const d = 7 + r() * 16; y += d; px += (r() - .5) * 4.5; if (r() < .1) px += (r() - .5) * 26; x.lineTo(px, py + s * y) } x.strokeStyle = `rgba(0,0,0,${.6 + r() * .4})`; x.lineWidth = w; x.stroke(); x.beginPath(); x.moveTo(px, py + s * y); x.lineTo(px + (r() - .5) * 3, py + s * (y + 22 + r() * 30)); x.lineWidth = .7; x.stroke() }
  for (let i = 0; i < 8 + n * 12; i++) { const a = cx + (r() + r() - 1) * (22 + n * 22), b = cy + (r() + r() - 1) * (26 + n * 24), h = 8 + r() * (16 + n * 12), w = 1.5 + r() * (2 + n * 1.6); x.fillStyle = `rgba(0,0,0,${.45 + r() * .5})`; x.beginPath(); x.moveTo(a, b - h); x.lineTo(a + w, b); x.lineTo(a, b + h); x.lineTo(a - w * .7, b + (r() - .5) * 6); x.fill() }
  if (n > 1) { const d = x.createRadialGradient(cx, cy, 2, cx, cy, 26 + n * 12); d.addColorStop(0, 'rgba(0,0,0,.75)'); d.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = d; x.fillRect(0, 0, 400, 750) } })) }
function hojas(K, id, menos, sombra) { // lo que gira. Abierta, la ilumina el lado hacia el que se abre; al moverse, una luz se funde con la otra
 for (const v of vanos(id)) { if (v.p.arco) continue;
  const suya = v.p.ang > 0 ? !v.desdeSala : v.p.ang < 0 ? v.desdeSala : v.p !== menos, k = suya ? 1 : v.p === menos ? 0 : 1 - Math.min(1, Math.abs(v.p.ang) / 1.1);
  if (sombra ? k < .5 : k < .01) continue;
  const f = () => v.p.rejilla ? K.prop('sa_rejilla', K.M(marco3(K, v), K.RY(v.desdeSala ? 0 : PI), K.T(-.41, .42, .01), K.RY(v.p.ang), K.T(.41, 0, 0), K.S3(1.17, 1.84, 1)), { tono: [.5, .5, .48] }) : v.p.acero ? (() => {
   const H = K.M(marco3(K, v), K.RY(v.desdeSala ? 0 : PI), K.T(-.51, 0, 0), K.RY(v.p.ang)); K.prop('of_puerta_fondo', K.M(H, K.S3(1.22, 1.1, 1)), { tono: [.45, .42, .38] });
   if (!sombra) K.pinta(K.caja(.7, .11, .008, 0), SALAS3D.comunes.placa(K, SALAS[v.p.sala][0].toUpperCase(), 512, 100), K.M(H, K.T(.51, 1.2, -.062), K.RY(PI))) })() : (() => { const H = K.M(marco3(K, v), K.RY(v.desdeSala ? 0 : PI), K.T(-.44, .01, 0), K.RY(v.p.ang - (v.p.vib && Math.abs(v.p.ang) > .9 ? Math.sign(v.p.ang) * Math.abs(Math.sin(performance.now() * .021)) * .2 * v.p.vib : 0)), K.RZ((v.p.rota ? -.075 : 0) + (v.p.vib || 0) * Math.sin(performance.now() * .07) * .014), K.RX((v.p.tiembla || 0) * .02)); K.prop(v.p.rota ? 'sa_puerta_rota' : 'sa_puerta_doble', H, HOJA); if (v.p.dano && !sombra) for (const s of [1, -1]) K.calca(K.caja(.8, 1.5, .02, 0), grietas(K, Math.min(3, v.p.dano)), K.M(H, K.T(.44, 1.12, s * .0205), K.RY(s > 0 ? 0 : PI)), { tono: [.03, .02, .014], fuerza: 1 }) })(); k < 1 && !sombra ? K.fundido(k, f) : f();
 }
}
function cercos(K, id, menos) { // y lo que no
 for (const v of vanos(id)) {
  if (v.p === menos) continue; const B = marco3(K, v);
  if (v.p.acero) { K.prop('of_marco_puerta', K.M(B, K.S3(1.22, 1.1, 1)), CHAPA); K.pinta(K.caja(1.02, .012, .3, .8), K.TX.metal, K.M(B, K.T(0, .005, .02)), { tono: [.4, .38, .36] }); continue }
  if (v.p.arco) { for (const s of [-1, 1]) K.pinta(K.caja(.12, 2.36, .14, 1.2), K.TX.pared, K.M(B, K.T(s * .74, 1.18, .04)), { tono: [.5, .47, .42] }); K.pinta(K.caja(1.6, .14, .14, 1.2), K.TX.pared, K.M(B, K.T(0, 2.36, .04)), { tono: [.5, .47, .42] }); continue }
  if (v.p.rejilla) { for (const s of [-1, 1]) K.pinta(K.caja(.05, .92, .05, 0), K.TX.metal, K.M(B, K.T(s * .445, .45, .015)), { tono: [.4, .4, .38] }); K.pinta(K.caja(.94, .05, .05, 0), K.TX.metal, K.M(B, K.T(0, .885, .015)), { tono: [.4, .4, .38] }); continue } K.prop('sa_puerta_cerco', B, CERCO); if (v.p.tranca) for (let k = 0; k < v.p.tranca; k++) K.prop('sa_tabla', K.M(B, K.T((k - 1) * .02, .72 + k * .46, .088 + k * .004), K.RZ([.12, -.2, .06][k] + (v.p.tiembla || 0) * .05 * (k % 2 ? 1 : -1)), K.S3(.86, 1, 1)), HOJA); // cada golpe tira uno, y ahí se queda
  K.pinta(K.caja(.98, .016, .3, .8), K.TX.madera, K.M(B, K.T(0, .006, .02)), { tono: [.34, .27, .22] }); // el umbral
  const t = SALAS3D.comunes.placa(K, v.texto || SALAS[v.rotulo][0].toUpperCase(), 512, 100);
  if (id === 5) K.pinta(K.caja(.8, .11, .01, 0), t, K.M(B, K.T(0, 2.325, .082))); else K.pinta(K.caja(.92, .18, .015, 0), t, K.M(B, K.T(0, 2.53, .03)));
 }
}

/* pared con huecos de puerta: de a hasta b, mirando a +z, con el pie en y=0 */
const MUROS = new Map();
function muro(K, a, b, alto, puertas = [], u0 = a, rep = b - a) {
 const clave = [a, b, alto, puertas, u0, rep].join('|'); if (MUROS.has(clave)) return MUROS.get(clave);
 const v = [], ix = [], HM = .5, HA = 2.3, pieza = (x0, x1, y0, y1) => { if (x1 - x0 < 1e-4) return; const n = v.length / 8; for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) v.push(x, y, 0, 0, 0, 1, (x - u0) / rep, 1 - y / alto); ix.push(n, n + 1, n + 2, n, n + 2, n + 3) };
 let x = a; for (const q of puertas.map(p => p.length ? p : [p, HM, HA]).sort((m, n) => m[0] - n[0])) { const [p, hm, ha, y0] = q; pieza(x, p - hm, 0, alto); if (ha < alto) pieza(p - hm, p + hm, ha, alto); if (y0) pieza(p - hm, p + hm, 0, y0); x = p + hm } pieza(x, b, 0, alto);
 const r = K.malla(v, ix); MUROS.set(clave, r); return r;
}

/* la del túnel no es una pared: es tierra apelmazada, con bultos. Lisa donde hay algo colgado y en las esquinas */
function tierra(K, a, b, alto, lisos, huecos = []) { // huecos: las puertas que dan a un lado; ahí no hay tierra
 const v = [], ix = [], q = K.baja ? .34 : .17, corta = (de, a_, m) => { const l = []; for (let k = 0, n = Math.ceil((a_ - de) / q); k <= n; k++) l.push(de + (a_ - de) * k / n); for (const u of m) if (u > de && u < a_) { const k = l.reduce((m, v, i) => i && i < l.length - 1 && Math.abs(v - u) < Math.abs(l[m] - u) ? i : m, 1); l[k] = u } return l.sort((x, y) => x - y) }, XS = corta(a, b, huecos.flatMap(([u, m]) => [u - m, u + m])), YS = corta(0, alto, huecos.map(h => h[2])), N = XS.length - 1, H = YS.length - 1, onda = (x, y) => Math.sin(x * 2.1 + a * 3) * Math.sin(y * 1.9 + x * .7) * .5 + Math.sin(x * 5.3 + y * 3.1) * .28 + Math.sin(x * 3.7 - y * 6.7 + a) * .22;
 const f = (x, y) => { let k = Math.min(1, (x - a) / .4, (b - x) / .4); for (const l of [...lisos, ...huecos.map(h => h[0])]) k = Math.min(k, Math.max(0, (Math.abs(x - l) - .75) / .5)); return Math.max(0, k) * (.085 + .085 * onda(x, y)) * (1 + .5 * Math.max(0, .5 - y)) };
 for (let j = 0; j <= H; j++) for (let i = 0; i <= N; i++) { const x = XS[i], y = YS[j], e = .03, nx = (f(x - e, y) - f(x + e, y)) / (2 * e), ny = (f(x, y - e) - f(x, y + e)) / (2 * e), l = Math.hypot(nx, ny, 1); v.push(x, y, f(x, y), nx / l, ny / l, 1 / l, (x - a) / 3.3, 1 - y / alto) }
 for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const n = j * (N + 1) + i, mx = (XS[i] + XS[i + 1]) / 2, my = (YS[j] + YS[j + 1]) / 2; if (huecos.some(([u, m, h]) => Math.abs(mx - u) < m && my < h)) continue; ix.push(n, n + 1, n + N + 2, n, n + N + 2, n + N + 1) }
 return K.malla(v, ix);
}
const barro = K => K.textura(K.lz(...(K.baja ? [512, 512] : [1024, 1024]), (x, w0) => { // tierra con piedras metidas y raicillas; se repite cada 3,3 m sin costura
 const W = 1024, r = K.dado('barro'), { mancha, horma } = K.taller, vueltas = (px, py, R, f) => { for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) if (px + a > -R && px + a < W + R && py + b > -R && py + b < W + R) f(px + a, py + b) }; x.scale(w0 / W, w0 / W);
 x.fillStyle = '#4d3b28'; x.fillRect(0, 0, W, W); x.globalAlpha = .35; x.drawImage(horma(263, '#5a4630'), 0, 0, W, W); x.globalAlpha = 1;
 for (let i = 0; i < 260; i++) { const R = 30 + r() * 130, c = ['#1c130a66', '#6e553444', '#33241688', '#5a3a1e44'][i % 4]; vueltas(r() * W, r() * W, R, (a, b) => mancha(x, a, b, R, c)) }
 for (let i = 0; i < 9000; i++) { x.fillStyle = r() < .55 ? '#120b0555' : '#8a6e4a44'; const q = 1 + r() * 3.5; x.fillRect(r() * W, r() * W, q, q * .8) }
 for (let i = 0; i < 230; i++) { const R = 3 + r() * r() * 30, giro = r() * 6.28, forma = Array.from({ length: 9 }, () => .75 + r() * .35), tono = 58 + r() * 50, px = r() * W, py = r() * W;
  vueltas(px, py, R * 2, (a, b) => { const trazo = (k, dx, dy) => { x.beginPath(); forma.forEach((f, n) => { const g = giro + n / 9 * 6.283; x.lineTo(a + dx + Math.cos(g) * R * f * k, b + dy + Math.sin(g) * R * f * k * .8) }); x.closePath(); x.fill() }; x.fillStyle = '#0a0603bb'; trazo(1.18, R * .1, R * .16); const d = x.createLinearGradient(a, b - R, a, b + R); d.addColorStop(0, `rgb(${tono + 34},${tono + 26},${tono + 12})`); d.addColorStop(1, `rgb(${tono * .55},${tono * .47},${tono * .38})`); x.fillStyle = d; trazo(1, 0, 0) }) }
 for (let i = 0; i < 26; i++) { let px = 60 + r() * (W - 120), py = r() * W * .7, a = 1.57 + (r() - .5) * 1.4; const n = 14 + r() * 26; for (let k = 0; k < n; k++) { const nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9; for (const [c, q] of [['#0a0603aa', 5], ['#7a5c3c', 2.6]]) { x.strokeStyle = c; x.lineWidth = q * (1 - k / n) + .5; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke() } px = nx; py = ny; a += (r() - .5) * .8 } }
}));

function suelo(K, P, tipo) {
 const { textura, lz, dado } = K, { baldosas, mancha, charco, horma } = K.taller, [x0, x1, z0, z1] = P.caja, e = 227, A = P.A, W = (x1 - x0) * e, H = (z1 - z0) * e, q = Math.min(K.baja ? .34 : P.anexo ? 1.1 : P.zona ? .62 : .8, 3800 / W, 3800 / H);
 return textura(lz(W * q | 0, H * q | 0, x => {
  x.scale(q, q); const r = dado('suelo' + P.id), X = v => (v - x0) * e, Z = v => (v - z0) * e, pt = (i, d, l) => { const [a, b] = P.en(i, d, l); return [X(a), Z(b)] };
  if (tipo === 'chapa') { x.fillStyle = '#6a6e70'; x.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 2500; i++) { x.fillStyle = r() < .6 ? '#1a1c1e33' : '#a8b0b422'; x.fillRect(r() * W, r() * H, 2 + r() * 40, 1 + r() * 2) } for (let i = 0; i < W * H / 26000; i++) mancha(x, r() * W, r() * H, 12 + r() * 50, i % 2 ? '#3a1c0a66' : '#0c0c0c77') }
  else if (tipo === 'baldosas') baldosas(x, W, H, r, e);
  else if (tipo === 'tablas') {
   const g = .15 * e; for (let i = 0; i * g < W; i++) { let y = -r() * 400; while (y < H) { const l = 260 + r() * 330, v = r() * 26; x.fillStyle = `rgb(${66 + v},${43 + v * .7},${27 + v * .5})`; x.fillRect(i * g, y, g, l); for (let k = 0; k < 9; k++) { x.strokeStyle = r() < .6 ? '#1c0f0844' : '#a0744a22'; x.lineWidth = .6 + r() * 1.4; const px = i * g + r() * g; x.beginPath(); x.moveTo(px, y); x.bezierCurveTo(px + (r() - .5) * 8, y + l * .3, px + (r() - .5) * 8, y + l * .7, px, y + l); x.stroke() } x.fillStyle = '#0a0604'; x.fillRect(i * g, y + l - 2, g, 3.5); for (const k of [.2, .8]) { x.beginPath(); x.arc(i * g + g * k, y + l - 14, 2.2, 0, 7); x.fill() } y += l } x.fillStyle = '#080503'; x.fillRect(i * g - 1.6, 0, 3.2, H) }
   P.ejes.forEach((E2, i) => { for (let k = 0; k < 3; k++) { const [ax, az] = pt(i, i ? -.7 : .1, 0), [bx, bz] = pt(i, i < P.ejes.length - 1 ? E2.L + .7 : E2.L - .1, 0); x.strokeStyle = ['#1c0a08f4', '#40150ff0', '#4a1c14aa'][k]; x.lineWidth = [1.3, 1.2, .9][k] * e; x.beginPath(); x.moveTo(ax, az); x.lineTo(bx, bz); x.stroke() }
     // el dibujo: dos cenefas de hilo dorado, rombos en medio, y el centro pelado de tanto pasar
     const de = i ? -.7 : .1, hasta = i < P.ejes.length - 1 ? E2.L + .7 : E2.L - .1, raya = (a, b, c, d) => { x.beginPath(); x.moveTo(...pt(i, a, b)); x.lineTo(...pt(i, c, d)); x.stroke() };
     for (const s of [-1, 1]) for (const [d, g, c] of [[.545, .022, '#7a5a2c88'], [.47, .009, '#8a683488'], [.505, .03, '#140706aa']]) { x.strokeStyle = c; x.lineWidth = g * e; raya(de, d * s, hasta, d * s) }
     x.lineWidth = .014 * e; for (let s = de; s < hasta - .1; s += .42) { const m = Math.min(hasta, s + .42), c = (s + m) / 2; x.strokeStyle = r() < .2 ? '#6a4a2422' : '#7a562c66'; raya(s, 0, c, .36); raya(c, .36, m, 0); raya(m, 0, c, -.36); raya(c, -.36, s, 0) }
     for (let k = 0; k < (hasta - de) * 26; k++) { const [px, py] = pt(i, de + r() * (hasta - de), (r() + r() - 1) * .42), g = (.05 + r() * .16) * e, d = x.createRadialGradient(px, py, 0, px, py, g); d.addColorStop(0, r() < .55 ? '#6a50401c' : '#0a040338'); d.addColorStop(1, '#0000'); x.fillStyle = d; x.fillRect(px - g, py - g, g * 2, g * 2) } }); // la alfombra
   for (let i = 0; i < W * H / 900; i++) { x.fillStyle = r() < .5 ? '#00000038' : '#c08a6a14'; x.fillRect(r() * W, r() * H, 2 + r() * 2, 2) }
  } else {
   const base = tipo === 'tierra' ? '#6e5a42' : '#8a877c'; for (let a = 0; a < W; a += 900) for (let b = 0; b < H; b += 900) x.drawImage(horma(263 + (tipo === 'tierra'), base), a, b, 900, 900);
   if (tipo === 'tierra') { for (let i = 0; i < W * H / 9000; i++) mancha(x, r() * W, r() * H, 20 + r() * 110, ['#1a130b77', '#5a4a3044', '#0e0a0688'][i % 3]); for (let i = 0; i < W * H / 3000; i++) { const px = r() * W, py = r() * H, R = 1.5 + r() * r() * 9; x.fillStyle = '#0c0906aa'; x.beginPath(); x.arc(px + 2, py + 2, R, 0, 7); x.fill(); x.fillStyle = r() < .5 ? '#6a6456' : '#4a4436'; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill() } }
   else P.ejes.forEach((E2, i) => { for (const l of [-.86, .86]) { x.strokeStyle = '#a8842eaa'; x.lineWidth = .07 * e; x.setLineDash([.9 * e, .05 * e, .3 * e, .12 * e]); x.beginPath(); x.moveTo(...pt(i, 0, l)); x.lineTo(...pt(i, E2.L, l)); x.stroke() } x.setLineDash([]) });
   for (let i = 0; i < W * H / 40000; i++) mancha(x, r() * W, r() * H, 30 + r() * 120, i % 2 ? '#14100a66' : '#2a241a55');
   for (let i = 0; i < W * H / 200000; i++) { let px = r() * W, py = r() * H, a = r() * 6.28; x.strokeStyle = '#0a0806cc'; for (let k = 0; k < 26; k++) { x.lineWidth = 3 * (1 - k / 26) + .5; x.beginPath(); x.moveTo(px, py); px += Math.cos(a) * 13; py += Math.sin(a) * 13; x.lineTo(px, py); x.stroke(); a += (r() - .5) } }
  }
  for (const [i, d, l, R, negro] of P.charcos || []) { const [a, b] = pt(i, d, l); charco(x, r, a, b, R * e, R * .7 * e, negro ? '#070607' : '#3c0605', negro ? '#100d0c' : '#1c0302') }
  if (P.rastro) SALAS3D.comunes.arrastre(x, r, P.rastro.map(v => pt(...v)));
  for (const { eje, s, a, b } of P.paredes) { // la sombra al pie de las paredes
   const p0 = [eje.x + eje.f[0] * a + eje.q[0] * s * A, eje.z + eje.f[1] * a + eje.q[1] * s * A], l = (b - a) * e, k = .45 * e;
   x.save(); x.translate(X(p0[0]), Z(p0[1])); x.transform(eje.f[0], eje.f[1], -s * eje.q[0], -s * eje.q[1], 0, 0); const d = x.createLinearGradient(0, 0, 0, k); d.addColorStop(0, '#000000d8'); d.addColorStop(.35, '#00000068'); d.addColorStop(1, '#00000000'); x.fillStyle = d; x.fillRect(0, 0, l, k); x.restore();
  }
  for (const [a, b, R] of P.apoyos) mancha(x, X(a), Z(b), (R + .22) * e, '#000000b8');
 }));
}

/* ===== LOS RETRATOS =====
 Gente pálida, de colmillos largos y ojos inyectados en sangre que siguen a quien pasa. Cada cuadro son tres capas: el lienzo con el blanco de los ojos,
 los iris, que se mueven con quien mira, y encima el mismo lienzo con los ojos calados, para que los párpados los tapen. */
const RETRATOS = [
 { pelo: 'largo', cana: 1, fondo: ['#38301f', '#0b0a07'], ropa: 'capa', boca: 'colmillos', s: 1 }, // el conde
 { pelo: 'mono', cana: 0, fondo: ['#3a1814', '#0c0504'], ropa: 'vestido', boca: 'sangre', s: .95, velo: 1 }, // la viuda
 { pelo: 'calvo', cana: 1, fondo: ['#23302c', '#070a09'], ropa: 'cuello', boca: 'colmillos', s: 1.08, viejo: 1 }, // el que no duerme
 { pelo: 'corto', cana: 1, fondo: ['#2c3440', '#080a0e'], ropa: 'traje', boca: 'risa', s: .84 }, // el niño
 { pelo: 'gorra', cana: 0, fondo: ['#33301c', '#0b0a06'], ropa: 'guardia', boca: 'sangre', s: 1, cuello: 1 }, // el guardia de antes
 { pelo: 'largo', cana: 1, fondo: ['#2e1c2c', '#0a060a'], ropa: 'vestido', boca: 'colmillos', s: .96, duerme: 1 }, // solo abre los ojos cuando no la miras de frente
 { pelo: 'corto', cana: 0, fondo: ['#3a2c18', '#0c0905'], ropa: 'traje', boca: 'colmillos', s: .97 }, { pelo: 'mono', cana: 1, fondo: ['#1c2c34', '#06090b'], ropa: 'vestido', boca: 'risa', s: 1.03, viejo: 1 },
 { pelo: 'calvo', cana: 0, fondo: ['#34201c', '#0a0605'], ropa: 'traje', boca: 'sangre', s: 1.05 }, { pelo: 'largo', cana: 0, fondo: ['#2c3420', '#090b06'], ropa: 'vestido', boca: 'sangre', s: .93 },
 { pelo: 'gorra', cana: 1, fondo: ['#20283a', '#06080c'], ropa: 'guardia', boca: 'risa', s: 1.04, viejo: 1 }, { pelo: 'largo', cana: 1, fondo: ['#401814', '#0e0504'], ropa: 'cuello', boca: 'risa', s: 1.02, viejo: 1 },
 { pelo: 'mono', cana: 0, fondo: ['#33342c', '#0a0b08'], ropa: 'cuello', boca: 'colmillos', s: .98 }, { pelo: 'corto', cana: 1, fondo: ['#2a1c34', '#08060b'], ropa: 'traje', boca: 'sangre', s: 1, cuello: 1, viejo: 1 },
 { pelo: 'corto', cana: 0, fondo: ['#1c3028', '#050a08'], ropa: 'cuello', boca: 'risa', s: .82 }, { pelo: 'mono', cana: 1, fondo: ['#3a3024', '#0c0a07'], ropa: 'vestido', boca: 'colmillos', s: .95, velo: 1, duerme: 1 }
];
const LW = 512, LH = 686, MPX = .47 / LW, OJO = [36, 21, 8]; // separación, medio ancho y medio alto del ojo, en píxeles del lienzo
function retrato(K, n) { return SALAS3D.comunes.una('retrato' + n, () => {
 const R = RETRATOS[n], r = K.dado('retrato' + n), s = R.s * 1.3, cx = 256, cy = 300, PIEL = R.viejo ? ['#a3a48c', '#62665a', '#1d211c'] : ['#b4aa9c', '#746a62', '#231c1c'], baja = K.baja;
 const lienzo_ = K.lz(LW, LH, x => {
  const mancha = (a, b, q, c, ex = 1) => { x.save(); x.translate(a, b); x.scale(ex, 1); const d = x.createRadialGradient(0, 0, 0, 0, 0, q); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = d; x.fillRect(-q, -q, 2 * q, 2 * q); x.restore() };
  const d = x.createRadialGradient(LW * .42, LH * .34, 30, LW * .5, LH * .5, LH * .72); d.addColorStop(0, R.fondo[0]); d.addColorStop(1, R.fondo[1]); x.fillStyle = d; x.fillRect(0, 0, LW, LH);
  const P = (a, b) => [cx + a * s, cy + b * s], via = (...l) => { x.beginPath(); l.forEach((v, i) => i ? v.length > 2 ? x.bezierCurveTo(...P(v[0], v[1]), ...P(v[2], v[3]), ...P(v[4], v[5])) : x.lineTo(...P(...v)) : x.moveTo(...P(...v))) };
  const mechon = (a, b, c, e, f, g, w, col) => { x.strokeStyle = col; x.lineWidth = w * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(...P(a, b)); x.quadraticCurveTo(...P(c, e), ...P(f, g)); x.stroke() }, tinte = q => R.cana ? `rgb(${52 + q * 122 | 0},${50 + q * 118 | 0},${47 + q * 108 | 0})` : `rgb(${10 + q * 34 | 0},${8 + q * 26 | 0},${8 + q * 22 | 0})`;
  // el pelo de detrás
  if (R.pelo === 'largo') { via([-96, -120], [-150, -30, -138, 150, -166, 330], [166, 330], [138, 150, 150, -30, 96, -120], [60, -190, -60, -190, -96, -120]); x.fillStyle = '#2a2824'; x.fill(); for (let i = 0; i < 240; i++) { const k = r(), l = r() < .5 ? -1 : 1; mechon(l * (20 + 76 * k), -150 + 40 * k, l * (110 + 40 * k), 20 + r() * 80, l * (84 + 82 * r()), 210 + r() * 130, 1 + r() * 3, tinte(r() * (l < 0 ? 1 : .55))) } }
  if (R.pelo === 'mono') { x.fillStyle = '#0c0a0a'; x.beginPath(); x.ellipse(...P(0, -110), 104 * s, 92 * s, 0, 0, 7); x.ellipse(...P(6, -196), 56 * s, 46 * s, 0, 0, 7); x.fill() }
  // hombros y ropa
  const tela = { capa: ['#0d0a0c', '#2a2224'], vestido: ['#1c0608', '#4a1216'], cuello: ['#0c0d0c', '#262a26'], traje: ['#12151c', '#39424f'], guardia: ['#141c28', '#34445c'] }[R.ropa]; via([-60, 128], [-120, 170, -214, 176, -260, 262], [-270, 460], [270, 460], [260, 262], [214, 176, 120, 170, 60, 128]); { const q = x.createLinearGradient(...P(-230, 0), ...P(230, 0)); q.addColorStop(0, tela[0]); q.addColorStop(.3, tela[1]); q.addColorStop(1, tela[0]); x.fillStyle = q; x.fill() }
  via([-40, 70], [-42, 120, -50, 150, -70, 176], [0, 262], [70, 176], [50, 150, 42, 120, 40, 70]); { const q = x.createLinearGradient(...P(-50, 0), ...P(50, 0)); q.addColorStop(0, PIEL[1]); q.addColorStop(.3, PIEL[0]); q.addColorStop(.7, PIEL[1]); q.addColorStop(1, PIEL[2]); x.fillStyle = q; x.fill() } mancha(...P(0, 108), 60 * s, '#241a1acc', 1.2); for (const k of [-1, 1]) mechon(k * 30, 112, k * 20, 160, k * 5, 204, 5, '#6a5c5055');
  if (R.ropa === 'capa' || R.ropa === 'cuello') for (const k of [-1, 1]) { via([k * 34, 150], [k * 70, 120, k * 118, 60, k * 132, 26], [k * 150, 110, k * 160, 190, k * 128, 300], [k * 20, 330]); const q = x.createLinearGradient(...P(k * 40, 0), ...P(k * 150, 0)); q.addColorStop(0, '#2a0606'); q.addColorStop(.6, k < 0 ? '#7a1210' : '#470a09'); q.addColorStop(1, '#0c0506'); x.fillStyle = q; x.fill(); x.strokeStyle = '#050304'; x.lineWidth = 5 * s; x.stroke() }
  if (R.ropa === 'capa' || R.ropa === 'traje' || R.ropa === 'guardia') { via([-34, 160], [0, 200], [34, 160], [30, 214], [0, 330], [-30, 214]); x.fillStyle = '#7a7264'; x.fill(); for (let i = 0; i < 22; i++) mechon(-18 + r() * 36, 196 + r() * 40, -14 + r() * 28, 210 + r() * 40, -9 + r() * 18, 230 + r() * 30, 2 + r() * 3, r() < .5 ? '#8a806c66' : '#a89e8c55'); if (R.ropa !== 'capa') { via([-8, 196], [8, 196], [11, 290], [0, 312], [-11, 290]); x.fillStyle = '#1a0a0c'; x.fill() } else { mancha(...P(0, 214), 17 * s, '#a01010ff'); mancha(...P(-4, 209), 6 * s, '#ff9a80ff') } }
  if (R.ropa === 'vestido') { x.fillStyle = '#080506'; x.fillRect(...P(-42, 122), 84 * s, 15 * s); mancha(...P(0, 140), 13 * s, '#b01410ff'); mancha(...P(-3, 136), 4 * s, '#ffc0b0ff'); for (let i = 0; i < 60; i++) { const a = -1 + 2 * i / 59; mechon(a * 150, 232 - Math.abs(a) * 40, a * 150, 240, a * 156 + (r() - .5) * 12, 250 + r() * 14 - Math.abs(a) * 36, 2, '#8a3a3488') } }
  if (R.ropa === 'guardia') { for (const k of [-1, 1]) { via([k * 34, 158], [k * 92, 176], [k * 70, 250], [k * 6, 208]); x.fillStyle = k < 0 ? '#3c4e68' : '#1c2636'; x.fill() } x.fillStyle = '#a8904a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628 - 1.57, q = i % 2 ? 9 : 20; x.lineTo(...P(-118 + Math.cos(a) * q, 268 + Math.sin(a) * q)) } x.fill() }
  // orejas y cara
  for (const k of [-1, 1]) { via([k * 82, -26], [k * 112, R.viejo ? -110 : -44, k * 116, R.viejo ? -60 : 8, k * 80, 36]); x.fillStyle = k < 0 ? PIEL[1] : PIEL[2]; x.fill(); mancha(...P(k * 92, -8), 16 * s, '#5a201caa', .6) }
  const forma = () => via([0, -134], [58, -134, 90, -92, 86, -24], [84, 26, 74, 62, 44, 104], [28, 124, 14, 130, 0, 130], [-14, 130, -28, 124, -44, 104], [-74, 62, -84, 26, -86, -24], [-90, -92, -58, -134, 0, -134]); forma(); { const q = x.createRadialGradient(...P(-34, -34), 6, ...P(-6, 0), 150 * s); q.addColorStop(0, PIEL[0]); q.addColorStop(.52, PIEL[1]); q.addColorStop(1, PIEL[2]); x.fillStyle = q; x.fill() }
  x.save(); forma(); x.clip(); // los volúmenes: sienes hundidas, pómulos, cuencas moradas y venas
  mancha(...P(92, 0), 74 * s, '#0e0a0ce6', .8); mancha(...P(-96, -40), 40 * s, '#3a3030b0', .7); for (const k of [-1, 1]) { mancha(...P(k * 58, 52), 40 * s, k < 0 ? '#3a2c2cb8' : '#140e10e0', .62); mancha(...P(k * 50, 18), 24 * s, k < 0 ? '#d8ccb850' : '#a89c9020', 1.3); mancha(...P(k * OJO[0], -12), 36 * s, '#14060cf4', 1.12); mancha(...P(k * OJO[0], 8), 20 * s, '#3c0c14c8', 1.4) } mancha(...P(-16, -88), 42 * s, '#d8d0c040', 1.3); mancha(...P(0, 122), 34 * s, '#2a2020a0', 1.2); mancha(...P(-10, 96), 16 * s, '#c8bcaa40');
  via([-9, -28], [-10, 10, -16, 26, -19, 36], [-10, 48, 10, 48, 19, 36], [14, 24, 9, 10, 8, -28]); { const q = x.createLinearGradient(...P(-18, 0), ...P(18, 0)); q.addColorStop(0, PIEL[1]); q.addColorStop(.38, PIEL[0]); q.addColorStop(.62, PIEL[1]); q.addColorStop(1, '#2a2020'); x.globalAlpha = .85; x.fillStyle = q; x.fill(); x.globalAlpha = 1 } for (const k of [-1, 1]) mancha(...P(k * 9, 41), 7 * s, '#120608f0', 1.3); mancha(...P(-4, 30), 8 * s, '#e0d6c670', .7);
  for (let i = 0; i < 26; i++) { let a = (r() < .5 ? -1 : 1) * (28 + r() * 50), b = -110 + r() * 190, g = r() * 6.28; x.strokeStyle = r() < .6 ? '#5a4a7a30' : '#7a202a30'; x.lineWidth = .8 + r() * 1.2; x.beginPath(); x.moveTo(...P(a, b)); for (let k = 0; k < 9; k++) { a += Math.cos(g) * 6; b += Math.sin(g) * 6; g += (r() - .5) * 1.5; x.lineTo(...P(a, b)) } x.stroke() } if (R.viejo) for (let i = 0; i < 40; i++) { const b = -118 + (i % 8) * 8, l = i < 24 ? 0 : (i % 2 ? 1 : -1) * 60; mechon(l - 40 + r() * 10, b + (l ? 90 : 0), l, b - 6 + (l ? 104 : 0), l + 40 - r() * 10, b + (l ? 96 : 0), 1 + r(), '#3a342c55') } x.restore();
  // cejas y ojos: el blanco, que es rosado, con sus venas
  for (const k of [-1, 1]) { const o = k * OJO[0]; for (let i = 0; i < 22; i++) { const u = i / 21; mechon(o - k * 24 + k * 50 * u, -26 - 15 * Math.sin(u * 2.2) + (1 - u) * 5, o - k * 20 + k * 50 * u, -34 - 13 * u, o - k * 12 + k * 52 * u, -32 - 15 * Math.sin(u * 2.4), 1.6 + r() * 1.6, R.viejo ? '#6a645844' : R.cana ? tinte(.2 + r() * .6) : '#0c0808') } }
  const almendra = (k, m = 1) => { const o = k * OJO[0], w = OJO[1] * m, h = OJO[2] * m; via([o - w, 2], [o - w * .5, -h * 1.5, o + w * .4, -h * 1.5, o + w, -k * 1.5 - 1], [o + w * .5, h * 1.15, o - w * .4, h * 1.25, o - w, 2]) };
  for (const k of [-1, 1]) { x.save(); almendra(k, 1.12); x.fillStyle = '#4a0c10'; x.fill(); almendra(k); x.clip(); const q = x.createRadialGradient(...P(k * OJO[0], -1), 2, ...P(k * OJO[0], 0), 22 * s); q.addColorStop(0, '#c4b0a0'); q.addColorStop(.55, '#a86a5c'); q.addColorStop(1, '#4a0e0e'); x.fillStyle = q; x.fillRect(...P(k * OJO[0] - 30, -20), 60 * s, 40 * s); for (let i = 0; i < 26; i++) { const l = r() < .5 ? -1 : 1; let a = k * OJO[0] + l * 21, b = (r() - .5) * 16, g = l > 0 ? 3.14 : 0; x.strokeStyle = '#b00c0c' + (r() < .5 ? 'cc' : '88'); x.lineWidth = .5 + r() * .9; x.beginPath(); x.moveTo(...P(a, b)); for (let j = 0; j < 6; j++) { a += Math.cos(g) * 2.6; b += Math.sin(g) * 2.6; g += (r() - .5) * 1.1; x.lineTo(...P(a, b)) } x.stroke() } x.restore() }
  // la boca
  if (R.boca === 'risa') { via([-46, 62], [-20, 84, 20, 84, 46, 62], [28, 104, -28, 104, -46, 62]); x.fillStyle = '#16040a'; x.fill(); x.fillStyle = '#a89e80'; for (let i = 0; i < 11; i++) { const a = -35 + i * 7, y = 64 + 13 * (1 - (a / 42) ** 2), l = i === 2 || i === 8 ? 17 : 8; via([a - 3.3, y], [a + 3.3, y], [a + (l > 9 ? .3 : 2.6), y + l], [a - (l > 9 ? .3 : 2.6), y + l]); x.fill() } x.strokeStyle = '#5a1418'; x.lineWidth = 3 * s; via([-49, 60], [-20, 85, 20, 85, 49, 60]); x.stroke() }
  else { via([-29, 74], [-14, 66, -6, 65, 0, 69], [6, 65, 14, 66, 29, 74], [12, 78, -12, 78, -29, 74]); x.fillStyle = R.ropa === 'vestido' ? '#3c0a10' : '#33181a'; x.fill(); via([-29, 74], [-12, 78, 12, 78, 29, 74], [14, 93, -14, 93, -29, 74]); x.fillStyle = R.ropa === 'vestido' ? '#560f15' : '#45201f'; x.fill(); mancha(...P(-6, 84), 9 * s, '#a0605a50', 1.7); mechon(-30, 74, 0, 80, 30, 73, 1.8, '#120204'); x.fillStyle = '#c8bea0'; for (const k of [-1, 1]) { via([k * 12 - 3, 74.5], [k * 12 + 3, 74.5], [k * 12 + .5, 95], [k * 12 - .5, 95]); x.fill() }
   if (R.boca === 'sangre') for (const [a, l] of [[-12, 60], [10, 104], [16, 42], [-22, 26]]) { mechon(a, 86, a + 2, 86 + l * .5, a - 1, 86 + l, 3.2, '#5a0608'); mancha(...P(a - 1, 86 + l), 4.5 * s, '#7a0a0cff', .8) } }
  if (R.cuello) for (const a of [-24, -10]) { mancha(...P(a, 150), 7 * s, '#2a0204ff'); mechon(a, 152, a - 2, 176, a + 3, 200 + r() * 20, 2.4, '#5a0608') }
  // el pelo de delante, la gorra, el velo
  if (R.pelo === 'largo') { for (const l of [-1, 1]) for (let i = 0; i < 120; i++) { const k = r(); mechon(l * (2 + 10 * k), -140 - 8 * k, l * (70 + 26 * k), -128 + 30 * r(), l * (80 + 22 * r()), -30 + r() * 210, .9 + r() * 2.6, tinte(l < 0 ? .4 + r() * .6 : r() * .6)) } }
  if (R.pelo === 'corto') for (let i = 0; i < 260; i++) { const a = -1 + 2 * r(); mechon(a * 74, -112 + 30 * a * a, a * 84, -152 - r() * 14, a * 58 + 40 * r() - 6, -84 + 52 * Math.abs(a) - r() * 26, 1 + r() * 2.6, tinte(.15 + r() * .85 * (a < .2 ? 1 : .5))) }
  if (R.pelo === 'mono') for (let i = 0; i < 160; i++) { const l = r() < .5 ? -1 : 1, k = r(); mechon(l * 3, -138, l * (70 + 20 * k), -140 + 30 * k, l * (88 + 8 * k), -40 + 30 * r(), 1 + r() * 2.4, tinte(r() * .9)) }
  if (R.pelo === 'gorra') { via([-104, -84], [-120, -190, 120, -190, 104, -84]); x.fillStyle = '#1e2a3c'; x.fill(); mancha(...P(-40, -140), 50 * s, '#5a7090aa', 1.4); via([-98, -96], [-60, -116, 60, -116, 98, -96], [94, -74], [40, -92, -40, -92, -94, -74]); x.fillStyle = '#0a0c10'; x.fill(); via([-94, -80], [-50, -98, 50, -98, 94, -80], [70, -48, -70, -48, -94, -80]); x.fillStyle = '#12161e'; x.fill(); mancha(...P(-30, -76), 26 * s, '#6a7a9066', 2.2); mancha(...P(0, -128), 14 * s, '#c8a850ff') }
  if (R.velo) { x.save(); x.globalAlpha = .3; x.strokeStyle = '#060405'; x.lineWidth = 1; for (let i = -24; i < 26; i++) { mechon(i * 9 - 60, -190, i * 9, -60, i * 9 + 60, 40, .9, '#060405'); mechon(i * 9 + 60, -190, i * 9, -60, i * 9 - 60, 40, .9, '#060405') } x.restore() }
 }, true);
 const D = lienzo_.getContext('2d').getImageData(0, 0, LW, LH).data, repinta = trazos => K.lz(LW, LH, x => { // repintado a pinceladas cortas con sus propios colores, y luego el barniz cuarteado y la mugre
  x.drawImage(lienzo_, 0, 0); x.drawImage(trazos, 0, 0); x.lineCap = 'round';
  for (let i = 0; i < 150; i++) { let px = r() * LW, py = r() * LH, a = r() * 6.28; x.strokeStyle = i % 3 ? '#0a060444' : '#e8dcb014'; x.lineWidth = .7; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 7; k++) { a += (r() - .5) * 2; px += Math.cos(a) * 11; py += Math.sin(a) * 11; x.lineTo(px, py) } x.stroke() }
  for (let i = 0; i < 26; i++) K.taller.mancha(x, r() < .5 ? r() * 70 : LW - r() * 70, r() * LH, 30 + r() * 90, '#0a060499'); const v = x.createRadialGradient(LW / 2, LH * .44, LH * .26, LW / 2, LH / 2, LH * .66); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000000d8'); x.fillStyle = v; x.fillRect(0, 0, LW, LH) });
 const ojal = (x, m = 1) => { for (const k of [-1, 1]) { const o = k * OJO[0], w = OJO[1] * m, h = OJO[2] * m, P = (a, b) => [cx + a * s, cy + b * s]; x.beginPath(); x.moveTo(...P(o - w, 2)); x.bezierCurveTo(...P(o - w * .5, -h * 1.5), ...P(o + w * .4, -h * 1.5), ...P(o + w, -k * 1.5 - 1)); x.bezierCurveTo(...P(o + w * .5, h * 1.15), ...P(o - w * .4, h * 1.25), ...P(o - w, 2)); x.fill() } };
 const capas = oleo => [oleo, K.lz(LW, LH, x => { x.drawImage(oleo, 0, 0); x.globalCompositeOperation = 'destination-out'; ojal(x, .97) }), R.duerme && K.lz(LW, LH, x => { x.drawImage(oleo, 0, 0); for (const k of [-1, 1]) { const q = x.createLinearGradient(0, cy - 14 * s, 0, cy + 10 * s); q.addColorStop(0, '#6a5a5c'); q.addColorStop(.7, '#a89c92'); q.addColorStop(1, '#4a2a2e'); x.fillStyle = q } ojal(x, 1.08); x.strokeStyle = '#1a0a0c'; x.lineWidth = 2.4; for (const k of [-1, 1]) { x.beginPath(); x.moveTo(cx + (k * OJO[0] - 21) * s, cy + 2); x.quadraticCurveTo(cx + k * OJO[0] * s, cy + 14 * s, cx + (k * OJO[0] + 21) * s, cy + 1); x.stroke() } })], [fondo, tapa, cerrado] = capas(lienzo_).map(c => c && K.textura(c));
 PINCEL.da({ D, W: LW, H: LH, n, N: baja ? 6000 : 22000, modo: 'cara', cx, cy, s, ojo: OJO[0], escala: 1, semilla: 104729 * (n + 1) }, trazos => capas(repinta(trazos)).forEach((c, i) => c && K.sube([fondo, tapa, cerrado][i], c)));
 return { fondo, tapa, cerrado, s, ojos: [-1, 1].map(k => [(cx + k * OJO[0] * s - LW / 2) * MPX, (LH / 2 - cy + 1 * s) * MPX]) };
}) }
const iris = K => SALAS3D.comunes.una('iris', () => K.textura(K.lz(128, 128, x => { const d = x.createRadialGradient(64, 64, 8, 64, 64, 60); d.addColorStop(0, '#e0220e'); d.addColorStop(.5, '#a80a06'); d.addColorStop(.85, '#4a0202'); d.addColorStop(1, '#200000'); x.fillStyle = d; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283; x.strokeStyle = i % 3 ? '#4a000066' : '#ffb08055'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22); x.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); x.stroke() } x.fillStyle = '#050000'; x.beginPath(); x.arc(64, 64, 21, 0, 7); x.fill(); x.fillStyle = '#ffeee0'; x.beginPath(); x.arc(46, 44, 9, 0, 7); x.fill() })));
function cuelga(K, n, m, t) { // el cuadro en la pared, mirándote
 const L = retrato(K, n), { M, T, caja, pinta } = K, o = K.ojo; let u = 0, v = 0, dentro = true;
 if (o) { const dx = o.x - m[12], dy = o.y - m[13] - .03, dz = o.z - m[14], a = dx * m[0] + dz * m[2], w = Math.max(.15, dx * m[8] + dz * m[10]), q = (x, k) => Math.max(-1, Math.min(1, x / w * k)); u = q(a, .75); v = q(dy, 1.1); const l = Math.hypot(dx, dz) || 1; if (L.cerrado) dentro = (Math.sin(o.yaw) * dx + Math.cos(o.yaw) * dz) / l < .93 } // hacia ti, sin salirse del ojo
 if (L.cerrado && !dentro) return pinta(caja(.47, .63, .004, 0), L.cerrado, M(m, T(0, 0, .018))); pinta(caja(.47, .63, .004, 0), L.fondo, M(m, T(0, 0, .018))); const R = 19.5 * L.s * MPX, tic = calma ? 0 : Math.sin(t * 7 + n) * Math.sin(t * 2.3) > .9 ? .0012 : 0;
 for (const [a, b] of L.ojos) pinta(caja(R, R, .0006, 0), iris(K), M(m, T(a + u * 10.5 * L.s * MPX + tic, b + v * 3.6 * L.s * MPX, .0212)), { corte: .5, emite: .3 });
 pinta(caja(.47, .63, .0006, 0), L.tapa, M(m, T(0, 0, .0225)), { corte: .5 });
}

/* lo que se abre: la taquilla y el armario donde se esconde uno, la tapa de la caja y la puerta del armarito. q.ang: cuánto */
const REPOSO = { taquillas: .42, armario: .4 };
const sale = q => { const k = Math.min(1, (q?.ang || 0) / 1.8); return k * k * (3 - 2 * k) }; // un cajón: cuánto ha salido, de 0 a 1
function hojasDe(K, que, m, q, tono) {
 const { M, T, RX, RY, S3, prop } = K;
 if (que === 'taquillas') for (let i = 0; i < 4; i++) prop('sa_taquilla_hoja', M(m, T(-.6 + i * .305, 0, .2), RY(-(i === 2 ? q?.ang ?? REPOSO.taquillas : i ? 0 : .06))), tono);
 else if (que === 'armario') { prop('sa_armario_hoja', M(m, T(-.585, 0, .29)), tono); prop('sa_armario_hoja', M(m, T(.585, 0, .29), S3(-1, 1, 1), RY(-(q?.ang ?? REPOSO.armario))), tono) }
 else if (que === 'herramientas') prop('sa_herramientas_tapa', M(m, T(0, .2, -.125), RX(-(q?.ang || 0))), tono);
 else if (CAJON[que]) { const [u, y, w, l] = CAJON[que]; prop(que === 'mesilla' ? 'sa_cajon_mesilla' : 'sa_cajon_taller', M(m, T(u, y, w + l * sale(q))), tono) }
 else if (que === 'armarito') prop('sa_armarito_puerta', M(m, T(-.225, 0, .195), RY(-(q?.ang || 0))), tono);
}
function hacer(P) { return K => {
 const A = P.A, ALTO = P.alto; // cada sitio, los suyos
 const { M, T, RX, RY, RZ, S3, caja, pinta, prop, TX, textura, lz } = K, Q = TEMAS[P.tema], C = SALAS3D.comunes, { yeso, hojas: papeles, sangre } = K.taller;
 const humedad = n => C.una('humedad' + n, () => textura(lz(K.baja ? 160 : 320, K.baja ? 300 : 600, x => { const r = dado('humedad' + n); x.scale(x.canvas.width / 320, x.canvas.height / 600); for (let i = 0; i < 26; i++) { let px = 160 + (r() - .5) * 190, py = r() * 50, w = 8 + r() * 34, l = 90 + r() * r() * 470, dx = 0; const a = .05 + r() * .13; while (l > 0) { dx = dx * .85 + (r() - .5) * .8; const q = 7; x.fillStyle = `rgba(0,0,0,${a})`; x.beginPath(); x.ellipse(px, py, w, q * 1.3, 0, 0, 7); x.fill(); px += dx; py += q; l -= q; w = Math.max(1.4, w * .972) } x.fillStyle = `rgba(0,0,0,${a * 2.4})`; x.beginPath(); x.ellipse(px, py, w + 1, w * 1.6 + 2, 0, 0, 7); x.fill() } for (let k = 0; k < 5; k++) { x.strokeStyle = `rgba(0,0,0,${.09 - k * .015})`; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 30; i++) x.lineTo(20 + i * 9.3, 70 + k * 16 + 26 * Math.sin(i * .5 + n) + 12 * Math.sin(i * 1.3 + k)); x.stroke() } })));
 const SUELO = suelo(K, P, Q.suelo), TUNEL = P.tema === 'tunel', PARED = C.una('pasillo' + P.tema, () => TUNEL ? barro(K) : P.ducto ? textura(lz(512, 512, x => { x.drawImage(MATERIALES.acero('#5c6468', .9, 91), 0, 0, 512, 512); const r = K.dado('ducto'); for (let i = 0; i < 40; i++) K.taller.mancha(x, r() * 512, r() * 512, 20 + r() * 90, i % 2 ? '#2a140888' : '#0a0a0c88') })) : yeso(Q.pared[0], 1024, 512, null, { ...Q.pared[1], bordes: false, medidas: K.baja ? [512, 256] : [1024, 512] }));
 const [x0, x1, z0, z1] = P.caja, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, colores = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255);
 const HOJAS = P.papeles ? P.ejes.map((e, i) => [papeles(P.id + i, P.zona ? P.papeles : Math.round(P.papeles * e.L / 11), P.A * 1.6, .3, e.L - .6), M(T(e.x, 0, e.z), RY(e.h))]) : [];
 const BANDAS = P.paredes.map(({ eje, s, a, b }) => { const an = Math.atan2(-s * eje.q[0], -s * eje.q[1]), sg = Math.round(eje.f[0] * Math.cos(an) - eje.f[1] * Math.sin(an)); return { eje, s, an, x: eje.x + eje.q[0] * s * A, z: eje.z + eje.q[1] * s * A, m: M(T(eje.x + eje.q[0] * s * A, 0, eje.z + eje.q[1] * s * A), RY(an)), a: sg > 0 ? a : -b, b: sg > 0 ? b : -a } });
 for (const B of BANDAS) { B.huecos = huecosEn(P.id, { x: B.x, z: B.z, a: B.an }, B.a, B.b); B.trozos = []; let x = B.a; for (const [u, hm] of [...B.huecos].sort((a, b) => a[0] - b[0])) { B.trozos.push([x, u - hm - .1]); x = u + hm + .1 } B.trozos.push([x, B.b]); B.trozos = B.trozos.filter(([a, b]) => b - a > .05) }
 const PUNTAS = [{ x: 0, z: 0, a: 0 }, P.fin].map(m => ({ m, huecos: huecosEn(P.id, m, -A, A) }));
 if (TUNEL) for (const B of BANDAS) { const e = B.eje; B.malla = tierra(K, B.a, B.b, ALTO, P.cosas.filter(v => v[3] === B.s && P.ejes[v[1]] === e && (v[0] === 'puerta' || v[0] in COLGADO)).map(v => { const [x, z] = P.en(v[1], v[2], B.s * A); return relativo({ x: B.x, z: B.z, a: B.an }, x, z)[0] }), B.huecos) }
 const NEGRO = C.una('negro', () => textura(lz(4, 4, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 4, 4) })));
 const BEBIDAS = C.una('bebidas', () => textura(lz(256, 420, (x, W, H) => { const d = x.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#cfe6e0'); d.addColorStop(1, '#6a8c88'); x.fillStyle = d; x.fillRect(0, 0, W, H); const r = dado('bebidas'); for (let i = 0; i < 40; i++) K.taller.mancha(x, r() * W, r() * H, 10 + r() * 60, i % 2 ? '#2a1c0c66' : '#0a141455') })));
 const MARCA = C.una('marca', () => textura(lz(860, 108, (x, W, H) => { x.fillStyle = '#5a0c08'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8d8b8'; x.beginPath(); x.moveTo(0, 86); x.bezierCurveTo(240, 40, 520, 130, 860, 66); x.lineTo(860, 82); x.bezierCurveTo(520, 142, 240, 56, 0, 100); x.fill(); x.font = "italic 700 84px 'Caveat',cursive"; x.textAlign = 'center'; x.strokeStyle = '#2a0403'; x.lineWidth = 10; x.strokeText('Pana-Cola', W / 2, 74); x.fillText('Pana-Cola', W / 2, 74); const r = dado('marca'); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60; i++) K.taller.mancha(x, r() * W, r() * H, 6 + r() * 40, i % 3 ? '#1a0c0688' : '#00000099') })));
 const PRECIO = C.una('precio', () => textura(lz(290, 132, (x, W, H) => { x.fillStyle = '#020a05'; x.fillRect(0, 0, W, H); x.fillStyle = '#6dffa0'; x.font = "64px 'VT323',monospace"; x.textAlign = 'center'; x.fillText('1 MONEDA', W / 2, 86); x.fillStyle = '#0006'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 2) })));
 const AZOGUE = C.una('azogue', () => textura(lz(256, 340, (x, W, H) => { const d = x.createLinearGradient(0, 0, W, H); d.addColorStop(0, '#3a4244'); d.addColorStop(.5, '#6a7678'); d.addColorStop(1, '#23292b'); x.fillStyle = d; x.fillRect(0, 0, W, H); const r = dado('azogue'); for (let i = 0; i < 80; i++) { const a = r() < .5; K.taller.mancha(x, a ? r() * W : (r() < .5 ? 0 : W), a ? (r() < .5 ? 0 : H) : r() * H, 8 + r() * 46, '#0c0a08cc') } x.strokeStyle = '#0a0c0ccc'; for (let i = 0; i < 11; i++) { let a = i * .57, px = 150, py = 130; x.lineWidth = 1.6; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { px += Math.cos(a) * 18; py += Math.sin(a) * 18; a += (r() - .5) * .4; x.lineTo(px, py) } x.stroke() } })));
 /* cada cosa, ya en su sitio */
 const ORDEN = {}, COSAS = P.cosas.map(([que, i, d, s, o = {}]) => {
  const e = P.ejes[i], k = o.esc || 1, t = TAM[que], sep = o.sep ?? (que in COLGADO ? COLGADO[que] : t ? (t[2] || t[1] + .02) * k : .02), v = retoca(P.id, que, ORDEN[que] = (ORDEN[que] ?? -1) + 1, o) || {}, [x, z] = P.en(i, d + (v.d || 0), (o.lat ?? s * (A - sep)) + (v.l || 0));
  return { que, o, s, k, m: M(T(x, o.y || 0, z), RY((s ? Math.atan2(-s * e.q[0], -s * e.q[1]) : e.h) + (o.giro || 0) + (v.giro || 0)), S3(k * (v.x || 1), k, k)) };
 });
 const HUECO = C.una('boquete', () => textura(lz(K.baja ? 256 : 640, K.baja ? 224 : 560, (x, w0, h0) => { // la pared reventada, con los ladrillos al aire y negro detrás
  const W = 640, H = 560, r = dado('boquete'), forma = (k, s) => { x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, q = k * (1 + .13 * Math.sin(a * 3 + s) + .09 * Math.sin(a * 7 + 2) + .06 * Math.sin(a * 13 + s)); x.lineTo(W / 2 + Math.cos(a) * 270 * q, H / 2 + Math.sin(a) * 228 * q) } x.closePath() }; x.scale(w0 / W, h0 / H);
  forma(1, 0); x.fillStyle = '#2e2920'; x.fill(); x.save(); forma(.985, 0); x.clip(); x.fillStyle = '#2b241d'; x.fillRect(0, 0, W, H);
  for (let f = 0; f < 14; f++) for (let k = -1; k < 8; k++) { const px = k * 96 + (f % 2) * 48, py = f * 42, d = Math.hypot((px + 46 - W / 2) / 270, (py + 19 - H / 2) / 228); if (d < .42 + r() * .25 && r() < .82) continue; const v = r() * 34; x.fillStyle = '#0a0705'; x.fillRect(px + 3, py + 4, 92, 38); x.fillStyle = `rgb(${88 + v},${42 + v * .5},${30 + v * .3})`; x.fillRect(px + 2, py + 2, 88 - r() * 5, 34 - r() * 3); for (let q = 0; q < 26; q++) { x.fillStyle = r() < .6 ? '#0006' : '#d8a88a22'; x.fillRect(px + r() * 86, py + r() * 32, 2 + r() * 9, 1 + r() * 4) } x.fillStyle = '#ffd0b01c'; x.fillRect(px + 2, py + 2, 86, 3) }
  const n = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 190); n.addColorStop(0, '#000'); n.addColorStop(.62, '#000e'); n.addColorStop(1, '#0000'); x.fillStyle = n; x.fillRect(0, 0, W, H); x.lineWidth = 34; x.strokeStyle = '#000a'; x.filter = 'blur(9px)'; forma(.95, 0); x.stroke(); x.filter = 'none'; x.restore();
  for (let i = 0; i < 700; i++) { const a = r() * 6.283, q = .95 + r() * .06; x.fillStyle = r() < .7 ? '#0008' : '#a89f8a55'; x.fillRect(W / 2 + Math.cos(a) * 270 * q, H / 2 + Math.sin(a) * 228 * q, 2 + r() * 6, 2 + r() * 5) }
 })));
 const nombre = que => que.startsWith('of_') ? que : 'sa_' + que;
 const VAPORES = []; for (const { que, o, m } of COSAS) { const en = (x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]], a = en(0, 0, 0), b = en(0, .05, 1), d = b.map((v, i) => v - a[i]); // por dónde sale humo y vapor
  if (que === 'tubo_roto') VAPORES.push({ p: en(0, 0, .18), d, r: .3, f: .1, c: [.34, .35, .36], n: VAPORES.length }, { p: en(.03, -.075, .19), gotas: 1, n: VAPORES.length + 1 }, { p: en(-.06, -.07, .175), gotas: 1, n: VAPORES.length + 2.4 });
  if (que === 'tubos_pared') VAPORES.push({ p: en(-.56, -.33, .12), gotas: 1, n: VAPORES.length + 3.1 });
  if (que === 'rejilla') VAPORES.push({ p: en(0, 0, .04), d: [d[0] * .4, -.5, d[2] * .4], r: .34, f: .11, c: [.2, .2, .22], n: VAPORES.length });
  if (que === 'tele_rota') VAPORES.push({ p: en(0, .3, .2), d: [0, .5, 0], r: .2, f: .1, c: [.13, .13, .14], n: VAPORES.length }, { p: en(0, .2, .26), chispas: 1, n: VAPORES.length + 1.6 });
  if (que === 'cuadro_luz') VAPORES.push({ p: en(0, -.3, .15), chispas: 1, n: VAPORES.length + (P.de || 3) });
 }
 /* la sangre y la humedad de las paredes, con su charco debajo: siempre las mismas en cada sitio, y nunca sobre una puerta */
 const CALCAS = []; if (!TUNEL && !P.ducto) { const r = K.dado('manchas' + P.id), cuanta = { hotel: .26, escuela: .3, lavanderia: .36, ruina: .26, servicio: .3, tecnico: .24, comedor: .3, almacen: .24, generador: .2 }[P.tema] || .25;
  for (const B of BANDAS) for (let u = B.a + .7; u < B.b - .7; u += 1.1 + r() * .9) { if (B.huecos.some(([q, w]) => Math.abs(q - u) < w + .75)) continue; const q = r(), agua = q > .62, lado = r() < .5 ? -1 : 1;
   if (q < cuanta) { const tipo = [0, 0, 1, 2][r() * 4 | 0], w = [1.5, .95, 1.6][tipo] * (.85 + r() * .4), y = [1.25, 1.15, 1.5][tipo] + (r() - .5) * .3; CALCAS.push([sangre(tipo, r() * 3 | 0), w, w * 1.25, M(B.m, T(u, y - w * .1, .006), S3(lado, 1, 1))]); if (tipo !== 1 && r() < .75) CALCAS.push([sangre(3, r() * 2 | 0), w * .75, w * .9, M(B.m, T(u, .007, .22 + w * .14), RX(-PI / 2), RZ(r() * 6))]); u += w * .7 }
   else if (agua && q < .9) { const w = .7 + r() * .9; CALCAS.push([humedad(r() * 3 | 0), w, w * 1.9, M(B.m, T(u, ALTO - w * .95, .004), S3(lado, 1, 1)), { tono: [.62, .5, .36], fuerza: .8, veces: 2 }]) } }
  P.ejes.forEach((e, i) => { for (let d = 1.2; d < e.L - 1; d += 2.6 + r() * 3) { if (r() < .55) continue; const [x, z] = P.en(i, d, (r() - .5) * (P.A * 1.1)), t4 = r() < .5; CALCAS.push([sangre(t4 ? 4 : 3, r() * 2 | 0), t4 ? .9 : .55 + r() * .5, t4 ? 1.7 : .7 + r() * .4, M(T(x, .0075 + CALCAS.length * .0002, z), RY(r() * 6.28), RX(-PI / 2))]) } }) }
 for (const { que, o, m, k } of COSAS) if (!o.y && (que === 'bidon' || que === 'generador')) { const g = que === 'bidon'; CALCAS.push([DETALLES.cerco(que), g ? .62 : 2.5, g ? .62 : 1.7, M(m, T(0, .0062 + CALCAS.length * .0002, g ? .03 : .16), RX(-PI / 2)), { tono: g ? [.42, .3, .2] : [.3, .26, .22], fuerza: .75, veces: 2 }]) } // el cerco de lo que gotea
 if (!TUNEL && !P.ducto && !P.escalera && Q.suelo !== 'tablas') { const r = K.dado('botas' + P.id); P.ejes.forEach((e, i) => { for (let d = 1 + r(); d < e.L - .8; d += 1.6 + r() * 2.4) { const [x, z] = P.en(i, d, (r() - .5) * P.A * .9); CALCAS.push([DETALLES.cerco('botas'), .95, .95, M(T(x, .0066 + CALCAS.length * .0002, z), RY(e.h + (r() < .5 ? 0 : PI) + (r() - .5) * .4), RX(-PI / 2)), { tono: [.55, .5, .44], fuerza: .55, veces: 1, cerca: 1 }]) } }) }
 const ROCES = P.ducto ? null : DETALLES.superficie(P, K, BANDAS), SUYO = DETALLES.sala(P, K, () => DETALLES.cuelgaEn(K, P, BANDAS, PUNTAS, COSAS, ALTO)); // carteles, baldas y cables propios de esta sala
 const [lx, lz2] = P.en(P.lampara[0], P.lampara[1]);
 const falla = (t, i) => { const w = Math.sin(t * (1.3 + i * .4) + i * 9) * Math.sin(t * .57 + i); return w > .55 ? (Math.sin(t * 61) > 0 ? .25 : .9) : 1 };
 const chispa = (t, i) => { const u = (t + i * 1.7) % 5.3; return u < .5 && Math.sin(t * 83) > .2 ? 1.4 : 0 }; // el roto solo da luz cuando chisporrotea
 const FOCOS = P.focos.map(([i, d, f, malo], n) => { const [x, z] = P.en(i, d), e = P.ejes[i]; return { x, z, f, malo: malo === 1, roto: malo === 2, n, m: M(T(x, ALTO - .17, z), RY(e.h)) } });
 for (const f of FOCOS) if (f.roto) VAPORES.push({ p: [f.x, ALTO - .9, f.z], chispas: 1, n: f.n });
 return {
  color: Q.color, colgada: [lx, P.ducto ? 30 : ALTO - .08, lz2], cable: .73, niebla: [...Q.niebla.slice(0, 3).map(v => v * .5), Q.niebla[3] * .5], tierra: Q.suelo === 'tierra',
  corriente: () => P.luz === 'rota' ? 0 : 1, // hay bombillas fundidas; las demás solo dan chispazos (destello)
  moja: { tecnico: 1, ruina: .8, escuela: .6, hotel: 0, tunel: .7, servicio: .75, comedor: .7, lavanderia: 1, almacen: .6, generador: .9, ducto: 0 }[P.tema], relleno: .55, alto: ALTO, aire: [{ tecnico: .018, ruina: .019, tunel: .02, hotel: .014, escuela: .015, servicio: .013, comedor: .013, lavanderia: .02, almacen: .015, generador: .022, ducto: .009 }[P.tema], 2.2, 1], vapores: VAPORES,
  cine: { escuela: { sombras: [.78, 1, .98], luces: [1.05, 1, .84] }, hotel: { sombras: [.95, .86, .95], luces: [1.14, .96, .82], sat: .88 }, tunel: { sombras: [.95, .92, .82], luces: [1.1, .98, .8] }, tecnico: { sombras: [.76, .98, 1.02], luces: [1.1, 1, .8] }, ruina: { sombras: [.76, .94, 1.16], luces: [.98, 1, 1.05], sat: .6 }, servicio: { sombras: [.74, 1.02, 1.08], luces: [.98, 1.03, .95], sat: .72 }, comedor: { sombras: [.78, 1, .98], luces: [1.05, 1, .86] }, lavanderia: { sombras: [.72, .98, 1.12], luces: [.96, 1.02, 1.02], sat: .7 }, almacen: { sombras: [.86, .95, 1], luces: [1.08, 1, .84] }, generador: { sombras: [.95, .92, .82], luces: [1.15, 1, .76] }, ducto: { sombras: [.78, .95, 1.1], luces: [1, 1, .98], sat: .65 } }[P.tema],
  materiales: [[SUELO, [Q.suelo === 'baldosas' ? [.42, 36, 0, 0] : Q.suelo === 'tablas' ? [.16, 18, 0, 0] : [.05, 7, 0, 0], .008]], [PARED, [[.05, 8, 0, 0], TUNEL ? .012 : .014]]], nitidas: [SUELO, PARED],
  luces: (b, c, k, dentro, t) => {
   const L = [[[...b, k], c.map(v => v * 11)]]; for (const f of FOCOS) { const w = f.roto ? chispa(t, f.n) : f.malo ? falla(t, f.n) : 1; L.push([[f.x, ALTO - .35, f.z, w], P.tema === 'tunel' ? [f.f * 1.5, f.f * .8, f.f * .35] : [f.f * .82, f.f, f.f * .95]]) }
   const [ax, az] = P.en(0, 1), u = P.ejes.length - 1, [bx, bz] = P.en(u, P.ejes[u].L - 1); L.push([[ax, 1.9, az, 1], c.map(v => v * .45)], [[bx, 1.9, bz, 1], c.map(v => v * .45)]); while (L.length < 5) L.push([[0, -9, 0, 0], [0, 0, 0]]); return L.slice(0, 5);
  },
  paseo: { dentro: P.dentro, cajas: P.cajas },
  ve(o) { for (let i = 1; i < 24; i++) { const k = i / 24, x = o.x + (lx - o.x) * k, z = o.z + (lz2 - o.z) * k; if (!P.dentro(x, z, .29)) return false } return true }, // ¿se ve la lámpara desde aquí, o la tapa una esquina?
  muebles(sombra, baja, t) {
   for (const { que, o, m } of COSAS) {
    if (que === 'cuadro_luz' && MUNDO.vivos?.some(q => q.id === P.id && Math.hypot(q.x - m[12], q.z - m[14]) < .2)) continue; // este lo pinta assets/averias.js
    if (que === 'caida') prop('sa_taquillas', M(m, T(0, .21, .55), RX(-1.5708), RZ(.03)), TONO.taquillas);
    else if (que === 'brazos') [-.8, -.27, .27, .8].forEach((x, i) => prop('sa_brazo_colgado', M(m, T(x, 2.9, .22), RZ(Math.sin(t * (.7 + i * .2) + i) * .04), RY(i)), i === 2 ? { tono: [1, .4, .3] } : CHAPA));
    else if (que === 'espumas') { if (!sombra) for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) if (!((a + b) % 2) || !baja) prop('of_espuma', M(m, T(a * .5 - .25, 1 + b * .5, .05), S3(.575, .575, .8)), TONO.of_espuma) }
    else if (que === 'boquete') prop('sa_escombros', M(m, T(0, -(o.y || 0) / (o.esc || 1), .2), S3(.5, .5, .55)), PIEDRA);
    else if (que !== 'cartel' && que !== 'rotulo' && que !== 'espejo') { prop(nombre(que), m, TONO[que]); hojasDe(K, que, m, CAJON[que] ? o.cofre : o.q || o.cofre, TONO[que]) }
   }
   SUYO?.muebles(); if (sombra) return;
   for (const f of FOCOS) if (P.tema !== 'tunel') f.roto ? prop('sa_fluor_roto', M(f.m, T(0, .17, 0)), TONO.fluor_roto) : prop('of_fluorescente', f.m);
   if (!baja) for (const { m, a, b } of BANDAS) if (!P.ducto) prop('sa_telaranas', M(m, T(a + .02, ALTO - .25, .02)));
  },
  cuarto(dentro, t) {
   pinta(caja(x1 - x0, .02, z1 - z0, 0), SUELO, T(cx, -.01, cz));
   pinta(caja(x1 - x0, .02, z1 - z0, TUNEL ? 3.3 : 2.6), TUNEL || P.ducto ? PARED : TX.techo, T(cx, ALTO + .01, cz), TUNEL ? { tono: [.55, .5, .46] } : undefined);
   if (P.escalera) { const e = P.ejes[0]; for (let i = 0; i < 12; i++) { const h = (i + 1) * .17, l = i < 11 ? .28 : e.L - .5 - 11 * .28, d = .5 + i * .28 + l / 2, m = M(T(e.x + e.f[0] * d, 0, e.z + e.f[1] * d), RY(e.h)); pinta(caja(2 * A, h, l, 1.2), TX.pared, M(m, T(0, h / 2, 0)), { tono: [.52, .5, .46] }); pinta(caja(2 * A, .03, .04, 0), TX.metal, M(m, T(0, h - .012, -l / 2)), { tono: [.55, .5, .4] }) } }
   const des = destello(P.id, t), REP = TUNEL ? 3.3 : P.ducto ? 1.2 : 6.6;
   for (const { m, a, b, malla, huecos, trozos } of BANDAS) {
    pinta(malla || muro(K, a, b, ALTO, huecos, a, REP), PARED, m); if (P.ducto) { for (let u = a + .6; u < b; u += 1.2) pinta(caja(.035, ALTO, .02, 0), TX.metal, M(m, T(u, ALTO / 2, .01)), { tono: [.5, .5, .5] }); continue }
    for (const [a, b] of trozos) { const l = b - a, c = (a + b) / 2;
    if (Q.rodapie) pinta(caja(l, .15, .03, 1.2), TX.madera, M(m, T(c, .075, .015)), { tono: [.4, .32, .27] });
    if (Q.moldura) { pinta(caja(l, .06, .04, 1.2), TX.madera, M(m, T(c, 1.0, .02)), { tono: [.45, .3, .24] }); pinta(caja(l, .1, .07, 1.2), TX.madera, M(m, T(c, ALTO - .05, .035)), { tono: [.36, .25, .2] }) }
    else if (P.tema !== 'tunel') pinta(caja(l, .12, .1, 1.2), TX.pared, M(m, T(c, ALTO - .06, .05)), { tono: [.5, .5, .48] }) }
    const l = b - a; if (l > 6.6 && !TUNEL && !huecos.length) pinta(caja(.24, ALTO, .09, 1.6), TX.pared, M(m, T(a + 6.6, ALTO / 2, .045)), { tono: [.55, .54, .5] });
   }
   for (const { m, huecos } of PUNTAS) { const M0 = M(T(m.x, 0, m.z), RY(m.a)); pinta(muro(K, -A, A, ALTO, huecos, -A, REP), PARED, M0); if (P.zona) pinta(caja(2 * A, .12, .1, 1.2), TX.pared, M(M0, T(0, ALTO - .06, .05)), { tono: [.5, .5, .48] }) }
   if (P.ducto) for (const e of P.ejes) for (let d = .6; d < e.L; d += 1.2) for (const y of [.004, ALTO - .004]) pinta(caja(2 * A, .008, .035, 0), TX.metal, M(T(e.x + e.f[0] * d, y, e.z + e.f[1] * d), RY(e.h)), { tono: [.5, .5, .5] });
   for (const [tex, w, h, m, op] of CALCAS) if (!op?.cerca || K.detalle && !K.baja && (!K.ojo || Math.hypot(m[12] - K.ojo.x, m[14] - K.ojo.z) < 5)) K.calca(caja(w, h, .0004, 0), tex, m, op);
   for (const [h, m] of HOJAS) pinta(h, DETALLES.folios(), m, { corte: .4, tono: [.62, .58, .5] });
   for (const f of FOCOS) { if (f.roto) continue; const w = f.malo ? falla(t, f.n) : 1; if (P.tema === 'tunel') { pinta(caja(.16, .22, .16, 0), TX.metal, M(f.m, T(0, -.02, 0)), HIERRO); pinta(caja(.1, .13, .17, 0), TX.blanco, M(f.m, T(0, -.03, 0)), { tono: [1, .62, .28], emite: 3 * des }) } else pinta(caja(.05, .04, .98, 0), TX.blanco, M(f.m, T(0, -.045, 0)), { tono: [.85, 1, .95], emite: .01 + 3.4 * w * des }) }
   if (K.detalle) { ROCES?.(); SUYO?.cuarto() } // en los reflejos de los charcos no se distinguen
   for (const { que, o, m } of COSAS) {
    if (que === 'cartel') pinta(caja(.55, .72, .012, 0), C.cartel(K, o.t, o.p), M(m, RZ(.05)), { tono: [.62, .58, .5] });
    else if (que === 'boquete') pinta(caja(1.4, 1.22, .004, 0), HUECO, M(m, T(0, 0, .002)), { corte: .5 });
    else if (que === 'tablon') pinta(caja(1.34, .84, .002, .5), TX.carton, M(m, T(0, 0, .0232)), { tono: [.95, .72, .5] });
    else if (que === 'cuadro') { if (o.retrato != null) cuelga(K, o.retrato, m, t); DETALLES.cuadros.pinta(K, o, m) }
    else if (que === 'espejo') { pinta(caja(.56, .72, .02, 0), TX.metal, M(m, T(0, 0, .01)), { tono: [.4, .36, .3] }); pinta(caja(.5, .66, .004, 0), AZOGUE, M(m, T(0, 0, .021))) }
    else if (que === 'expendedora') { pinta(caja(.6, 1.04, .004, 0), BEBIDAS, M(m, T(-.11, 1.16, .02)), { emite: .015 + des }); pinta(caja(.86, .108, .004, 0), MARCA, M(m, T(0, 1.767, .343)), { emite: .05 + des * 1.5 }); pinta(caja(.145, .066, .002, 0), PRECIO, M(m, T(.325, 1.5, .349)), { emite: 1.1 + .3 * Math.sin(t * 9) }) }
    else if (que === 'rotulo') { pinta(caja(.92, .28, .1, 0), TX.metal, M(m, T(0, 2.86, -.12))); pinta(caja(.84, .22, .012, 0), C.aire(K), M(m, T(0, 2.86, -.18), RY(PI)), { emite: C.latido(t) }) }
   }
  }
 };
} }
/* ===== ESCONDITES =====
 t: dentro (se mira por las rendijas), bajo (a gatas, debajo) o detras (agachado). a: hacia dónde se mira. y: altura de los ojos */
const ESCONDE = { taquillas: { t: 'dentro', mat: 'chapa', u: .1525, w: -.03, y: 1.55 }, armario: { t: 'dentro', mat: 'madera', u: .3, w: .04, y: 1.53 }, pupitre: { t: 'bajo', w: .12, y: .36 }, mesa_comedor: { t: 'bajo', w: .1, y: .42 }, cama: { t: 'bajo', w: .12, y: .2 }, mesa_taller: { t: 'bajo', w: .12, y: .44 }, mostrador: { t: 'bajo', w: -.02, y: .5, vuelta: 1 } }; // solo donde de verdad cabe alguien
const EN_SALA = { 1: [], 2: [[-3, .4, .05, 'bajo', .36], [-1.55, -.1, -.03, 'bajo', .36], [1.55, -.1, .04, 'bajo', .36], [3, .4, -.06, 'bajo', .36], [-2.2, 3.1, .22, 'bajo', .36]], 3: [], 4: [[0, -.65, 0, 'bajo', .44]], 5: [], 6: [], 7: [], 8: [[-2.4, -.6, 0, 'bajo', .44]], 9: [], 10: [], 11: [], 12: [], O: [[0, -.86, 0, 'bajo', .42]] };
const ESCONDITES = {}; for (const id in EN_SALA) ESCONDITES[id] = EN_SALA[id].map(([x, z, a, t, y, mat]) => ({ x, z, a, t, y, mat }));
const hueco = (que, x, z, a) => { const h = ESCONDE[que], c = Math.cos(a), f = Math.sin(a), u = h.u || 0; return { x: x + u * c + h.w * f, z: z - u * f + h.w * c, a: a + (h.vuelta ? PI : 0), t: h.t, y: h.y, mat: h.mat, ang: REPOSO[que], reposo: REPOSO[que] } };
/* encima de qué se puede dejar algo, y a qué altura: [a lo ancho, alto, hacia fuera] */
const TABLERO = { mesilla: [[.14, .577, .03]], mesa_comedor: [[-.15, .755, .18], [.93, .755, -.2], [-1, .755, .15]], mesa_taller: [[-.95, .853, .12], [.35, .853, .16], [.95, .853, 0]], mostrador: [[-.72, 1.084, .1], [.2, 1.084, .12]], pupitre: [[.22, .72, .04]], carrito: [[-.32, .895, -.06]], banco: [[.32, .458, 0]], lavadora: [[.1, 1.102, .05]] }, HUECOS = { herramientas: [[-.15, .03, .01], [.03, .03, .035], [.17, .03, 0]], armarito: [[0, -.297, .03]], mesilla: [[-.02, .392, .3]], mesa_taller: [[.3, .658, .52], [.6, .658, .5]] };
/* los cajones: [a lo ancho, alto, hacia fuera] del frente cerrado, y cuánto salen. Lo que guardan sale con ellos */
const CAJON = { mesilla: [0, .43, .19, .24], mesa_taller: [.45, .69, .352, .32] };
const MESAS = {}, COFRES = {}, enMueble = (c, u, w) => [c.x + u * Math.cos(c.a) + w * Math.sin(c.a), c.z - u * Math.sin(c.a) + w * Math.cos(c.a)];
for (const P of PASILLOS) { ESCONDITES[P.id] = []; MESAS[P.id] = []; COFRES[P.id] = []; P.cosas = P.cosas.map(([que, i, d, s, o]) => {
 o = { ...o }; const e = P.ejes[i], k = o.esc || 1, m = TAM[que], sep = o.sep ?? (que in COLGADO ? COLGADO[que] : m ? (m[2] || m[1] + .02) * k : .02), [x, z] = P.en(i, d, o.lat ?? s * (P.A - sep)), a = (s ? Math.atan2(-s * e.q[0], -s * e.q[1]) : e.h) + (o.giro || 0), c = { x, z, a };
 if (ESCONDE[que] && !o.y) { o.q = hueco(que, x, z, s && Math.abs(o.giro) > 2 ? a - Math.sign(o.giro) * PI : a); if (o.pies) { const [u, w] = P.en(i, d + o.pies, o.lat); Object.assign(o.q, { x: u, z: w, a: e.h, pies: 1 }) } ESCONDITES[P.id].push(o.q) } // desde debajo de un pupitre vuelto se mira al pasillo, no a la pared; de una cama metida al fondo, por los pies
 if (TABLERO[que] && !o.y) for (const [u, y, w] of TABLERO[que]) { const [a1, b1] = enMueble(c, u * k, w * k); MESAS[P.id].push({ que, x: a1, z: b1, y: y * k, a }) }
 if (HUECOS[que] && !(CAJON[que] && o.y)) { const cj = CAJON[que], fr = cj && enMueble(c, cj[0], cj[2]); o.cofre = { que, ...c, ...(cj ? { x: fr[0], z: fr[1], cajon: cj[3] } : {}), y: cj ? cj[1] : o.y || 0, ang: 0, meta: 0, tope: que === 'armarito' ? 1.95 : 1.8, sitios: HUECOS[que].map(([u, y, w]) => { const [a1, b1] = enMueble(c, u, w); return { x: a1, z: b1, y: (o.y || 0) + y } }) }; COFRES[P.id].push(o.cofre) }
 return [que, i, d, s, o] }) }
for (const id in EXTRAS) { // en las salas: se suman a sus muebles y a lo que estorba
 for (const v of EXTRAS[id]) if (ESCONDE[v[0]]) ESCONDITES[id].push(v[4] = hueco(...v));
 const de = SALAS3D[id]; SALAS3D[id] = K => { const S = de(K), m = S.muebles; S.paseo.cajas.push(...EXTRAS[id].map(([que, x, z, a]) => [x, z, TAM[que][0], TAM[que][1], a])); S.muebles = (sombra, baja, t) => { m(sombra, baja, t); for (const [que, x, z, a, q] of EXTRAS[id]) { const f = que === 'maquina' ? .05 : 0, n = K.M(K.T(x + Math.sin(a) * f, 0, z + Math.cos(a) * f), K.RY(a)); K.prop('sa_' + que, n, TONO[que]); hojasDe(K, que, n, q, TONO[que]) } }; return S };
}
const SANGRE_SALA = { 1: [[0, -.42, 1.35, -1.29, 0, 1.2]], 4: [[0, 2.7, 1.5, -1.29, 0, 1.5], [1, -4.39, 1.2, 1.2, E, .95]], 6: [[2, 0, 1.75, -1.29, 0, 1.5]], 7: [[0, 2.5, 1.5, -1.29, 0, 1.4], [2, 4.39, 1.5, 2.6, -E, 1.5]], 8: [[1, 4.39, 1.2, 1, -E, .95]], 9: [[0, 4.39, 1.3, 1.4, -E, 1.5]], 10: [[2, -4.39, 1.5, 1.4, E, 1.5]], 11: [[0, -2.49, 1.3, 1.6, E, 1.4]], 12: [[1, 2.49, 1.2, 1.5, -E, .95]] }; // [tipo, x, y, z, giro, ancho]
for (const id in SANGRE_SALA) { const de = SALAS3D[id]; SALAS3D[id] = K => { const S = de(K), c = S.cuarto, l = SANGRE_SALA[id].map(([q, x, y, z, a, w], i) => [K.taller.sangre(q, i % 3), K.M(K.T(x + Math.sin(a) * .006, y, z + Math.cos(a) * .006), K.RY(a)), w]); S.cuarto = (dentro, t, k) => { c(dentro, t, k); for (const [tex, m, w] of l) K.calca(K.caja(w, w * 1.25, .0004, 0), tex, m) }; return S } }
/* las salas con cámara: carteles en los lados y en la pared de la entrada, que la cámara no ve bien, y el desgaste del suelo */
for (const id of [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12]) { const de = SALAS3D[id]; SALAS3D[id] = K => { const S = de(K), c = S.cuarto, bx = id > 10 ? 2.49 : 4.39, M = K.M, T = K.T, Z0 = -1.3, z = Z0 + 3.7;
 const h = p => huecos(id, p), W = [{ m: M(T(-bx, 0, z), K.RY(E)), a: -2.9, b: 3.4, huecos: h('i').map(([v, ...q]) => [-(v - z), ...q]) }, { m: M(T(bx, 0, z), K.RY(-E)), a: -3.4, b: 2.9, huecos: h('d').map(([v, ...q]) => [v - z, ...q]) }, { m: M(T(0, 0, 5.4), K.RY(PI)), a: -bx + .1, b: bx - .1, huecos: h('f').map(([v, ...q]) => [-v, ...q]) }];
 const cosas = (EXTRAS[id] || []).map(([que, x, z2, a]) => ({ que, m: M(T(x, 0, z2), K.RY(a)) })), P = { id, de: 0, A: bx, tema: id === 7 ? 'ruina' : 'servicio', apoyos: [], ejes: [{ L: 6.4, h: 0 }], en: (i, d, l) => [l, -1 + d], tapaMas: (SANGRE_SALA[id] || []).filter(v => v[2]).map(() => null) };
 const l = DETALLES.fijas[id] = DETALLES.cuelgaEn(K, P, W, [], cosas, 3.3), roces = DETALLES.superficie(P, K, id === 9 || id === 10 ? [] : W); S.cuarto = (dentro, t, k) => { c(dentro, t, k); if (dentro && K.detalle) { roces?.(); DETALLES.pinta(K, l) } }; return S } }
const MAQUINAS = Object.fromEntries(PASILLOS.map(P => [P.id, P.cosas.filter(c => c[0] === 'expendedora').map(([, i, d, s, o = {}]) => { const e = P.ejes[i], [x, z] = P.en(i, d, o.lat ?? s * (P.A - TAM.expendedora[1] - .02)); return { x, z, a: (s ? Math.atan2(-s * e.q[0], -s * e.q[1]) : e.h) + (o.giro || 0), id: P.id } })]).filter(q => q[1].length)); // las de refrescos

/* fuera de la oficina no hay luz. De vez en cuando, y en cada sitio por su cuenta, vuelve unos milisegundos */
const dado2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }, SEMILLAS = {};
function destello(id, t) {
 if (M_.apagon) return 0; // han cortado la luz (assets/antena.js)
 if (t < M_.luzHasta) { const q = M_.luzHasta - t, d = M_.luzDura - q; return calma ? .5 : d < 1.6 ? (Math.sin(d * 37) > .2 ? .6 : .05) : q < 7 && Math.sin(t * 29) * Math.sin(t * 3.3) > .25 ? .08 : .56 + .05 * Math.sin(t * 13) } // con el generador en marcha
 if (calma) return 0; const s = SEMILLAS[id] ??= [...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), v = t / 7 + s * .137, n = Math.floor(v); if (dado2(n, s) > .5) return 0;
 const u = (v - n - dado2(n, s + 1) * .9) * 7; return u < 0 || u > .34 ? 0 : dado2(Math.floor(t * 25), s) > .52 ? .55 + .6 * dado2(n, s + 2) : 0;
}
DETALLES.cuadros.reparte(PASILLOS.flatMap(P => P.cosas.filter(c => c[0] === 'cuadro').map(c => c[4]))); // un cuadro distinto para cada marco
for (const P of PASILLOS) SALAS3D[P.id] = hacer(P);
const oficina = { t: 0, hora: 0, e: 100, I: false, D: false, pI: 0, pD: 0, lI: false, lD: false, apagado: false, golpea: { I: 0, D: 0 }, guardia: false, susto: 0 };
/* andar: lo comparten el paseo y los monstruos del multijugador. radio de los pies = .2 */
const RADIO = .2, choca = (C, x, z) => C.cajas.some(([a, b, w, d, g = 0]) => { const c = Math.cos(g), s = Math.sin(g), u = (x - a) * c - (z - b) * s, v = (x - a) * s + (z - b) * c; return Math.hypot(Math.max(0, Math.abs(u) - w), Math.max(0, Math.abs(v) - d)) < RADIO });
const LADOS = { I: { x: -2.05, z: -2.55, a: .571 }, D: { x: 2.05, z: -2.55, a: -.571 } };
const enBoca = (x, z) => { for (const l of ['I', 'D']) { const [u, w] = relativo(LADOS[l], x, z); if (Math.abs(u) < .9 && w <= .05) return [l, u, w] } return null }; // en qué pasillo de la oficina, y a cuánto de la puerta
function libreOficina(x, z, abre = 0) {
 const b = enBoca(x, z);
 if (b) { const [l, u, w] = b; if (Math.abs(u) > .5 || w < -10.1) return false; if (w > -.42 && oficina['p' + l] > .35 && !M_.espiritu) return abre; const s = l === 'I' ? 1 : -1; return ![[.48 * s, -4.85, .24], [-.5, -7.1, .22]].some(([a, c, r]) => Math.abs(u - a) < r + RADIO && Math.abs(w - c) < r + RADIO) }
 const [ui, wi] = relativo(LADOS.I, x, z), [ud, wd] = relativo(LADOS.D, x, z); if (wi > 0 && wi < .5 && Math.abs(ui) < .5 || wd > 0 && wd < .5 && Math.abs(ud) < .5) return true;
 return Math.abs(x) < 2.6 && z > -2.6 && z < 1.5 && wi > .25 && wd > .25 && !(Math.abs(x) < 1.3 && z > -1.65 && z < -.35) && !(Math.abs(x) < .45 && z > -.4 && z < .5);
}
function libre(x, z, id) {
 for (const v of vanos(id)) if (Math.abs(v.p.ang) > .9 || M_.espiritu && !v.p.rejilla) { const [u, w] = relativo(v.m, x, z); if (v.p.rejilla) continue; if (Math.abs(u) < (v.p.arco ? .46 : .26) && w > -.7 && w < .9) return true } // el paso de una puerta abierta
 if (id === 'O') return libreOficina(x, z);
 const C = window.O3D_.hazSala(id).paseo; return (C.dentro ? C.dentro(x, z) : x > C.x[0] && x < C.x[1] && z > C.z[0] && z < C.z[1]) && !choca(C, x, z) && !(M_.estorbos[id] && choca({ cajas: M_.estorbos[id] }, x, z));
}
/* qué hay bajo los pies, para que suene a lo que es */
const cercaDe = (P, x, z, l, f) => l?.some(v => { const [a, b] = f(v); return Math.hypot(a - x, b - z) < v.R });
function pisada(id, x, z) {
 if (id === 'O') return enBoca(x, z) ? 'cemento' : 'loseta'; if (id === 5) return 'tierra'; if ((id === 9 || id === 10) && piso(id, x, z) || ESCALERAS[id]) return 'cemento'; const P = dato(id); if (!P) return 'loseta';
 for (const [i, d, l, R] of P.charcos || []) { const [a, b] = P.en(i, d, l); if (Math.hypot(a - x, b - z) < R * .8) return 'charco' } for (const [que, i, d, s, o] of P.cosas) if (que === 'cristales') { const [a, b] = P.en(i, d, o.lat || 0); if (Math.hypot(a - x, b - z) < .5) return 'cristal' }
 const s = TEMAS[P.tema].suelo; if (s === 'tablas') return P.ejes.some((e, i) => { const dx = x - e.x, dz = z - e.z, d = dx * e.f[0] + dz * e.f[1]; return Math.abs(dx * e.q[0] + dz * e.q[1]) < .63 && d > -.7 && d < e.L + .7 }) ? 'alfombra' : 'madera'; return { baldosas: 'loseta', tierra: 'tierra', cemento: 'cemento', chapa: 'chapa' }[s];
}
const peldano = d => Math.max(0, Math.min(12, Math.floor((d - .5) / .28) + 1)) * .17;
const piso = (id, x, z) => ESCALERAS[id] ? peldano(z * Math.cos(ESCALERAS[id].h) + x * Math.sin(ESCALERAS[id].h)) : (id === 9 || id === 10) && Math.abs(x) < 1.5 && z < .9 ? Math.min(12, Math.floor((.9 - z) / .18) + 1) * .17 : 0; // las escaleras se suben
function paso(o, dx, dz) { // mueve a alguien {id,x,z,yaw}; si cruza una puerta, sigue en el otro lado sin que se note. Devuelve cuánto ha girado el mundo
 const l = Math.hypot(dx, dz); if (!l) return 0;
 if (!libre(o.x, o.z, o.id) && !(o.id === 'O' && enBoca(o.x, o.z))) saca: for (let r = .03; r < .9; r += .04) for (let k = 0; k < 16; k++) { const x = o.x + Math.sin(k * PI / 8) * r, z = o.z + Math.cos(k * PI / 8) * r; if (libre(x, z, o.id)) { const m = Math.min(1, Math.max(.05, l) / r); o.x += (x - o.x) * m; o.z += (z - o.z) * m; if (m < 1) return 0; break saca } } // metido en un mueble, o en el hueco de una puerta que se cierra: hacia el sitio libre más cercano, andando y no de un salto
 const x0 = o.x, z0 = o.z;
 if (libre(o.x + dx, o.z, o.id)) o.x += dx;
 if (libre(o.x, o.z + dz, o.id)) o.z += dz;
 if (Math.hypot(o.x - x0, o.z - z0) < l * .4) for (let k = 1; k < 7; k++) { // una esquina: se rodea en vez de quedarse clavado
  const s = [1, -1].find(s => libre(x0 + (-dz * s * k * .05 + dx * .06) / l, z0 + (dx * s * k * .05 + dz * .06) / l, o.id)); if (!s) continue;
  const x = x0 - dz * s, z = z0 + dx * s; if (libre(x, z, o.id)) { o.x = x; o.z = z } break;
 }
 if (Math.hypot(o.x - x0, o.z - z0) < l * .15) for (const a of [.4, -.4, .8, -.8, 1.15, -1.15, 1.45, -1.45]) { const c = Math.cos(a), s = Math.sin(a), f = Math.max(.35, c), x = x0 + (dx * c - dz * s) * f, z = z0 + (dx * s + dz * c) * f; if (libre(x, z, o.id)) { o.x = x; o.z = z; break } } // un mueble torcido: se resbala por él
 for (const v of vanos(o.id)) {
  if (!v.p.ang && !(M_.espiritu && !v.p.rejilla)) continue; const [u, w] = relativo(v.m, o.x, o.z); if (w >= 0 || w < -1 || Math.abs(u) > (v.p.arco ? .7 : .5)) continue;
  const n = cruza(o, v), giro = n.yaw - o.yaw; o.id = v.otro; o.x = n.x; o.z = n.z; o.yaw = n.yaw; if (o.alto != null) o.alto += (v.alla.y || 0) - (v.m.y || 0); return giro;
 }
 return 0;
}
/* la hoja, vista desde uno de sus lados: a cuánto está de ella un cuerpo, y en qué punto. Bisagra a -.44, y .88 de ancho */
function deHoja(p, ang, b) {
 const v = vanos(b.id).find(v => v.p === p); if (!v) return null; const [u, w] = relativo(v.m, b.x, b.z); if (Math.abs(u) > 1.2 || w > 1.2 || w < -.3) return null;
 const s = v.desdeSala ? 1 : -1, hu = -.44 * s, du = Math.cos(ang) * s, dw = -Math.sin(ang) * s, r = Math.max(0, Math.min(.88, (u - hu) * du + w * dw)); return { r, d: Math.hypot(u - hu - du * r, w - dw * r) };
}
function puertas(dt, prisa = 1, suena) { // las hojas giran hasta donde tengan que ir
 for (const p of PUERTAS_VIVAS) {
  if (p.tiembla) p.tiembla = Math.abs(p.tiembla) < .03 ? 0 : -p.tiembla * Math.exp(-dt * 9);
  if (p.vib) p.vib = p.vib < .02 ? 0 : p.vib * Math.exp(-dt * 3.4); if (p.patada && p.ang !== p.meta) p.tiembla = Math.sign(p.tiembla || 1) * 2.4;
  if (p.ang === p.meta) continue;
  const v = (p.meta ? p.patada ? 11 : 2.6 : 3.4) * prisa, s = Math.sign(p.meta - p.ang), falta = Math.abs(p.meta - p.ang); if (M_.enMedio && !p.rejilla && !p.arco && falta > .05) { const q = p.ang + s * Math.min(falta, dt * v), b = M_.enMedio(p, q, deHoja); if (b) { p.choca = (p.choca || 0) + dt; if (p.choca < 2.2 && !(p.patada && p.choca > .22)) continue } else p.choca = 0 }
  p.ang += s * Math.min(falta, dt * v * Math.min(1, .25 + falta * 1.6));
  if (Math.abs(p.meta - p.ang) < .012) { p.ang = p.meta; if (p.patada && p.meta) { p.vib = 1.6; p.tiembla = 3 } p.patada = 0; p.choca = 0; if (!p.meta) suena?.(p) }
 }
}
const POR_ID = new Map(PASILLOS.map(P => [P.id, P])), dato = id => POR_ID.get(id);
const M_ = { espiritu: false, sale, estorbos: {}, apagon: false, luzHasta: 0, luzDura: 90, ESCONDITES, MESAS, COFRES, pisada, MAQUINAS, EXTRAS, arriba: id => !!dato(id)?.arriba, agachado: false, destello, dato, parpadeo: 0, PLANTA, enPlanta, puertas, oficina, LADOS, enBoca, libre, piso, paso, PUERTAS, PASILLOS, PUERTAS_VIVAS, vanos, relativo, cruza, huecos, hojas, cercos, muro, marco3 };
return M_;
})();
