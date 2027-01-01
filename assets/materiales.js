/* ===== MATERIALES DE LA OFICINA =====
 Texturas pintadas al arrancar: hormigón, madera, acero, óxido y el grano que envejece los muebles.
 El relieve sale de lo claro u oscuro de cada una: grietas y vetas se hunden. */
window.MATERIALES = (() => {
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const azar = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
const mancha = (x, px, py, r, color, W, H) => { // se repite por los bordes para que no se vean costuras
 for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
  const cx = px + dx, cy = py + dy; if (cx + r < 0 || cx - r > W || cy + r < 0 || cy - r > H) continue;
  const d = x.createRadialGradient(cx, cy, 0, cx, cy, r); d.addColorStop(0, color); d.addColorStop(1, color.slice(0, 7) + '00'); x.fillStyle = d; x.fillRect(cx - r, cy - r, r * 2, r * 2);
 }
};
const grano = (x, W, H, r, fuerza) => { const d = x.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = (r() - .5) * fuerza; p[i] += v; p[i + 1] += v; p[i + 2] += v } x.putImageData(d, 0, 0) };
const grieta = (x, r, px, py, largo, ancho) => { let a = r() * 6.28; x.lineCap = 'round'; for (let i = 0; i < largo; i++) { const nx = px + Math.cos(a) * 9, ny = py + Math.sin(a) * 9; x.lineWidth = ancho * (1 - i / largo) + .4; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; a += (r() - .5) * 1.1; if (r() < .06) grieta(x, r, px, py, largo - i >> 1, ancho * .6) } };

const ANTES = new Map(); // los que ya ha pintado el otro hilo
function hormigon(semilla = 41, base = '#77746b') { const k = semilla + base, b = ANTES.get(k); if (!b) return hormigonea(semilla, base); ANTES.delete(k); return b }
/* cada hormigón cuesta más de una décima de segundo: los que van a hacer falta se pintan antes en otro hilo, con el mismo código, y no se nota */
function adelanta(l) {
 return new Promise(fin => { let h; const url = URL.createObjectURL(new Blob(['const lienzo=(w,h)=>new OffscreenCanvas(w,h),azar=' + azar + ',mancha=' + mancha + ',grano=' + grano + ',grieta=' + grieta + ';' + hormigonea + ';onmessage=({data})=>{for(const [s,b] of data){const c=hormigonea(s,b).transferToImageBitmap();postMessage([s+b,c],[c])}postMessage(0)}'], { type: 'text/javascript' })), ya = () => { clearTimeout(tope); h?.terminate(); URL.revokeObjectURL(url); fin() }, tope = setTimeout(ya, 40000);
  try { h = new Worker(url); h.onmessage = ({ data }) => data ? ANTES.set(...data) : ya(); h.onerror = ya; h.postMessage(l) } catch { ya() } }) } // si no puede, se pintan al llegar, como siempre
