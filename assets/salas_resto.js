/* ===== LAS OTRAS ONCE SALAS =====
 Misma distribución que las fotos que sustituyen: P(px, py) convierte un punto de la foto (1280x720) en metros del suelo.
 Los muebles salen de tools/modelar_salas.py y los pinceles, de taller() en salas.js. */
(() => {
const MAQUINA = "'Special Elite',monospace", PI = Math.PI;
const P = (px, py) => { const a = Math.atan2(1.5, 7), nx = (px - 640) / 640 * .6, ny = (360 - py) / 360 * .3375, y = -Math.sin(a) + ny * Math.cos(a), t = -2.25 / y; return [nx * t, 7 - (Math.cos(a) + ny * Math.sin(a)) * t] };
const VIEJA = { tono: [.6, .5, .43] }, HIERRO = { tono: [.62, .37, .26] }, CERCO = { tono: [.5, .4, .34] }, CALDERA = { tono: [.5, .36, .27] }, GOMA = { tono: [.4, .38, .36] }, PIEDRA = { tono: [.34, .36, .39] }, CARTON = { tono: [.5, .41, .31] }, CHAPA = { tono: [.62, .6, .56] };
const COMUN = {}; // lo que se pinta una vez y usan varias salas
const una = (clave, f) => COMUN[clave] || (COMUN[clave] = f());

/* el suelo: baldosas, charcos, el rastro de arrastre y la sombra de lo que se apoya en él */
function suelo(K, o) {
 const { textura, lz, dado } = K, { baldosas, orillas, mancha, charco } = K.taller, an = o.an || 9, z0 = o.z0 ?? -1.3, z1 = o.z1 || 5.5;
 const e = 227, W = an * e, H = (z1 - z0) * e, q = (K.baja ? .4 : .75) * (o.q || 1);
 return textura(lz(W * q | 0, H * q | 0, x => {
  x.scale(q, q); const r = dado(o.semilla), X = v => (v + an / 2) * e, Z = v => (v - z0) * e;
  baldosas(x, W, H, r, e);
  for (const [px, py, ancho, c] of o.charcos || []) { const [a, b] = P(px, py), R = ancho / 640 * .6 * (7 - b) * 1.02; charco(x, r, X(a), Z(b), R * e, R * .42 * e, c ? '#070607' : '#3c0605', c ? '#100d0c' : '#1c0302'); if (!c) charco(x, r, X(a + R * .6), Z(b - R * .12), R * .5 * e, R * .3 * e, '#460807', '#1c0302') }
  if (o.rastro) arrastre(x, r, o.rastro.map(([a, b]) => P(a, b)).map(([a, b]) => [X(a), Z(b)]));
  orillas(x, W, H, e, X, o.borde || 4.4);
  for (const [a, b, R, alfa = 'c0'] of o.apoya || []) mancha(x, X(a), Z(b), R * e, '#000000' + alfa);
 }));
}
function arrastre(x, r, pts) { // chorros largos que siguen el camino por el que tiraron de alguien
 const en = q => { const s = Math.min(.9999, Math.max(0, q)) * (pts.length - 1), i = s | 0, f = s - i, a = pts[i], b = pts[i + 1], g = f * f * (3 - 2 * f); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, g] };
 x.lineCap = 'round';
 for (let i = 0; i < 80; i++) {
  const off = (r() - .5) * (r() < .8 ? 44 : 78), k0 = r() * .9, k1 = Math.min(1, k0 + .06 + r() * .38), G = 1 + r() * r() * 9; x.strokeStyle = ['#1e0202', '#2a0403', '#120101'][i % 3] + ['cc', '88', '55'][i * 7 % 3];
  for (let k = k0; k < k1; k += .012) { if (r() < .12) continue; const f = Math.sin((k - k0) / (k1 - k0) * PI), o = off + Math.sin(k * 9) * 16 + Math.sin(k * 40 + i) * 1.5, a = en(k), b = en(k + .014); x.lineWidth = .5 + G * f; x.beginPath(); x.moveTo(a[0] + o, a[1]); x.lineTo(b[0] + o, b[1]); x.stroke() }
 }
}
/* carteles, placas y pantallas */
const cartel = (K, titulo, pie, i = 0) => una('cartel' + titulo + pie, () => K.textura(K.lz(390, 510, x => {
 const r = K.dado('cartel' + titulo + pie), { mancha } = K.taller; x.fillStyle = '#b9ab84'; x.fillRect(0, 0, 390, 510);
 for (let k = 0; k < 34; k++) mancha(x, r() * 390, r() * 510, 20 + r() * 100, k % 2 ? '#5a421c55' : '#d8cca830');
 x.textAlign = 'center'; x.fillStyle = '#6a120c'; x.font = `62px ${MAQUINA}`; x.fillText(titulo, 195, 84);
 // la foto de promoción: los cinco en los suyos, y uno solo en los demás. Vieja, quemada y con los ojos encendidos
 const grupo = titulo === 'PANAS', [fx, fy, fw, fh] = grupo ? [34, 106, 322, 262] : [76, 112, 238, 250], foto = K.lz(fw * 2, fh * 2, y => {
  y.scale(2, 2); const d = y.createRadialGradient(fw / 2, fh * .42, 10, fw / 2, fh * .5, fw * .7); d.addColorStop(0, '#8a7c5c'); d.addColorStop(.6, '#4a402c'); d.addColorStop(1, '#14100a'); y.fillStyle = d; y.fillRect(0, 0, fw, fh);
  const uno = (n, cx, pie_, alto) => { const m = IMG[PANAS.findIndex(p => p.nombre === n)]; if (!m?.complete || !m.width) return; const w = alto * m.width / m.height; y.save(); y.shadowColor = '#000c'; y.shadowBlur = 16; y.drawImage(m, cx - w / 2, pie_ - alto, w, alto); y.restore() };
  if (grupo) for (const [n, cx, p, a] of [['Lenningo', 74, 330, 292], ['Claudenso', 248, 334, 302], ['Monika', 162, 330, 276], ['Ethan', 40, 352, 268], ['Nikolas', 284, 356, 272]]) uno(n, cx, p, a); else uno(PANAS[Math.floor(r() * PANAS.length)].nombre, fw / 2, 492, 470);
 });
 x.save(); x.fillStyle = '#d8cca4'; x.fillRect(fx - 7, fy - 7, fw + 14, fh + 14); x.filter = 'grayscale(1) sepia(.75) contrast(1.3) brightness(.86)'; x.drawImage(foto, fx, fy, fw, fh); x.filter = 'none'; x.beginPath(); x.rect(fx, fy, fw, fh); x.clip();
 for (let j = 0; j < fh; j += 3) { x.fillStyle = '#0000001c'; x.fillRect(fx, fy + j, fw, 1) } for (let k = 0; k < 260; k++) { x.strokeStyle = r() < .6 ? '#f0e4c03c' : '#0006'; x.lineWidth = .5 + r(); const a = fx + r() * fw, b = fy + r() * fh; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - .5) * 26, b + r() * 40); x.stroke() }
 for (let k = 0; k < 6; k++) mancha(x, fx + (k % 2) * fw + (r() - .5) * 60, fy + r() * fh, 24 + r() * 60, '#1a0c04cc'); x.strokeStyle = '#e8dcb8aa'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(fx, fy + fh * .63); x.lineTo(fx + fw, fy + fh * .6); x.stroke(); x.restore(); // el doblez
 x.fillStyle = '#1c140a'; x.font = `36px ${MAQUINA}`; x.fillText(pie, 195, 412); x.font = `17px ${MAQUINA}`; x.fillText('LA HORA DE LOS PANAS · 12 AM', 195, 452);
 for (const [a, b, g] of [[40, 14, .3], [350, 14, -.3]]) { x.save(); x.translate(a, b); x.rotate(g); x.fillStyle = '#6a5228cc'; x.fillRect(-36, -14, 72, 28); x.restore() }
 for (let k = 0; k < 900; k++) { x.fillStyle = r() < .5 ? '#1a100822' : '#fff0d018'; x.fillRect(r() * 390, r() * 510, 2, 2) }
})));
const placa = (K, texto, w, h, fondo = '#a8a28c', tinta = '#3a0604') => una('placa' + texto, () => K.textura(K.lz(w, h, x => {
 x.drawImage(MATERIALES.acero(fondo, 1.1, texto.length % 3 + 5), 0, 0, w * 1.4, h * 2.4, 0, 0, w, h); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${h * .56 | 0}px ${MAQUINA}`; const sobra = (w - 36) / x.measureText(texto).width; if (sobra < 1) x.font = `bold ${h * .56 * sobra | 0}px ${MAQUINA}`; x.fillText(texto, w / 2, h * .55); // un nombre largo se encoge para caber
 x.strokeStyle = tinta + '99'; x.lineWidth = 3; x.strokeRect(7, 7, w - 14, h - 14);
 const r = K.dado(texto); x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 40; i++) { x.fillStyle = '#3a1c0c55'; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * r() * 9, 0, 7); x.fill() }
})));
const tele = (K, lineas) => una('tele' + lineas[0], () => K.textura(K.lz(320, 224, x => {
 x.fillStyle = '#04160c'; x.fillRect(0, 0, 320, 224); const d = x.createRadialGradient(160, 112, 20, 160, 112, 200); d.addColorStop(0, '#1c7a48'); d.addColorStop(1, '#04160c'); x.fillStyle = d; x.fillRect(0, 0, 320, 224);
 x.fillStyle = '#a8ffc8'; x.font = `24px ${MAQUINA}`; lineas.forEach((l, i) => x.fillText(l, 20, 40 + i * 30));
 x.strokeStyle = '#8affb4'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 280; i += 4) x.lineTo(20 + i, 180 + Math.sin(i * .11) * 14 * Math.sin(i * .017) + (i > 120 && i < 140 ? -30 : 0)); x.stroke();
 x.fillStyle = '#0006'; for (let y = 0; y < 224; y += 4) x.fillRect(0, y, 320, 2);
})));

/* una sala corriente: cuatro paredes, techo, tuberías, cables, papeles y telarañas */
function sala(K, o) {
 const { M, T, RX, RY, RZ, S3, caja, pinta, prop, TX, YO } = K, { yeso, hojas, plano, cierre } = K.taller;
 const an = o.an || 9, borde = o.borde || 4.4, z0 = o.z0 ?? -1.3, z1 = 5.5, largo = z1 - z0, q = K.baja ? .4 : .75, ALTO = 3.78;
 const SUELO = suelo(K, { ...o.suelo, an, z0, borde });
 const id = K.id, A = an / 9 * 2048 | 0, FONDO = yeso(o.pared[0], A, 860, o.pinta && ((x, r, e, Y) => o.pinta(x, r, e, Y, v => (v + an / 2) * A / an)), { ...o.pared[1], medidas: [A * q | 0, 860 * q | 0] });
 const LADO = una('lado' + o.lado[0], () => yeso(o.lado[0], 1024, 512, null, { ...o.lado[1], medidas: K.baja ? [512, 256] : [1024, 512] }));
 const HOJAS = o.hojas && hojas('papeles' + o.suelo.semilla, o.hojas, borde * 1.86, z0 + .3, largo - 2.1);
 const S = 3.7, tramos = Math.ceil((largo + .6) / 7.4);
 return {
  materiales: [[SUELO, [[.42, 36, 0, 0], .006]], [FONDO, [[.05, 8, 0, 0], .014]], [LADO, [[.05, 8, 0, 0], .014]], ...(o.materiales || [])],
  nitidas: [SUELO, FONDO, LADO], moja: o.moja ?? .5, aire: o.aire, vapores: o.vapores, colgada: o.colgada || [-1.5, 3.62, 1.3], cable: .73, niebla: o.niebla, bruma: o.bruma,
  luces: (b, c, k, dentro, t) => { const L = o.luces ? o.luces(c, k, dentro, t) : []; return [[[...b, k], c.map(v => v * (o.fuerza || 17))], L[0] || [[2.6, 2.7, 3.2, 1], [1.0, 1.15, 1.35]], L[1] || (dentro ? [[1.2, 2.6, 3.6, 1], [.7, .8, .85]] : [[0, 2.5, 6.2, 1], [2.1, 2.3, 2.3]]), L[2] || [[0, 2.5, .7, 1], c.map(v => v * .5)], L[3] || [[-4.1, 1.2, 1.4, 1], [.35, .45, .62]]] },
  paseo: { x: [-borde + .25, borde - .25], z: [z0 + .25, 5.15], cajas: o.cajas || [], },
  muebles(sombra, baja, t) {
   if (o.tubos !== false) { if (borde > 3) { for (const x of [-4.4, 0, 4.4]) if (!(x === 0 && (id === 9 || id === 10))) prop('sa_tuberia', T(x, 3.02, z0 + .16), HIERRO) } else prop('sa_tuberia', M(T(0, 3.02, z0 + .16), S3(borde / 2.2, 1, 1)), HIERRO) }
   for (const [x, s] of o.cables || [[-2.6, 1], [3, -1.15]]) if (!(Math.abs(x) < 1 && (id === 9 || id === 10))) prop('sa_cables', M(T(x, 3.06, z0 + .2), S3(s, 1, 1)), GOMA);
   o.muebles(sombra, baja, t);
   if (sombra) return;
   for (const s of [-1, 1]) if (o.riel !== false) { const corto = o.riel && K.dentro; prop('sa_riel', M(T(s * (borde - .1), .95, corto ? 1.55 : o.riel || 1), RY(s < 0 ? 0 : PI), S3(1, 1, corto ? .8 : 1)), HIERRO) } // por dentro, sin tapar la puerta
   if (!baja) for (const s of [-1, 1]) prop('sa_telaranas', M(T(s * (borde - .02), 3.5, z0 + .02), S3(-s, 1, 1)));
  },
  cuarto(dentro, t, k) {
   pinta(caja(an, .02, largo, 0), SUELO, T(0, -.01, z0 + largo / 2));
   if (id === 9 || id === 10 || dentro && (id > 10 || MUNDO.huecos(id, 'n').length)) pinta(MUNDO.muro(K, -an / 2, an / 2, ALTO, id > 10 ? [[0, .53, 2.26]] : MUNDO.huecos(id, 'n')), FONDO, T(0, 0, z0)); else pinta(caja(an, ALTO, .02, 0), FONDO, T(0, ALTO / 2, z0 - .01)); // por dentro, el hueco que da a la oficina
   if (dentro) K.taller.lados(LADO, borde, z0, id); else for (const s of [-1, 1]) for (let i = 0; i < tramos; i++) pinta(caja(7.4, ALTO, .02, 0), LADO, M(T(s * (borde + .01), ALTO / 2, z0 + S + i * 7.4), RY(-s * PI / 2)));
   if (HOJAS) pinta(HOJAS, DETALLES.folios(), YO, { corte: .4, tono: [.62, .58, .5] });
   o.cuarto?.(plano, dentro, t, k);
   if (dentro) cierre(LADO, an, largo, z0, id);
  }
 };
}
const aire = K => una('aire', () => K.textura(K.lz(1024, 288, (x, W, H) => { // cristal rojo encendido por detrás, con las letras en claro
 const d = x.createRadialGradient(W * .5, H * .5, 20, W * .5, H * .5, W * .56); d.addColorStop(0, '#c81a0c'); d.addColorStop(.5, '#8a0e06'); d.addColorStop(1, '#2a0302'); x.fillStyle = d; x.fillRect(0, 0, W, H); for (const cx of [W * .27, W * .73]) K.taller.mancha(x, cx, H * .5, 190, '#ff4a2466');
 x.strokeStyle = '#1a0201'; x.lineWidth = 14; x.strokeRect(12, 12, W - 24, H - 24); x.strokeStyle = '#ffd8b066'; x.lineWidth = 4; x.strokeRect(30, 30, W - 60, H - 60);
 x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = "bold 208px 'Arial Narrow','Oswald',Arial,sans-serif"; x.shadowColor = '#ff5a30'; x.shadowBlur = 40; x.fillStyle = '#ffe9cc'; x.save(); x.translate(W / 2, H * .53); x.scale(1.12, 1); x.fillText('ON AIR', 0, 0); x.shadowBlur = 0; x.fillText('ON AIR', 0, 0); x.restore();
 const r = K.dado('onair'); for (let i = 0; i < 46; i++) K.taller.mancha(x, r() * W, r() < .5 ? r() * 40 : H - r() * 40, 10 + r() * 60, '#0a0402bb'); for (let i = 0; i < 500; i++) { x.fillStyle = r() < .6 ? '#0005' : '#fff2'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3) }
 x.strokeStyle = '#0a0302dd'; let px = W - 40, py = 30, a = 2.4; x.lineWidth = 2.4; for (let k = 0; k < 3; k++) { let u = px, v = py, b = a + (k - 1) * .4; x.beginPath(); x.moveTo(u, v); for (let q = 0; q < 12; q++) { u += Math.cos(b) * 16; v += Math.sin(b) * 13; b += (r() - .5) * .7; x.lineTo(u, v) } x.stroke() } // una esquina rajada
})));
const latido = t => calma ? 1.7 : Math.sin(t * .8) * Math.sin(t * 2.7) > .78 ? .25 + .9 * (Math.sin(t * 71) > .2) : 1.7 + .12 * Math.sin(t * 100); // el rótulo zumba y a veces falla

/* los dos monitores del estudio: lo que sale por antena y lo que oye el micrófono. Se repintan unas doce veces por segundo */
const MONITORES = { t: -9 };
function monitores(K, t) {
 const m = MONITORES; if (!m.a) { m.a = K.vivo(400, 280); m.b = K.vivo(400, 280); m.pista = 0 } if (Math.abs(t - m.t) < (K.baja ? .16 : .08)) return m; m.t = t; const c = t % 26, W = 400, H = 280, letra = (x, s, a, b, tam, col, al = 'left') => { x.font = `${tam}px 'VT323',Consolas,monospace`; x.textAlign = al; x.fillStyle = col; x.fillText(s, a, b) }, dd = v => String(Math.floor(v)).padStart(2, '0');
 { const x = m.a.x, corte = c > 19.4 && c < 20 || c < .5, solo = c >= 20 && c < 23.5, d = x.createRadialGradient(W / 2, H * .45, 10, W / 2, H / 2, 260); d.addColorStop(0, solo ? '#3a0c08' : '#2c4438'); d.addColorStop(1, '#020504'); x.globalAlpha = 1; x.fillStyle = d; x.fillRect(0, 0, W, H); // la emisión: cada uno en su silla, y luego uno demasiado cerca
  const k = Math.floor(t / 26) % PANAS.length, q = IMG[solo ? k : Math.floor(c / 4) % PANAS.length]; if (!corte && q?.complete && q.width) { const z = solo ? 5.2 + (c - 20) * .5 : 1.75 + .05 * Math.sin(t), h = H * z, w = h * q.width / q.height, cara = RASGOS[PANAS[solo ? k : Math.floor(c / 4) % PANAS.length].nombre].cara, ox = W / 2 - w * cara[0] + (solo ? (Math.random() - .5) * 7 : Math.sin(t * .7) * 5), oy = H * (solo ? .5 : .36) - h * cara[1]; x.save(); x.filter = solo ? 'grayscale(1) contrast(1.6) sepia(1) hue-rotate(-40deg) saturate(3)' : 'grayscale(1) contrast(1.25) sepia(.6) hue-rotate(75deg)'; x.drawImage(q, ox, oy, w, h); x.restore() }
  if (!calma) for (let i = 0; i < (corte ? 40 : 3); i++) { const y = Math.random() * H, h = 2 + Math.random() * 16; x.drawImage(m.a.c, 0, y, W, h, (Math.random() - .5) * (corte ? 90 : 12), y, W, h) } x.globalAlpha = corte ? .8 : .12; x.drawImage(azar(RUIDO), 0, 0, W, H); x.globalAlpha = 1;
  x.fillStyle = '#000a'; x.fillRect(0, 0, W, 34); x.fillRect(0, H - 34, W, 34); if (t % 1 < .6) { x.fillStyle = '#ff3a22'; x.beginPath(); x.arc(20, 17, 7, 0, 7); x.fill() } letra(x, 'ON AIR', 34, 26, 28, '#ffd8c8'); letra(x, '00:0' + Math.floor(t / 60 % 10) + ':' + dd(t % 60), W - 12, 26, 28, '#c8ffd8', 'right'); letra(x, solo ? '¿SIGUES AHÍ?' : 'LA HORA DE LOS PANAS', 12, H - 10, 26, solo ? '#ff8a70' : '#c8ffd8'); letra(x, solo ? '' : 'OYENTES 1', W - 12, H - 10, 26, '#c8ffd8', 'right'); x.fillStyle = '#0005'; for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1); K.sube(m.a.t, m.a.c) }
 { const x = m.b.x; x.fillStyle = '#04120b'; x.fillRect(0, 0, W, H); x.strokeStyle = '#0f3a22'; x.lineWidth = 1; for (let i = 0; i < W; i += 25) x.strokeRect(i, 44, 25, 130); const habla = Math.max(0, Math.sin(t * .5)) ** 2, voz = i => (Math.sin(i * .21 + t * 13) * .5 + Math.sin(i * .57 - t * 21) * .3 + (Math.random() - .5) * .4) * (.1 + habla * (.4 + .6 * Math.abs(Math.sin(i * .03 + t * 2.2)))); // la onda del micro: hay alguien hablando
  x.strokeStyle = '#8affb4'; x.shadowColor = '#4dff8c'; x.shadowBlur = K.baja ? 0 : 8; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= W; i += 3) x.lineTo(i, 109 + voz(i) * 62); x.stroke(); x.shadowBlur = 0;
  for (const [n, y] of [['IZQ', 192], ['DER', 216]]) { letra(x, n, 12, y + 14, 22, '#7fd098'); const v = Math.min(1, .12 + habla * (.5 + .5 * Math.random())); for (let i = 0; i < 24; i++) { x.fillStyle = i / 24 < v ? i > 19 ? '#ff5a3a' : i > 15 ? '#ffd24a' : '#5dffa0' : '#0c2a1a'; x.fillRect(56 + i * 14, y, 11, 16) } } letra(x, 'CINTA 12', 12, 28, 28, '#c8ffd8'); letra(x, habla > .7 && t % 3 < 1.4 ? 'VOZ SIN IDENTIFICAR' : 'GRABANDO ' + dd(t / 60 % 60) + ':' + dd(t % 60), W - 12, 28, 26, habla > .7 && t % 3 < 1.4 ? '#ff8a70' : '#8affb4', 'right'); letra(x, 'MICRO 3: ABIERTO', 12, 262, 24, t % 2 < 1.3 ? '#8affb4' : '#2c7044'); x.fillStyle = '#0005'; for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1); K.sube(m.b.t, m.b.c) }
 return m;
}
const VERDE = { claro: '#7d7a64', otro: '#76725c', zocalo: null }, PARDO = { claro: '#7c6550', otro: '#725c49', zocalo: null }, GRIS = { claro: '#77756c', otro: '#6e6c65', zocalo: null };
const cascotes = (K, l) => l.forEach(([px, py, s, a = 0]) => { const [x, z] = P(px, py); K.prop('sa_escombros', K.M(K.T(x, 0, z), K.RY(a), K.S3(s, s, s)), PIEDRA) });
const silla = (K, x, z, a) => K.prop('sa_silla', K.M(K.T(x, .22, z), K.RY(a), K.RX(1.52), K.RZ(.06)), VIEJA); // volcada
const caja_ = (K, x, y, z, a = 0, sx = 1, sy = 1) => K.prop('sa_carton', K.M(K.T(x, y, z), K.RY(a), K.S3(sx, sy, 1)), CARTON);

/* 1 · LOS ARCHIVOS */
const archivos = K => sala(K, {
 suelo: { semilla: 'archivos', charcos: [[420, 465, 60], [955, 470, 50], [620, 700, 62, 1], [170, 548, 45, 1], [1185, 540, 65, 1]], rastro: [[600, 430], [575, 480], [545, 550], [490, 670]], apoya: [[-3.3, -.75, .9], [-1.45, -.95, .9], [1.45, -.95, .9], [3.3, -.75, .9], [.15, -.95, .5], [3.55, 1.4, .5]] },
 pared: [101, VERDE], lado: [73, VERDE], hojas: 45, cables: [[-2.4, .8], [.35, .8], [3.6, -.9]],
 pinta(x, r, e, Y, X) { K.taller.mano(x, X(2.42), Y(1.9), .55, .15); K.taller.mano(x, X(-.42), Y(1.2), .5, -.3) },
 cajas: [[-3.3, -.7, .82, .3], [-1.45, -1, .82, .28], [1.45, -1, .82, .28], [3.3, -.7, .82, .3], [.15, -.95, .36, .32], [3.55, 1.3, .4, .42]],
 muebles() {
  const { prop, M, T, RY, S3 } = K;
  prop('sa_estanteria1', M(T(-3.3, 0, -.65), RY(.03)), CHAPA); prop('sa_estanteria2', T(-1.45, 0, -1), CHAPA);
  prop('sa_estanteria1', M(T(1.45, 0, -1), RY(PI), S3(-1, 1, -1)), CHAPA); prop('sa_estanteria2', M(T(3.3, 0, -.65), RY(-.04), S3(1, .97, 1)), CHAPA);
  caja_(K, .15, 0, -.95, .06); silla(K, 3.55, 1.3, -.9);
  cascotes(K, [[95, 500, .5, 1], [40, 590, .55, 2], [1130, 470, .4], [1255, 580, .5, 3]]);
 },
 cuarto(plano) { plano(cartel(K, 'ARCHIVO', 'CENTRAL'), 0, 1.9, -1.288, .65, .85, .04) }
});

/* 3 · DOORS */
const doors = K => { const NEGRO = una('negro', () => K.textura(K.lz(4, 4, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 4, 4) }))); return sala(K, {
 suelo: { semilla: 'doors', charcos: [[590, 488, 58], [215, 438, 50, 1], [325, 458, 40, 1], [1150, 475, 52, 1], [810, 700, 80]], rastro: [[1005, 435], [1060, 490], [1105, 570], [1165, 680]], apoya: [-3.2, -1.6, 0, 1.6, 3.2].map(x => [x, -1.25, .55]) },
 pared: [117, PARDO], lado: [89, PARDO], hojas: 45, niebla: [.006, .009, .016, .02], cables: [[-3.5, .8], [-.5, 1], [.9, 1.1], [3.4, -.8]],
 cajas: [[3.55, 1.3, .4, .42]],
 muebles(sombra, baja, t) {
  const { prop, M, T, RY } = K;
  if (!K.dentro) for (let i = 0; i < 5; i++) { // andando por dentro son puertas de verdad
   const x = -3.2 + i * 1.6, abre = i === 2 ? .13 + .1 * Math.sin(t * .23) ** 3 : i === 4 ? .02 : 0; // la 103 nunca termina de cerrarse
   prop('sa_puerta_cerco', T(x, 0, -1.25), CERCO); prop('sa_puerta_hoja', M(T(x - .44, .01, -1.25), RY(-abre)), VIEJA);
  }
  silla(K, 3.55, 1.3, -.9); cascotes(K, [[100, 470, .55, 1], [40, 570, .5, 2], [1240, 490, .5, 3]]);
 },
 cuarto(plano, dentro) { if (!dentro) for (let i = 0; i < 5; i++) { plano(NEGRO, -3.2 + i * 1.6, 1.12, -1.292, .92, 2.26); plano(placa(K, String(101 + i), 160, 80, '#b89a50', '#120a04'), -3.2 + i * 1.6, 2.55, -1.16, .34, .18, i === 2 ? .12 : 0) } }
}) };

/* 4 · CUARTO DE PIEZAS */
const piezas = K => sala(K, {
 suelo: { semilla: 'piezas', charcos: [[668, 468, 58], [410, 508, 58, 1], [180, 522, 62, 1], [275, 470, 60, 1], [1270, 685, 40, 1]], rastro: [[620, 445], [612, 510], [580, 600], [625, 690]], apoya: [[-3.4, -.85, .6], [-2.55, -.85, .6], [2.55, -.85, .6], [3.4, -.85, .6], [-.7, -.75, .9], [.7, -.75, .9], [3.55, 1.4, .5]] },
 pared: [131, PARDO], lado: [89, PARDO], hojas: 45, cables: [[-3.6, .8], [-.7, .6], [2.1, 1], [3.9, -.7]],
 pinta(x, r, e, Y, X) { K.taller.mano(x, X(2.0), Y(1.95), .6, 0); K.taller.mano(x, X(2.42), Y(1.9), .55, .1); K.taller.mano(x, X(1.78), Y(1.2), .55, -.1) },
 cajas: [[-3.4, -.85, .4, .35], [-2.55, -.85, .4, .35], [2.55, -.85, .4, .35], [3.4, -.85, .4, .35], [0, -.75, 1.3, .42], [3.55, 1.3, .4, .42]],
 muebles(sombra, baja, t) {
  const { prop, M, T, RX, RY, RZ } = K;
  caja_(K, -3.4, 0, -.85, .1); caja_(K, -2.55, 0, -.85, -.05); caja_(K, -2.55, .56, -.85, .06, 1.02, .97); caja_(K, -2.55, 1.105, -.86, -.12, .98, .97);
  caja_(K, 2.55, 0, -.85, .04, 1, .8); caja_(K, 2.55, .455, -.84, -.06, 1.04, .82); caja_(K, 2.56, .92, -.85, .07, 1.06, 1); caja_(K, 3.38, 0, -.85, .06, 1, .84); caja_(K, 3.4, .475, -.86, -.08, 1.02, 1.1);
  prop('sa_mesa_taller', T(0, 0, -.75), VIEJA); prop('sa_piezas', T(0, .851, -.75), CHAPA);
  [-1.3, -.65, 0, .65, 1.3].forEach((x, i) => { const v = Math.sin(t * (.7 + i * .13) + i * 2); prop('sa_brazo_colgado', M(T(x, 2.95, -1.1), RZ(v * .035), RX(v * .02), RY(i * 1.3)), i === 2 ? { tono: [1, .4, .3] } : CHAPA) });
  silla(K, 3.55, 1.3, -.9); cascotes(K, [[120, 460, .5, 1], [90, 490, .4, 2], [1130, 478, .45, 3], [1210, 500, .4]]);
 }
});

/* 6 · SMOKE FACTORY */
const fabrica = K => sala(K, {
 suelo: { semilla: 'fabrica', charcos: [[560, 520, 66, 1], [205, 580, 68, 1], [1020, 465, 58]], rastro: [[385, 475], [345, 545], [300, 610], [250, 685]], apoya: [[-3.3, -.6, 1.05], [3.3, -.6, 1.05], [-1.6, -.85, .9], [1.6, -.85, .9], ...[-2.35, -.5, .5, 2.35].map(x => [x, -1.1, .35])] },
 pared: [147, GRIS], lado: [105, GRIS], hojas: 14, riel: false, cables: [[-4, .7], [-2.9, -.8], [2.6, .9]], fuerza: 15,
 niebla: [.042, .024, .013, .06],
 bruma: { ancho: 5.2, color: [.2, .125, .075], puffs: Array.from({ length: 15 }, (_, i) => [i * 1.7, .5 + (i * .37 % 1) * 2.2, -.9 + (i * .61 % 1) * 4.4, 1.3 + (i * .29 % 1) * 1.1, .3, (i % 2 ? 1 : -1) * (.08 + (i % 4) * .03)]) },
 luces: (c, k, dentro, t) => { const v = .8 + .2 * Math.sin(t * 7) * Math.sin(t * 2.3); return [[[2.3, 2.8, .8, 1], c.map(q => q * 6)], null, [[-1.6, 1.1, -.1, v], [.1, 1.1, .42]], [[1.6, 1.1, -.1, 1.8 - v], [.1, 1.1, .42]]] },
 cajas: [[-3.3, -.6, .7, .7], [3.3, -.6, .7, .7], [-1.6, -.85, .62, .4], [1.6, -.85, .62, .4], [-.5, -1.1, .19, .19], [.5, -1.1, .19, .19], [-3.7, 1.3, .4, .42]],
 muebles() {
  const { prop, M, T, RY, S3 } = K;
  prop('sa_caldera', M(T(-3.3, 0, -.6), RY(.35)), CALDERA); prop('sa_caldera', M(T(3.3, 0, -.6), RY(-.35)), CALDERA);
  for (const x of [-1.53, 1.53]) prop('sa_maquina', M(T(x, 0, -.85), S3(x < 0 ? -1 : 1, 1, 1)), CHAPA);
  for (const x of [-2.5, -.42, .42, 2.5]) prop('sa_bajante', T(x, 1.8, -1.1), CHAPA);
  silla(K, -3.7, 1.3, .8); cascotes(K, [[60, 470, .5, 1], [1150, 480, .5, 2], [1240, 470, .45]]);
 },
 cuarto(plano, dentro, t) { plano(tele(K, ['PRESION  ALTA', 'HUMO  97 %', 'SALIDA  CERRADA']), -1.53, 1.02, -.488, .72, .47, 0, { emite: 1.5 }); plano(tele(K, ['TURNO  NOCHE', 'OPERARIOS  5', 'SALIERON  0']), 1.53, 1.02, -.488, .72, .47, 0, { emite: 1.5 }) }
});

/* 7 · RUINAS */
const ruinas = K => sala(K, {
 suelo: { semilla: 'ruinas', charcos: [[535, 620, 78], [315, 680, 76, 1], [1060, 582, 80, 1]], rastro: [[440, 495], [385, 560], [330, 620], [320, 680]], apoya: [[-3.3, -.8, .7], [-1.7, -.8, .7], [1.6, -.8, .7], [3.2, -.8, .7], [.1, -.4, .8], [-2.4, -.3, .8, '90'], [1.1, -.2, .8, '90'], [2.5, -.3, .8, '90'], [-.8, -.2, .7, '90']] },
 pared: [163, GRIS], lado: [105, GRIS], hojas: 14, niebla: [.012, .015, .02, .022], cables: [[-3.7, .7], [-2.7, .7], [-1.4, .7], [1.4, .7], [3.4, -.8]],
 bruma: { ancho: 5, chata: .5, color: [.075, .085, .1], puffs: Array.from({ length: 8 }, (_, i) => [i * 2.3, .35, -.5 + (i * .61 % 1) * 3, 1.4, .2, (i % 2 ? 1 : -1) * .07]) },
 pinta(x, r, e, Y, X) {
  for (const [a, b] of [[-2.75, 2.05], [-2.35, 1.7], [-1.32, 1.85]]) K.taller.mano(x, X(a), Y(b), .58, (a + 2) * .2);
  for (const [cx, cy, w, h, g] of [[-.6, 2.4, 1.15, .85, -.28], [.5, 1.7, 1.1, .8, 0]]) { // boquetes: ladrillo a la vista y, dentro, nada
   x.save(); x.translate(X(cx), Y(cy)); x.rotate(g);
   const forma = k => { x.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 2 * PI, c = Math.cos(a), s = Math.sin(a), R = k * (1 + .1 * Math.sin(a * 5 + cx) + .07 * Math.sin(a * 11)); x.lineTo(Math.sign(c) * Math.abs(c) ** .55 * w / 2 * e * R, Math.sign(s) * Math.abs(s) ** .55 * h / 2 * e * R) } };
   x.save(); forma(1.12); x.clip(); x.fillStyle = '#1c1612'; x.fillRect(-400, -300, 800, 600); for (let j = -12; j < 12; j++) for (let i = -9; i < 9; i++) { const v = r() * 26; x.fillStyle = `rgb(${72 + v},${42 + v * .6},${32 + v * .4})`; x.fillRect(i * 46 + (j % 2 ? 23 : 0), j * 19, 42, 15) } x.restore();
   x.shadowColor = '#000'; x.shadowBlur = 16; x.fillStyle = '#010101'; forma(.84); x.fill(); x.restore();
  }
 },
 cajas: [[-3.3, -.8, .36, .36], [-1.7, -.8, .36, .36], [1.6, -.8, .36, .36], [3.2, -.8, .36, .36], [.1, -.4, .85, .4], [-2.5, -.35, .75, .3], [2.4, -.35, .75, .3], [3.55, 1.3, .4, .42]],
 muebles() {
  const { prop, M, T, RY, RZ, S3 } = K;
  prop('sa_columna_alta', M(T(-3.3, 0, -.7), S3(1, 1.1, 1)), PIEDRA); prop('sa_columna_media', T(-1.7, 0, -.8), PIEDRA); prop('sa_columna_alta', M(T(1.6, 0, -.8), RY(2), S3(1, .88, 1)), PIEDRA); prop('sa_columna_baja', T(3.2, 0, -.8), PIEDRA);
  prop('sa_fuste_caido', M(T(.1, 0, -.4), RY(.25)), PIEDRA); prop('sa_tablones', M(T(.5, 1.7, -1.27), RZ(.04)), VIEJA);
  for (const [x, z, s, a] of [[-3.9, -.1, .9, .4], [-3.0, .05, .8, 2.9], [-2.3, -.35, 1, .1], [-1.2, -.1, .85, 3.3], [-.4, .1, .7, .3], [.75, .05, .75, 2.8], [2.35, -.3, 1, .2], [3.7, -.2, .9, 3]]) prop('sa_escombros', M(T(x, 0, z), RY(a), S3(s, s, s)), PIEDRA);
  cascotes(K, [[985, 532, .24, 1], [1005, 655, .22, 2], [1118, 620, .2, 3], [1240, 632, .24], [60, 505, .5, 1], [175, 525, .22, 4], [728, 675, .13, 1], [40, 598, .2, 2]]);
  silla(K, 3.55, 1.3, -.9);
 }
});

/* 8 · ESTUDIO */
const estudio = K => sala(K, {
 suelo: { semilla: 'estudio', charcos: [[262, 457, 52, 1], [500, 680, 78, 1], [30, 685, 60], [1165, 470, 66, 1]], rastro: [[665, 435], [640, 510], [650, 570], [600, 650]], apoya: [[-2.4, -.7, .9], [-1.9, -.7, .7], [1.5, -.6, .45], [2.4, -.5, .5], [3.3, -.6, .45], [-3.7, 1.4, .5]] },
 pared: [179, PARDO], lado: [89, PARDO], hojas: 45, fuerza: 11, cables: [[-3.6, .7], [-1.7, .8], [2.9, .6], [3.9, -.7]],
 luces: (c, k, dentro, t) => { const v = t % 9 < .4 && !dentro ? .4 : 1; return [[[1.5, 1.95, .35, v], [5.2, 4.7, 3.9]], null, [[-2.4, 1.2, .1, .85 + .15 * Math.sin(t * 11)], [.12, .9, .38]], [[3.3, 1.95, .35, 1], [4.2, 3.8, 3.1]]] },
 cajas: [[-2.4, -.7, .86, .42], [1.5, -.55, .3, .3], [2.4, -.4, .36, .5], [3.3, -.55, .3, .3], [-3.7, 1.3, .4, .42]],
 muebles(sombra) {
  const { prop, M, T, RY, S3 } = K;
  prop('sa_mesa_taller', M(T(-2.4, 0, -.7), S3(.655, 1, 1)), VIEJA);
  prop('of_monitor', M(T(-2.78, 1.225, -.42), RY(.12), S3(1.3, 1.3, 1.3)), CHAPA); prop('of_monitor', M(T(-2.04, 1.165, -.42), RY(-.06), S3(1.06, 1.06, 1.06)), CHAPA);
  prop('sa_foco_estudio', M(T(1.5, 0, -.55), RY(-.12))); prop('sa_foco_estudio', M(T(3.3, 0, -.55), RY(-.38))); prop('sa_camara_tv', M(T(2.4, 0, -.45), RY(-.22)), CHAPA);
  silla(K, -3.7, 1.3, .8); cascotes(K, [[60, 470, .4, 1], [1200, 510, .35, 2], [1130, 430, .4]]);
  if (sombra) return;
  for (let i = 0; i < 17; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) prop('of_espuma', M(T(-4 + i * .5, 1 + j * .5, -1.24), S3(.575, .575, .8)), { tono: [.3, .32, .38] });
 },
 cuarto(plano, dentro, t) {
  const { pinta, caja, M, T, RY, TX } = K, AIRE = aire(K);
  plano(TX.metal, 0, 2.55, -1.17, 1.28, .42); pinta(caja(1.2, .34, .08, 0), AIRE, T(0, 2.55, -1.14), { emite: latido(t) }); const Q = monitores(K, t);
  const pan = (x, y, a, s, tx) => pinta(caja(.39 * s, .27 * s, .004, 0), tx, M(T(x, y, -.42), RY(a), T(0, 0, .012)), { emite: 1.4 });
  pan(-2.78, 1.17, .12, 1.3, Q.a.t); pan(-2.04, 1.11, -.06, 1.06, Q.b.t);
  for (const [x, a] of [[1.5, -.12], [3.3, -.38]]) pinta(caja(.46, .31, .01, 0), TX.blanco, M(T(x, 1.95, -.55), RY(a), T(0, 0, .135)), { tono: [1, .93, .8], emite: 3 });
 }
});

/* 9 y 10 · ESCALERAS */
const escaleras = oeste => K => { const m = oeste ? 1 : -1; return sala(K, {
 suelo: { semilla: oeste ? 'oeste' : 'este', charcos: oeste ? [[205, 680, 95], [695, 522, 52, 1], [40, 590, 58, 1], [255, 455, 48, 1]] : [[1010, 660, 80], [560, 540, 60, 1], [1210, 590, 58, 1]], rastro: oeste ? [[485, 518], [420, 570], [370, 610], [270, 660]] : [[760, 518], [830, 560], [905, 600], [985, 650]], apoya: [[-3.2, -.8, .6], [3.2, -.8, .6], [-1.1, .85, .5], [-.4, .85, .5], [.4, .85, .5], [1.1, .85, .5], [-1.55, .9, .3], [1.55, .9, .3]] },
 pared: oeste ? [193, VERDE] : [211, PARDO], lado: oeste ? [73, VERDE] : [89, PARDO], hojas: 14, niebla: oeste ? [.008, .012, .016, .018] : undefined, cables: [[-2.9, 1.1], [.1, .8], [3.2, -.8]],
 pinta(x, r, e, Y, X) { K.taller.mano(x, X(-2.62), Y(1.85), .55, .1); K.taller.mano(x, X(2.7), Y(1.2), .55, -.1); if (!oeste) K.taller.mano(x, X(2.2), Y(1.6), .5, .3) },
 cajas: [[-1.55, -.1, .04, 1.12], [1.55, -.1, .04, 1.12], [-3.2, -.8, .4, .35], [3.2, -.8, .4, .35], [m * 3.6, 1.3, .4, .42]],
 muebles() {
  const { prop, T } = K;
  prop('sa_escalones', K.YO, { tono: oeste ? [.36, .38, .4] : [.42, .37, .32] }); prop('sa_barandilla', K.YO, oeste ? CHAPA : HIERRO);
  caja_(K, -3.2, 0, -.8, -.12); caja_(K, 3.2, 0, -.8, .1); silla(K, m * 3.6, 1.3, m * -.9);
  cascotes(K, [[100, 465, .5, 1], [150, 500, .3, 2], [1190, 480, .45, 3], [50, 560, .25]]);
 },
 cuarto(plano, dentro) { const c = cartel(K, 'PANAS', oeste ? 'OESTE' : 'ESTE'); plano(c, -2.9, 2.1, -1.288, .65, .85, .06); plano(c, 2.9, 2.1, -1.288, .65, .85, -.06); if (!dentro) { // desde la cámara: el mismo hueco, y detrás otro tramo que sube y se pierde a oscuras
   const { pinta, caja, prop, TX, T, M, S3 } = K, hondo = { tono: [.13, .13, .12] }; plano(placa(K, 'PLANTA 2', 512, 110), 1.28, 2.95, -1.28, .84, .19, .015);
   const marco = { tono: oeste ? [.95, 1, 1] : [1, .9, .78], emite: .05 }; for (const s of [-1, 1]) pinta(caja(.13, 2.36, .1, 1.2), TX.pared, T(s * .765, 3.2, -1.25), marco); pinta(caja(1.4, .02, 1.2, 1.2), TX.techo, T(0, 2.035, -1.9), { tono: [.16, .16, .15] }); // marco y rellano
   prop('sa_escalones', M(T(0, 2.04, -3.3), S3(.44, 1, 1)), { tono: oeste ? [.17, .18, .19] : [.2, .175, .15] });
   for (const s of [-1, 1]) pinta(caja(.02, 4.2, 5, 1.2), TX.pared, T(s * .72, 4.1, -3.8), hondo); pinta(caja(1.46, 4.2, .02, 1.2), TX.pared, T(0, 6.1, -6.2), { tono: [.03, .03, .03] }); return;
  }
  const { pinta, caja, TX, T, M, RY } = K, op = { tono: [.5, .48, .44] }, H = 4.95, y = (3.78 + H) / 2, h = H - 3.78; plano(placa(K, 'PLANTA 2', 512, 110), 0, 4.62, -1.2, 1.1, .24, .01); // el hueco de la escalera sigue por encima del techo
  for (const s of [-1, 1]) { pinta(caja(.02, h, 2.6, 1.2), TX.pared, T(s * 1.66, y, 0), op); pinta(caja(.96, h, .02, 1.2), TX.pared, T(s * 1.18, y, -1.3), op) } pinta(caja(1.4, H - 4.34, .02, 1.2), TX.pared, T(0, (H + 4.34) / 2, -1.3), op); pinta(caja(3.34, h, .02, 1.2), TX.pared, T(0, y, 1.3), op); pinta(caja(3.34, .02, 2.62, 1.2), TX.techo, T(0, H, 0)) }
}) };

/* 11 y 12 · PUERTAS DE LA OFICINA */
const pasillo = oeste => K0 => { const K = Object.create(K0, { id0: { value: oeste ? 11 : 12 } }); const m = oeste ? 1 : -1, F = (px, py) => { const [x, z] = P(px, py); return [x * m, z] };
 const CAJAS = [[...F(442, 352), .12], [...F(405, 396), -.1], [...F(930, 460), .08]].map(([x, z, a]) => [Math.sign(x) * 2.05, z, a]);
 return sala(K, {
 an: 5.4, borde: 2.5, z0: -6, colgada: [0, 3.62, -.2], riel: 2.6,
 suelo: { q: .8, semilla: oeste ? 'pasilloO' : 'pasilloE', charcos: oeste ? [[455, 437, 62], [345, 567, 62, 1], [800, 590, 80, 1], [745, 640, 76, 1]] : [[820, 437, 62], [930, 580, 70, 1], [470, 620, 90]], rastro: oeste ? [[790, 435], [785, 510], [805, 590], [800, 690]] : [[560, 400], [540, 480], [500, 560], [470, 640]], apoya: [...CAJAS.map(([x, z]) => [x, z, .5]), [m * 2, 2.1, .5], ...[-.7, -2.7, -4.7].flatMap(z => [[-2.5, z, .6], [2.5, z, .6]])] },
 pared: oeste ? [227, VERDE] : [241, PARDO], lado: oeste ? [73, VERDE] : [89, PARDO], hojas: 45, niebla: oeste ? [.012, .006, .004, .02] : [.006, .009, .016, .024], cables: [[-1.9, .8], [-1.1, .7], [1.7, -.8]],
 luces: (c, k, dentro, t) => { const v = Math.sin(t * .83) * Math.sin(t * 2.9) > .72 ? .35 : 1; return [[[0, 2.7, -3.6, v], c.map(q => q * 11)], null, [[0, 1.6, 2.6, 1], c.map(q => q * .7)], [[0, 2.3, -5.2, 1], [1.1, .1, .06]]] },
 cajas: [...CAJAS.map(([x, z]) => [x, z, .3, .28]), [m * 2, 2.1, .4, .42]],
 muebles(sombra, baja, t) {
  const { prop, M, T, RX, RY, RZ, S3 } = K;
  for (const s of [-1, 1]) for (const z of [-.7, -2.7, -4.7]) { if (K.dentro && MUNDO.PUERTAS[K.id0].some(q => q[1] * s > 0 && Math.abs(q[2] - z) < .1 && Math.abs(q[1]) > 2)) continue; /* esas son de verdad: por ahí se sale */ const B = M(T(s * 2.46, 0, z), RY(-s * PI / 2)); prop('sa_puerta_cerco', B, CERCO); prop('sa_puerta_hoja', M(B, T(-.44, .01, 0)), { tono: [.34, .3, .28] }) }
  const D = M(T(0, 0, -5.93), S3(1.22, 1.1, 1)); if (!K.dentro) { prop('of_marco_puerta', D, CHAPA); prop('of_puerta_fondo', M(D, T(-.42, 0, 0)), { tono: [.45, .42, .38] }) }
  for (const [x, z, a] of CAJAS) caja_(K, x, 0, z, a, .72, .78);
  silla(K, m * 2, 2.1, m * -.7); cascotes(K, [[230, 510, .3, 1], [1090, 610, .28, 2], [350, 445, .3, 3], [880, 450, .25]].map(([px, ...q]) => [oeste ? px : 1280 - px, ...q]));
  prop('sa_lampara', M(T(0, 3.5, -3.6), RZ(Math.sin(t * .8 + 1) * .05)), sombra ? undefined : { emite: .1 });
 },
 cuarto(plano, dentro) {
  const c = cartel(K, 'PANAS', 'PASILLO'); plano(c, -1.75, 1.7, -5.988, .5, .66, -.09); plano(c, 1.75, 1.7, -5.988, .5, .66, .09);
  plano(placa(K, dentro ? 'OFICINA' : oeste ? 'PUERTA OESTE' : 'PUERTA ESTE', 512, 130), 0, 2.6, -5.8, 1.15, .29, .01);
  K.pinta(K.caja(.09, .11, .09, 0), K.TX.blanco, K.T(0, 2.78, -3.6), { tono: [1, .85, .65], emite: 4 });
 }
}) };

/* 5 · CEMENTERIO: al aire libre, con la luna detrás */
function cementerio(K) {
 const { M, T, RX, RY, RZ, S3, caja, malla, textura, lz, dado, pinta, prop, TX, YO } = K, { mancha, charco, horma } = K.taller, q = K.baja ? .4 : .75;
 const TUMBAS = [[-3.5, -.2], [-2.3, -.9], [-1.1, -.3], [.2, -1.3], [1.3, -.5], [2.5, -1.1], [3.6, -.1], [-3.0, -2.4], [.9, -2.8], [3.1, -2.6]].map(([x, z], i) => [x, z, i % 3 + 1, .9 + (i * .37 % 1) * .22, (i * .61 % 1 - .5) * .2, (i * .43 % 1 - .5) * .24]);
 const an = 18, z0 = -5, z1 = 8, e = 110, W = an * e, H = (z1 - z0) * e;
 const alto = (x, z) => { const f = Math.min(1, Math.max(0, Math.hypot(Math.abs(x) - 7.45, z - 2.65) - 1.2) / 1.4, Math.max(0, Math.max(Math.abs(x) - 3.4, .2 - z) / 2.2)); return (Math.sin(x * 1.3 + z) * .05 + Math.sin(z * 2.1 - x * .7) * .045 + Math.sin(x * 4.1) * Math.sin(z * 3.7) * .02) * f - .004 };
 const TIERRA = textura(lz(W * q | 0, H * q | 0, x => {
  x.scale(q, q); const r = dado('tierra'), X = v => (v + an / 2) * e, Z = v => (v - z0) * e;
  x.drawImage(horma(263, '#6e5f49'), 0, 0, W, H); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#c8b89c'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 260; i++) mancha(x, r() * W, r() * H, 14 + r() * 100, ['#1a130b77', '#5a4a3044', '#26301a66', '#0e0a0688'][i % 4]);
  for (let i = 0; i < 5200; i++) { const px = r() * W, py = r() * H, l = 3 + r() * 9; x.strokeStyle = ['#4a5030', '#2a3018', '#6a6242', '#1a140c'][i % 4] + 'aa'; x.lineWidth = .7 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - .5) * l, py - l); x.stroke() }
  for (let i = 0; i < 900; i++) { const px = r() * W, py = r() * H, R = .8 + r() * r() * 5; x.fillStyle = '#0c0906aa'; x.beginPath(); x.arc(px + 1, py + 1, R, 0, 7); x.fill(); x.fillStyle = r() < .5 ? '#6a6456' : '#4a4436'; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill() }
  for (const [px, py, a, c] of [[550, 515, 56, 0], [415, 440, 30, 1], [580, 470, 48, 1], [735, 450, 32, 1], [862, 552, 58, 1]]) { const [u, v] = P(px, py), R = a / 640 * .6 * (7 - v); charco(x, r, X(u), Z(v), R * e, R * .45 * e, c ? '#0a0a0c' : '#3c0605', c ? '#1a140c' : '#1c0302') }
  const tr = [[438, 478], [440, 530], [385, 590], [325, 690]].map(([a, b]) => P(a, b)).map(([a, b]) => [X(a), Z(b)]); arrastre(x, r, tr);
  for (const [a, b] of TUMBAS) { x.save(); x.translate(X(a), Z(b + .75)); x.scale(.5, 1); mancha(x, 0, 0, 100, '#120c07ee'); mancha(x, 0, 0, 70, '#0a0603cc'); x.restore(); mancha(x, X(a), Z(b), 62, '#000000d0') } // tierra removida delante de cada una
  for (const a of [-3.9, 3.7]) mancha(x, X(a), Z(-2), 70, '#000000c0');
 }));
 const SUELO = (() => { const v = [], ix = [], A = 60, B = 44; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const x = (i / A - .5) * an, z = z0 + j / B * (z1 - z0), y = alto(x, z), nx = alto(x - .1, z) - alto(x + .1, z), nz = alto(x, z - .1) - alto(x, z + .1), l = Math.hypot(nx, .2, nz); v.push(x, y, z, nx / l, .2 / l, nz / l, i / A, j / B) } for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; ix.push(a, b, a + 1, a + 1, b, b + 1) } return malla(v, ix) })();
 const CIELO = textura(lz(1024, 512, x => { const r = dado('cielo'), d = x.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#0c1018'); d.addColorStop(.6, '#1b2430'); d.addColorStop(1, '#2a3440'); x.fillStyle = d; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 170; i++) { x.save(); x.translate(r() * 1024, r() * 420); x.scale(3.4, 1); mancha(x, 0, 0, 14 + r() * 56, i % 3 ? '#05070b66' : '#3a465433'); x.restore() } for (let i = 0; i < 90; i++) { x.fillStyle = '#c8d4e8' + ['55', '88', '33'][i % 3]; x.fillRect(r() * 1024, r() * 260, 1.4, 1.4) } }));
 const LUNA = textura(lz(256, 256, x => { const r = dado('luna'); x.beginPath(); x.arc(128, 128, 125, 0, 7); x.clip(); x.fillStyle = '#e4e4d8'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) mancha(x, r() * 256, r() * 256, 8 + r() * r() * 60, i % 3 ? '#8a8c8855' : '#ffffff44'); const d = x.createRadialGradient(110, 110, 60, 128, 128, 130); d.addColorStop(0, '#0000'); d.addColorStop(1, '#1a203088'); x.fillStyle = d; x.fillRect(0, 0, 256, 256) }));
 const RIP = textura(lz(256, 160, x => { x.fillStyle = '#0b0a08'; x.textAlign = 'center'; x.font = `bold 74px ${MAQUINA}`; x.fillText('R.I.P', 128, 74); x.font = `30px ${MAQUINA}`; x.fillText('12 AM', 128, 124); x.fillRect(70, 138, 116, 4) }));
 const r = dado('matas'), MATAS = Array.from({ length: 54 }, () => { let x, z; do { x = (r() - .5) * 12; z = -3.4 + r() * 8 } while (Math.abs(x) < 2.9 && z > .5); return [x, z, r() * 6.3, .6 + r() * .9] });
 const VERJAS = Array.from({ length: 6 }, (_, i) => [-6.25 + i * 2.5, -3.6, 0]), ALREDEDOR = [...[-1, 1].flatMap(s => [0, 1, 3].map(i => [s * 7.5, -2.35 + i * 2.5, PI / 2])), ...[0, 1, 2].map(i => [-7.5 + 8.2 / 3 * (i + .5), 6.2, 0, 8.2 / 7.5]), ...[0, 1].map(i => [2.9 + 2.3 * (i + .5), 6.2, 0, .92])]; // por delante, la verja muere a los dos lados del panteón (x de 0,7 a 2,9)
 /* el panteón: la rejilla del conducto hace de entrada. [x, y, z, ancho, alto, fondo] */
 const PANTEON = [[1.145, .8, 6.5, .47, 1.6, .6], [2.455, .8, 6.5, .47, 1.6, .6], [1.8, 1.225, 6.5, .84, .75, .6], ...[.86, 2.74].flatMap(x => [[x, .8, 6.3, .26, 1.36, .36], [x, .07, 6.28, .36, .14, .46], [x, 1.53, 6.28, .36, .12, .46]]), [1.8, 1.67, 6.42, 2.36, .16, .8]];
 const SILLAR = textura(lz(512 * q | 0, 512 * q | 0, x => { x.scale(q, q); const r = dado('panteon'); x.drawImage(horma(263, '#6e5f49'), 0, 0, 512, 512); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#9a9ca0'; x.fillRect(0, 0, 512, 512); x.globalCompositeOperation = 'source-over';
  for (let j = 0; j < 4; j++) { const y = j * 128, d = j % 2 * 128; x.fillStyle = '#0b0c0ccc'; x.fillRect(0, y, 512, 5); x.fillStyle = '#a8aca433'; x.fillRect(0, y + 5, 512, 2); for (const u of [d, d + 256]) { x.fillStyle = '#0b0c0ccc'; x.fillRect(u, y, 5, 128) } }
  for (let i = 0; i < 46; i++) mancha(x, r() * 512, r() * 512, 12 + r() * 60, ['#1a2412aa', '#0c0e0a99', '#39452a77'][i % 3]); // musgo y humedad
  for (let i = 0; i < 26; i++) { const u = r() * 512, v = r() * 300, l = 60 + r() * 200, d = x.createLinearGradient(0, v, 0, v + l); d.addColorStop(0, '#0a0b08aa'); d.addColorStop(1, '#0a0b0800'); x.fillStyle = d; x.fillRect(u, v, 2 + r() * 7, l) } }));
 const EPITAFIO = textura(lz(512, 160, x => { x.textAlign = 'center'; for (const [c, d] of [['#8d938b', 0]]) { x.fillStyle = x.strokeStyle = c; x.font = `bold 62px ${MAQUINA}`; x.fillText('DESCANSEN', 256 + d, 66 + d); x.font = `bold 46px ${MAQUINA}`; x.fillText('EN PAZ', 256 + d, 122 + d); x.lineWidth = 4; x.beginPath(); x.moveTo(90 + d, 144 + d); x.lineTo(422 + d, 144 + d); x.stroke() } }));
 const FRONTON = (() => { const a = 1.18, h = .5, d = .4, l = Math.hypot(a, h), v = [], ix = [], cara = (ps, n) => { const b = v.length / 8; for (const [x, y, z] of ps) v.push(x, y, z, ...n, n[2] ? x / 1.6 : z / 1.6, y / 1.6); for (let i = 2; i < ps.length; i++) ix.push(b, b + i - 1, b + i) }; // el tejadillo a dos aguas
  cara([[-a, 0, d], [a, 0, d], [0, h, d]], [0, 0, 1]); cara([[a, 0, -d], [-a, 0, -d], [0, h, -d]], [0, 0, -1]); cara([[a, 0, d], [a, 0, -d], [0, h, -d], [0, h, d]], [h / l, a / l, 0]); cara([[-a, 0, -d], [-a, 0, d], [0, h, d], [0, h, -d]], [-h / l, a / l, 0]); return malla(v, ix) })();
 const BOVEDA = (() => { const v = [], ix = []; for (let i = 0; i <= 48; i++) for (const y of [-2, 16]) { const a = i / 48 * 2 * PI; v.push(Math.sin(a) * 17, y, -Math.cos(a) * 17, -Math.sin(a), 0, Math.cos(a), 1 - Math.abs(i / 24 - 1), y < 0 ? 1 : 0) } for (let i = 0; i < 96; i += 2) ix.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); return malla(v, ix) })(); // cielo redondo, sin esquinas
 const LEJOS = textura(lz(4, 4, x => { x.fillStyle = '#25211b'; x.fillRect(0, 0, 4, 4) }));
 const LETRAS = [[.55, .85], [.62, 1.05], [.5, .9]];
 return {
  materiales: [[TIERRA, [[.03, 5, 0, 0], .05]], [RIP, [[.05, 6, 0, 0], 0]], [SILLAR, [[.04, 5, 0, 0], .05]], [EPITAFIO, [[.05, 6, 0, 0], 0]], [CIELO, [[0, 1, 0, 0], 0]], [LEJOS, [[0, 1, 0, 0], 0]]], nitidas: [TIERRA],
  foco: { de: [3.4, 8.2, -9], a: [0, 0, .6], abre: 34, cerca: 3, lejos: 26 },
  niebla: [.012, .018, .029, .024], aire: [.0035, 2.6, 1], alto: 5, relleno: .5, get cine() { return K.dentro === false ? {} : { expo: .62, sombras: [.72, .9, 1.2], luces: [.94, 1, 1.1], sat: .7 } },
  bruma: { ancho: 7, chata: .42, color: [.12, .15, .2], puffs: Array.from({ length: 16 }, (_, i) => [i * 2.9, .28 + (i % 3) * .1, -3.2 + (i * .61 % 1) * 6.2, 1.5 + (i * .29 % 1), .15, (i % 2 ? 1 : .6) * .11]) },
  luces: (b, c) => [[[...b, 1], c.map(v => v * 420)], [[-3.2, 4.4, 4.2, 1], [6.4, 7.4, 9.6]], [[2.4, 3.4, 6.4, 1], [6.5, 7.2, 9]], [[-2.4, 2.2, -2.4, 1], [.8, 1.1, 1.7]], [[3.2, 2.2, -1.6, 1], [.8, 1.1, 1.7]]],
  paseo: { x: [-6.8, 6.8], z: [-3.3, 5.7], cajas: [...TUMBAS.map(([x, z]) => [x, z, .38, .2]), ...[-7.5, 7.5].flatMap(x => [1.7, 3.6].map(z => [x, z, .36, .36])), [-3.9, -2, .2, .2], [3.7, -2, .2, .2]] },
  muebles(sombra, baja) {
   for (const [x, z, n, s, g, tuerce] of TUMBAS) prop('sa_lapida' + n, M(T(x, -.02, z), RY(tuerce), RZ(g), RX(-Math.abs(g) * .5), S3(s, s, s)), PIEDRA);
   for (const [x, z, a, s] of [[-3.9, -2, .3, 1.22], [3.7, -2, 2.6, 1.16]]) prop('sa_arbol', M(T(x, -.03, z), RY(a), S3(s, s, s)), { tono: [.42, .4, .4] });
   for (const [x, z, a] of VERJAS) prop('sa_verja', M(T(x, 0, z), RY(a)), HIERRO);
   cascotes(K, [[105, 500, .3, 1], [40, 600, .34, 2], [1090, 455, .35, 3], [1190, 510, .25], [1230, 588, .16, 1]]);
   for (const [x, z, a, s] of baja ? MATAS.slice(0, 18) : MATAS) prop('sa_hierba', M(T(x, alto(x, z), z), RY(a), S3(s, s, s)), { tono: [.62, .66, .5] });
  },
  cuarto(dentro) {
   pinta(BOVEDA, CIELO, YO, { tono: [.02, .02, .02], emite: 4200 }); pinta(caja(40, .02, 40, 0), LEJOS, T(0, -.12, 0)); pinta(SUELO, TIERRA, YO);
   pinta(caja(1.25, 1.25, .001, 0), LUNA, M(T(1.62, 2.75, -8.4), RX(-.2)), { emite: 1.7, corte: .5 });
   for (const [x, z, n, s, g, tuerce] of TUMBAS) { const [w, h] = LETRAS[n - 1]; if (n !== 3 && K.baja && !K.ojo) pinta(caja(w * .82, w * .5, .014, 0), RIP, M(T(x, -.02, z), RY(tuerce), RZ(g), RX(-Math.abs(g) * .5), S3(s, s, s), T(0, h * .58, .08)), { corte: .5 }) }
   if (dentro) for (const s of [-1, 1]) for (const z of [1.7, 3.6]) prop('sa_columna_baja', M(T(s * 7.5, -.02, z), RY(z)), PIEDRA); // los pilares de cada puerta
   if (dentro) for (const [x, z, a, s = 1] of ALREDEDOR) prop('sa_verja', M(T(x, 0, z), RY(a), S3(s, 1, 1)), HIERRO);
   if (dentro) { const t = { tono: [.62, .66, .7] }; for (const [x, y, z, w, h, d] of PANTEON) pinta(caja(w, h, d, 1.6), SILLAR, T(x, y, z), t); pinta(FRONTON, SILLAR, T(1.8, 1.75, 6.42), t);
    pinta(caja(.92, .29, .03, 0), EPITAFIO, M(T(1.8, 1.25, 6.212), RY(PI)), { corte: .4, tono: [.42, .44, .44] });
    for (const [x, a, s] of [[.62, .4, 1.3], [1.16, 2, .9], [2.5, 4, 1], [2.98, 1, 1.4]]) prop('sa_hierba', M(T(x, 0, 6.02), RY(a), S3(s, s, s)), { tono: [.62, .66, .5] }) }
  }
 };
}
SALAS3D.comunes = { una, arrastre, cartel, placa, aire, latido };
Object.assign(SALAS3D, { 1: archivos, 3: doors, 4: piezas, 5: cementerio, 6: fabrica, 7: ruinas, 8: estudio, 9: escaleras(true), 10: escaleras(false), 11: pasillo(true), 12: pasillo(false) });
})();