function hormigonea(semilla = 41, base = '#77746b', W = 1024, H = 1024) {
 const c = lienzo(W, H), x = c.getContext('2d', { willReadFrequently: true }), r = azar(semilla);
 x.fillStyle = base; x.fillRect(0, 0, W, H);
 for (let i = 0; i < 260; i++) mancha(x, r() * W, r() * H, 30 + r() * r() * 190, ['#4a473f55', '#938f8250', '#5b544755', '#2e2b2640'][i % 4], W, H);
 for (let i = 0; i < 150; i++) { const px = r() * W, py = r() * H, R = 60 + r() * 170, a = r() * 6.28, l = .5 + r() * 1.1; x.strokeStyle = i % 2 ? '#c4beac16' : '#2c292216'; x.lineWidth = 5 + r() * 22; x.beginPath(); x.arc(px, py, R, a, a + l); x.stroke(); x.lineWidth = 1; x.strokeStyle = i % 2 ? '#d0cab82a' : '#1e1b1630'; x.beginPath(); x.arc(px, py, R + 9, a, a + l); x.stroke() } // pasadas de la llana
 for (let i = 0; i < 16; i++) { const px = r() * W, py = r() * H, R = 14 + r() * r() * 74, p = []; for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283, s = R * (.5 + r() * .32 + .3 * Math.sin(a * 2 + i) ** 2); p.push([px + Math.cos(a) * s * 1.25, py + Math.sin(a) * s]) } const forma = d => { x.beginPath(); for (const [a, b] of p) x.lineTo(a, b + d); x.closePath() }; x.fillStyle = '#d2ccb855'; forma(2.5); x.fill(); x.fillStyle = '#15130f99'; forma(-1.5); x.fill(); x.fillStyle = i % 3 ? '#5d574a' : '#6b5140'; forma(0); x.fill() } // donde ha saltado la capa de encima
 for (let i = 0; i < 5200; i++) { x.fillStyle = r() < .55 ? '#2a282355' : r() < .5 ? '#b9b4a444' : '#57514655'; const t = .5 + r() * r() * r() * 3.4; x.beginPath(); x.ellipse(r() * W, r() * H, t, t * (.6 + r() * .6), r() * 3, 0, 7); x.fill() } // árido
 const nidos = Array.from({ length: 7 }, () => [r() * W, r() * H, 30 + r() * 70]); for (let i = 0; i < 190; i++) { const [nx, ny, nr] = nidos[i % 7], junto = i % 3, px = junto ? nx + (r() + r() - 1) * nr * 1.4 : r() * W, py = junto ? ny + (r() + r() - 1) * nr : r() * H, t = .7 + r() * r() * 2.6; x.fillStyle = '#17151288'; x.beginPath(); x.arc(px, py, t, 0, 7); x.fill(); x.fillStyle = '#c9c4b444'; x.beginPath(); x.arc(px, py + t * .9, t * .7, 0, 7); x.fill() } // poros
 for (const y of [H * .02, H * .52]) { x.fillStyle = '#1d1b1766'; x.fillRect(0, y, W, 5); x.fillStyle = '#b5b0a033'; x.fillRect(0, y + 5, W, 4); for (let px = W * .12; px < W; px += W * .25) { x.fillStyle = '#131210cc'; x.beginPath(); x.arc(px, y + H * .06, 11, 0, 7); x.fill(); x.strokeStyle = '#8a857555'; x.lineWidth = 4; x.stroke() } } // juntas del encofrado
 for (let i = 0; i < 34; i++) { const px = r() * W, py = r() * H * .7, l = 80 + r() * 380, d = x.createLinearGradient(0, py, 0, py + l), col = i % 3 ? '#211a12' : '#5a2c0e'; d.addColorStop(0, col + '88'); d.addColorStop(1, col + '00'); x.fillStyle = d; x.fillRect(px, py, 3 + r() * 16, l) } // chorretones de humedad y óxido
 x.strokeStyle = '#14120fbb'; for (let i = 0; i < 7; i++) grieta(x, r, r() * W, r() * H, 26 + r() * 46 | 0, 3); x.strokeStyle = '#1a171266'; for (let i = 0; i < 16; i++) grieta(x, r, r() * W, r() * H, 10 + r() * 22 | 0, .8);
 grano(x, W, H, r, 22);
 return c;
}

function madera(W = 1024, H = 1024) {
 const c = lienzo(W, H), x = c.getContext('2d', { willReadFrequently: true }), r = azar(7), tabla = H / 4;
 for (let t = 0; t < 4; t++) {
  const y0 = t * tabla, tono = ['#4e2c14', '#442410', '#573217', '#492913'][t];
  x.save(); x.beginPath(); x.rect(0, y0, W, tabla); x.clip(); x.fillStyle = tono; x.fillRect(0, y0, W, tabla);
  const nudos = [[r() * W, y0 + tabla * (.25 + r() * .5), 10 + r() * 16], [r() * W, y0 + tabla * (.25 + r() * .5), 6 + r() * 9]];
  for (let k = 0; k < 90; k++) { // vetas, que rodean los nudos
   const y = y0 + (k / 90) * tabla + (r() - .5) * 6, fase = r() * 6.28, amp = 2 + r() * 7;
   x.strokeStyle = r() < .65 ? '#1a0a0266' : '#94602c44'; x.lineWidth = .6 + r() * r() * 4; x.beginPath();
   for (let px = 0; px <= W; px += 12) { let py = y + Math.sin(px * .006 + fase) * amp; for (const [nx, ny, nr] of nudos) { const dx = (px - nx) / (nr * 4), dy = py - ny; if (Math.abs(dx) < 1) py += Math.sign(dy || 1) * nr * (1 - dx * dx) * Math.exp(-Math.abs(dy) / (nr * 2)) } px ? x.lineTo(px, py) : x.moveTo(px, py) }
   x.stroke();
  }
  for (const [nx, ny, nr] of nudos) { const d = x.createRadialGradient(nx, ny, 1, nx, ny, nr * 1.3); d.addColorStop(0, '#140802'); d.addColorStop(.55, '#2a1406'); d.addColorStop(1, '#2a140600'); x.fillStyle = d; x.beginPath(); x.ellipse(nx, ny, nr * 1.9, nr, 0, 0, 7); x.fill() }
  x.restore();
  x.fillStyle = '#0a0401'; x.fillRect(0, y0, W, 4); x.fillStyle = '#b07c4033'; x.fillRect(0, y0 + 4, W, 2); // juntas
  for (const px of [34, W - 34]) { x.fillStyle = '#0d0806'; x.beginPath(); x.arc(px, y0 + tabla / 2, 9, 0, 7); x.fill(); x.fillStyle = '#7a4420'; x.beginPath(); x.arc(px - 2, y0 + tabla / 2 - 2, 4, 0, 7); x.fill() }
 }
 for (let i = 0; i < 70; i++) mancha(x, r() * W, r() * H, 20 + r() * 120, ['#0e050255', '#a8743a22', '#1a0c0444'][i % 3], W, H); // barniz gastado
 for (let i = 0; i < 6; i++) { x.strokeStyle = '#16080299'; x.lineWidth = 5 + r() * 5; const a = r() * 6; x.beginPath(); x.arc(r() * W, r() * H, 34 + r() * 22, a, a + 3.4 + r() * 2.6); x.stroke() } // cercos de café
 for (let i = 0; i < 260; i++) { const px = r() * W, py = r() * H, a = (r() - .5) * .9; x.strokeStyle = r() < .6 ? '#d8ae7850' : '#0a040188'; x.lineWidth = .7 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * r() * 90, py + Math.sin(a) * r() * 40); x.stroke() } // arañazos
 grano(x, W, H, r, 18);
 return c;
}

function acero(base = '#7d8388', oxidado = .5, semilla = 13, W = 1024, H = 1024) {
 const c = lienzo(W, H), x = c.getContext('2d', { willReadFrequently: true }), r = azar(semilla);
 x.fillStyle = base; x.fillRect(0, 0, W, H);
 for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? '#e8eef222' : '#1a1e2222'; x.fillRect(r() * W, r() * H - 60, .8 + r() * 1.6, 40 + r() * 260) } // cepillado
 for (let i = 0; i < 90; i++) mancha(x, r() * W, r() * H, 30 + r() * 140, i % 2 ? '#14181c44' : '#c8d2da22', W, H);
 for (let i = 0; i < 190 * oxidado; i++) { const px = r() * W, py = r() < .5 ? H - r() * r() * H * .45 : r() * H, R = 4 + r() * r() * 46; mancha(x, px, py, R, '#6a2c08cc', W, H); for (let k = 0; k < 14; k++) { x.fillStyle = r() < .5 ? '#9a4a14cc' : '#2e1204cc'; x.beginPath(); x.arc(px + (r() - .5) * R * 1.6, py + (r() - .5) * R * 1.3, 1 + r() * 4, 0, 7); x.fill() } if (r() < .35) { const d = x.createLinearGradient(0, py, 0, py + R * 6); d.addColorStop(0, '#6a2c0899'); d.addColorStop(1, '#6a2c0800'); x.fillStyle = d; x.fillRect(px - 2, py, 3 + r() * 6, R * 6) } }
 for (let i = 0; i < 150; i++) { const px = r() * W, py = r() * H, a = r() * 6.28; x.strokeStyle = r() < .7 ? '#f0f6fa55' : '#0a0c0e88'; x.lineWidth = .6 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * r() * 70, py + Math.sin(a) * r() * 70); x.stroke() }
 grano(x, W, H, r, 14);
 return c;
}

/* grano para los muebles modelados: rojo = relieve y arañazos, verde = óxido, azul = suciedad */
function desgaste(W = 512, H = 512) {
 const c = lienzo(W, H), x = c.getContext('2d', { willReadFrequently: true }), r = azar(99);
 const capa = (dibujar) => { const k = lienzo(W, H), y = k.getContext('2d', { willReadFrequently: true }); y.fillStyle = '#808080'; y.fillRect(0, 0, W, H); dibujar(y); return y.getImageData(0, 0, W, H).data };
 const relieve = capa(y => { for (let i = 0; i < 2400; i++) { y.fillStyle = r() < .5 ? '#00000040' : '#ffffff40'; y.beginPath(); y.arc(r() * W, r() * H, .6 + r() * 2.2, 0, 7); y.fill() } for (let i = 0; i < 120; i++) { const px = r() * W, py = r() * H, a = r() * 6.28; y.strokeStyle = r() < .6 ? '#ffffffaa' : '#000000aa'; y.lineWidth = .8; y.beginPath(); y.moveTo(px, py); y.lineTo(px + Math.cos(a) * r() * 46, py + Math.sin(a) * r() * 46); y.stroke() } grano(y, W, H, r, 40) });
 const oxido = capa(y => { y.fillStyle = '#000'; y.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const px = r() * W, py = r() * H, R = 6 + r() * r() * 46; mancha(y, px, py, R, '#ffffffdd', W, H); for (let k = 0; k < 18; k++) { y.fillStyle = '#ffffffcc'; y.beginPath(); y.arc(px + (r() - .5) * R * 1.8, py + (r() - .5) * R * 1.8, .8 + r() * 3, 0, 7); y.fill() } } });
 const sucio = capa(y => { for (let i = 0; i < 220; i++) mancha(y, r() * W, r() * H, 14 + r() * 80, i % 2 ? '#00000070' : '#ffffff38', W, H); grano(y, W, H, r, 26) });
 const d = x.createImageData(W, H); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = relieve[i]; d.data[i + 1] = oxido[i]; d.data[i + 2] = sucio[i]; d.data[i + 3] = 255 } x.putImageData(d, 0, 0);
 return c;
}

/* por fila de la paleta de los modelos: [brillo, pulido, metal, desgaste] */
const FILAS = Array.from({ length: 32 }, () => [.12, 12, 0, .35]);
for (const [f, v] of Object.entries({ 0: [.18, 18, 0, .5], 1: [0, 1, 0, .2], 2: [.4, 40, 0, .2], 3: [.1, 8, 0, .5], 4: [.45, 40, .15, .5], 8: [.75, 34, 0, .4], 12: [.5, 34, .1, .95], 5: [1.1, 46, .85, .8], 11: [.45, 44, 0, .35], 10: [.3, 24, 0, .5], 22: [.4, 40, 0, .5], 23: [.05, 6, 0, .5], 25: [1, 40, .9, .7],
 26: [.35, 30, 0, .6], 27: [.55, 34, .35, 1], 28: [.03, 4, 0, .5], 29: [.5, 34, .2, 1], 30: [1.35, 70, .9, .75], 31: [.6, 50, 0, .7] })) FILAS[f] = v;

const HECHAS = {}, guarda = (n, f) => (...a) => HECHAS[n + a] ??= f(...a); // cada plancha tarda en pintarse: la que ya está hecha se vuelve a usar
/* de qué está hecha cada cosa. sustancia: [reflejo, rugosidad, metal, suciedad], [tipo, relieve, óxido, desconchado] y, si hace falta, su color [r, g, b] en luz lineal.
 El óxido y los desconchones nacen en los cantos (ver FS en index.html). Solo reflejan el metal pulido y el vidrio */
const SUSTANCIAS = {
 plastico: [[.12, .6, 0, .4], [1, .05, 0, 0]], chapa: [[.13, .64, 0, .75], [2, .07, 1, .9]], acero: [[.8, .52, .7, .85], [3, .06, .75, 0], [.15, .143, .128]], hierro: [[.45, .7, .45, .8], [3, .16, 1.35, 0], [.06, .054, .048]],
 cinc: [[.5, .66, .4, .95], [3, .08, .95, 0], [.17, .16, .14]], laton: [[1, .44, .85, .6], [3, .05, 0, 0], [.24, .15, .055]], madera: [[.08, .78, 0, .8], [4, .2, 0, 0], [.088, .056, .034]], puerta: [[.09, .76, 0, .85], [5, .2, 0, 0], [.092, .055, .032]], tela: [[0, .97, 0, .5], [6, .3, 0, 0]],
 manta: [[0, .97, 0, .8], [6, .42, 0, 0], [.058, .05, .034]], sabana: [[0, .97, 0, .85], [6, .22, 0, 0], [.3, .265, .2]], tapizado: [[.03, .92, 0, .85], [6, .4, 0, 0], [.062, .058, .036]],
 goma: [[.06, .82, 0, .5], [1, .07, 0, 0]], papel: [[0, .97, 0, .5], [7, .02, 0, 0]], vidrio: [[.35, .13, 0, .25], [8, 0, 0, 0]], ladrillo: [[0, .97, 0, .75], [9, .8, 0, 0], [.2, .062, .036]], piedra: [[.02, .94, 0, .8], [9, .45, 0, 0]],
 loza: [[.3, .24, 0, .5], [10, .01, 0, 0]], mortero: [[0, .98, 0, .6], [9, .7, 0, 0], [.24, .225, .195]], hueco: [[0, 1, 0, 0], [7, 0, 0, 0], [.006, .005, .004]], cuero: [[.12, .66, 0, .6], [6, .2, 0, 0]],
 bidon: [[.1, .68, 0, .95], [1, .06, 0, 0], [.17, .018, .012]], lata: [[.5, .4, .2, .5], [2, .03, .25, .35]], pantalla: [[.3, .2, 0, .3], [10, 0, 0, 0]]
};
/* lo normal en cada fila de la paleta, y las cosas que se salen de lo normal */
const POR_FILA = { 3: 'chapa', 4: 'goma', 5: 'cinc', 9: 'cuero', 16: 'chapa', 18: 'tela', 22: 'laton', 23: 'papel', 25: 'laton', 26: 'madera', 27: 'chapa', 28: 'tela', 29: 'chapa', 30: 'acero', 31: 'plastico' };
const LIBROS = { 3: 'tela', 16: 'tela', 27: 'tela', 26: 'cuero', 25: 'cuero', 18: 'tela', 4: 'tela', 31: 'papel' };
const PROPIAS = {
 sa_cepo: { 5: 'hierro', 30: 'acero', 4: 'hierro' }, sa_bidon: { 16: 'bidon', 4: 'goma' }, sa_botella: { 27: 'vidrio', 16: 'papel' }, sa_vidrios: { 27: 'vidrio' }, sa_cristales: { 30: 'vidrio' }, sa_ladrillo: { 16: 'ladrillo', 23: 'mortero', 4: 'hueco' },
 sa_lata: { 16: 'lata', 23: 'lata' }, sa_refresco: { 16: 'lata', 23: 'lata' }, sa_radio: { 4: 'plastico', 31: 'plastico', 16: 'plastico' }, sa_pilas: { 25: 'lata', 4: 'plastico', 31: 'papel' }, sa_fusible: { 23: 'loza', 16: 'plastico' }, sa_botiquin: { 23: 'chapa', 16: 'chapa', 4: 'goma' },
 sa_libros_suelo: LIBROS, sa_estanteria1: { ...LIBROS, 4: 'goma', 5: 'cinc' }, sa_estanteria2: { ...LIBROS, 4: 'goma', 5: 'cinc' }, sa_carton: { 31: 'papel', 4: 'papel', 26: 'papel', 23: 'papel' }, sa_puerta_hoja: { 26: 'puerta' }, sa_puerta_doble: { 26: 'puerta' }, sa_puerta_rota: { 26: 'puerta' }, sa_puerta_cerco: { 26: 'puerta' }, sa_armario_hoja: { 26: 'puerta' }, sa_arbol: { 26: 'puerta' }, sa_raices: { 26: 'puerta' },
 sa_mochila: { 16: 'tela', 4: 'tela' }, sa_inodoro: { 23: 'loza' }, sa_lavabo: { 23: 'loza' }, sa_lavadora: { 31: 'chapa', 23: 'chapa' }, sa_archivador: { 31: 'chapa', 23: 'papel' }, sa_hierba: { 27: 'papel' }, sa_maceta: { 27: 'papel', 9: 'ladrillo' }, sa_cama: { 23: 'sabana', 31: 'tela', 18: 'manta' }, sa_sofa: { 18: 'tapizado', 28: 'tela' }, sa_expendedora: { 31: 'plastico' }, sa_escombros: { 23: 'piedra' }, sa_techo_caido: { 23: 'piedra' }, sa_escalones: { 23: 'piedra' },
 sa_verja: { 5: 'hierro' }, sa_jaula: { 5: 'hierro' }, sa_jaula_puerta: { 5: 'hierro' }, sa_silla_radio: { 4: 'cuero' }, sa_caldera: { 30: 'hierro' }, sa_telaranas: { 23: 'tela' }, sa_altavoz: { 22: 'tela' }, sa_cubo_fregona: { 23: 'tela' }, sa_llave: { 5: 'hierro' }, sa_moneda: { 30: 'laton' }, of_mesa_frente: { 27: 'chapa' }, of_telefono: { 16: 'plastico' }, of_taza: { 23: 'loza', 31: 'loza' }
};
for (const n of ['lapida1', 'lapida2', 'lapida3', 'columna_alta', 'columna_media', 'columna_baja', 'fuste_caido']) PROPIAS['sa_' + n] = { 23: 'piedra', 27: 'piedra' };
PROPIAS.sa_cepo_cerrado = PROPIAS.sa_cepo_suelto = PROPIAS.sa_cepo;
const HECHA = {}, sustancia = nombre => { // las tres tablas que se mandan a la tarjeta gráfica, una vez por cosa
 const p = PROPIAS[nombre], k = p ? nombre : '_'; return HECHA[k] ??= (() => { const a = new Float32Array(128), b = new Float32Array(128), c = new Float32Array(128);
  for (let f = 0; f < 32; f++) { const [m, t, col] = SUSTANCIAS[p?.[f] || POR_FILA[f] || 'plastico']; a.set(m, f * 4); b.set(t, f * 4); if (col) c.set([...col, 1], f * 4) } return { a, b, c } })() };

return { sustancia, hormigon, adelanta, madera: guarda('madera', madera), acero: guarda('acero', acero), desgaste, FILAS };
})();

/* las pinceladas de los cuadros: decenas de miles por lienzo. Van en otro hilo; mientras se ve el boceto, y al acabar se cambia por el óleo */
window.PINCEL = (() => {
const trazos = (x, d) => { // el mismo código aquí y en el otro hilo
 const { D, W, H, n, N, modo, cx, cy, s, ojo } = d; let z = d.semilla; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; x.lineCap = 'round';
 for (let i = 0; i < N; i++) {
  const a = r() * W, b = r() * H, p = ((b | 0) * W + (a | 0)) * 4; let v, g, l, tinta, ancho;
  if (modo === 'cara') { const dx = (a - cx) / s, dy = (b - cy) / s, cara = Math.abs(dx) < 88 && dy > -120 && dy < 128; if (dy > -40 && dy < 26 && Math.abs(Math.abs(dx) - ojo) < 32 || Math.abs(dx) < 50 && dy > 56 && dy < 108) continue; v = (r() - .5) * (cara ? 16 : 26); g = Math.sin(a * .013 + n) * 1.6 + Math.cos(b * .011) * 1.5; l = cara ? 2 + r() * 4 : 3 + r() * 7; tinta = cara ? .4 : .5; ancho = cara ? 1 + r() * 2 : 1.4 + r() * 3 }
  else { v = (r() - .5) * 26; g = Math.sin(a * .016 + n) * 1.5 + Math.cos(b * .013) * 1.4; l = 1.5 + r() * 4.5; tinta = .42; ancho = .9 + r() * 2 }
  x.strokeStyle = 'rgba(' + (D[p] + v | 0) + ',' + (D[p + 1] + v | 0) + ',' + (D[p + 2] + v * .8 | 0) + ',' + tinta + ')'; x.lineWidth = ancho; x.beginPath(); x.moveTo(a - Math.cos(g) * l, b - Math.sin(g) * l); x.lineTo(a + Math.cos(g) * l, b + Math.sin(g) * l); x.stroke();
 }
};
const espera = new Map(), hilos = []; let num = 0, vez = 0;
const acaba = (k, dibujo) => { const q = espera.get(k); if (!q) return; espera.delete(k); try { q.listo(dibujo) } catch (e) { console.error('cuadro', e) } dibujo?.close?.() };
const aMano = k => { const q = espera.get(k); if (!q) return; const c = document.createElement('canvas'), e = q.d.escala; c.width = q.d.W * e; c.height = q.d.H * e; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(e, e); trazos(x, { ...q.d, N: Math.min(q.d.N, 2500) }); acaba(k, c) }; // sin otro hilo: menos pinceladas
function arranca() { if (hilos.length) return hilos; for (let i = 0; i < 2; i++) { const h = new Worker(URL.createObjectURL(new Blob(['const trazos=' + trazos + ';onmessage=({data:{k,d}})=>{const c=new OffscreenCanvas(d.W*d.escala|0,d.H*d.escala|0),x=c.getContext("2d",{willReadFrequently:true});x.scale(d.escala,d.escala);trazos(x,d);const b=c.transferToImageBitmap();postMessage({k,b},[b])}'], { type: 'text/javascript' }))); h.onmessage = ({ data }) => acaba(data.k, data.b); h.onerror = () => { h.roto = 1; for (const k of [...espera.keys()]) aMano(k) }; hilos.push(h) } return hilos }
return { da(d, listo) { const k = ++num; espera.set(k, { d, listo }); try { const h = arranca()[vez++ % 2]; if (h.roto) throw 0; h.postMessage({ k, d }) } catch { setTimeout(() => aMano(k), 0) } }, get faltan() { return espera.size } };
})();
