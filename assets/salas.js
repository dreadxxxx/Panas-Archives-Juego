/* ===== SALAS 3D DE VERDAD =====
 Las que se ven por las cámaras y ya no son una foto. Cada una recibe las herramientas del motor (K) y devuelve
 cómo pintarse. Los muebles salen de tools/modelar_salas.py. Metros: x derecha, y arriba, z hacia la cámara,
 que está en (0, 2.25, 7). Aquí está Clase y lo que comparten todas; las demás, en salas_resto.js. */
window.SALAS3D = (() => {
const TIZA = "'Kalam','Segoe Print',cursive", MAQUINA = "'Special Elite',monospace";
const lista = { ya: false }; // hasta que las letras no estén cargadas no se pinta la pizarra
Promise.race([Promise.all([`700 40px Kalam`, `400 40px Kalam`, `40px 'Special Elite'`].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 4000))]).catch(() => {}).finally(() => { lista.ya = true });

/* pinceles y formas que comparten todas las salas */
function taller(K) {
 const { M, T, RY, RZ, caja, malla, textura, lz, dado, pinta, TX } = K;
 const ALTO = 3.78, HORMAS = {}, horma = (semilla, base) => { const k = semilla + base; if (HORMAS[k]) return HORMAS[k]; if (MOVIL) for (const v of Object.keys(HORMAS).filter(v => !/^(17|263)#/.test(v)).slice(0, -3)) delete HORMAS[v]; /* cada uno ocupa 4 MB: en el móvil solo se guardan los últimos */ return HORMAS[k] = MATERIALES.hormigon(semilla, base) };
 const mancha = (x, px, py, r, c) => { const d = x.createRadialGradient(px, py, 0, px, py, r); d.addColorStop(0, c); d.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = d; x.fillRect(px - r, py - r, r * 2, r * 2) };
 const charco = (x, r, px, py, rx, ry, color, borde) => { // un charco de verdad: lóbulos que se han ido juntando, hondo y casi negro en medio, fino y rojizo en la orilla, con su cerco seco
  const tinta = color === '#070607' || color === '#060506' || color === '#0a0a0c', f1 = r() * 6, f2 = r() * 6, forma = k => { x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.283, q = k * (1 + .17 * Math.sin(a * 2 + f1) + .12 * Math.sin(a * 3 + f2) + .07 * Math.sin(a * 6 + f1 * 2) + .035 * Math.sin(a * 13 + f2)); x.lineTo(px + Math.cos(a) * rx * q, py + Math.sin(a) * ry * q) } x.closePath() };
  x.save(); x.fillStyle = tinta ? '#0a080855' : '#2a080455'; forma(1.13); x.fill(); x.fillStyle = tinta ? '#0b0a0a' : '#2c0503'; forma(1.03); x.fill(); forma(1); x.clip();
  const d = x.createRadialGradient(px, py, 0, px, py, Math.max(rx, ry) * 1.1); d.addColorStop(0, tinta ? '#030303' : '#0b0101'); d.addColorStop(.62, tinta ? '#060506' : '#150201'); d.addColorStop(.9, tinta ? '#0c0a0a' : '#260302'); d.addColorStop(1, tinta ? '#141010' : '#360604'); x.save(); x.translate(px, py); x.scale(1, ry / rx); x.translate(-px, -py); x.fillStyle = d; x.fillRect(px - rx * 1.6, py - rx * 1.6, rx * 3.2, rx * 3.2); x.restore();
  for (let i = 0; i < 5; i++) { x.strokeStyle = tinta ? '#8a929a16' : '#c8584020'; x.lineWidth = 1 + r() * 3; x.beginPath(); x.ellipse(px + (r() - .5) * rx, py - ry * (.1 + r() * .5), rx * (.12 + r() * .3), ry * .1, 0, 3.4, 5.9); x.stroke() } x.restore();
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, k = 1.08 + r() * r() * 1.3, R = .7 + r() * r() * 7, l = 1 + (k - 1) * 1.6; x.save(); x.translate(px + Math.cos(a) * rx * k, py + Math.sin(a) * ry * k); x.rotate(Math.atan2(Math.sin(a) * ry, Math.cos(a) * rx)); x.fillStyle = tinta ? '#080708' : i % 3 ? '#200302' : '#120101'; x.beginPath(); x.ellipse(0, 0, R * l, R, 0, 0, 7); x.fill(); x.restore() } // lo que salpicó, alargado hacia fuera
 };
 const baldosas = (x, W, H, r, e) => { // ajedrez de 55 cm, roto, sucio y rayado
  const lado = .55 * e;
  for (let j = 0; j * lado < H; j++) for (let i = -1; i * lado < W; i++) {
   const px = i * lado + 26, py = j * lado, claro = (i + j) % 2, v = (r() - .5) * 22;
   x.fillStyle = claro ? `rgb(${134 + v},${127 + v},${106 + v})` : `rgb(${33 + v * .4},${31 + v * .4},${27 + v * .4})`; x.fillRect(px, py, lado, lado);
   if (r() < .16) { x.strokeStyle = '#0c0a08cc'; x.lineWidth = 1.6; x.beginPath(); let a = px + r() * lado, b = py; x.moveTo(a, b); while (b < py + lado) { a += (r() - .5) * 30; b += 8 + r() * 14; x.lineTo(Math.max(px, Math.min(px + lado, a)), Math.min(b, py + lado)) } x.stroke() }
   if (r() < .1) { x.fillStyle = '#1a1713'; const a = r() < .5, b = r() < .5, q = 14 + r() * 34; x.beginPath(); x.moveTo(px + (a ? 0 : lado), py + (b ? 0 : lado)); x.lineTo(px + (a ? q : lado - q), py + (b ? 0 : lado)); x.lineTo(px + (a ? 0 : lado), py + (b ? q : lado - q)); x.fill() } // esquina saltada
  }
  x.fillStyle = '#0d0b09'; for (let i = -1; i * lado < W; i++) x.fillRect(i * lado + 24.5, 0, 3.5, H); for (let j = 0; j * lado < H; j++) x.fillRect(0, j * lado - 1.7, W, 3.5);
  x.globalCompositeOperation = 'multiply'; x.globalAlpha = .75; x.drawImage(horma(17, '#b8b09c'), 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 90; i++) mancha(x, r() * W, r() * H, 30 + r() * 150, i % 3 ? '#1a140c44' : '#6a5a3c22');
  for (let i = 0; i < 700; i++) { const a = r() * 6.28, px = r() * W, py = r() * H, l = 6 + r() * 46; x.strokeStyle = r() < .5 ? '#d8d0b81c' : '#00000044'; x.lineWidth = .6 + r(); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke() }
 };
 const orillas = (x, W, H, e, X, borde) => { // la sombra de los rincones
  const orilla = (a, b, c, d, w, h) => { const q = x.createLinearGradient(a, b, c, d); q.addColorStop(0, '#000000d0'); q.addColorStop(.35, '#00000060'); q.addColorStop(1, '#00000000'); x.fillStyle = q; x.fillRect(Math.min(a, c), Math.min(b, d), w, h) };
  orilla(0, 0, 0, .55 * e, W, .55 * e); orilla(X(-borde), 0, X(-borde + .5), 0, .5 * e, H); orilla(X(borde), 0, X(borde - .5), 0, .5 * e, H);
 };
 const yeso = (semilla, W, H, extra, { claro = '#8a8068', otro = '#847a62', zocalo = ['#323c2b', '#20281a88', '#56624833'], medidas = [W, H], bordes = true } = {}) => textura(lz(...medidas, (x) => { x.scale(medidas[0] / W, medidas[1] / H); // enlucido sucio, zócalo de pintura verde desconchada
  const r = dado('clase-pared' + semilla), e = H / ALTO, Y = v => (ALTO - v) * e;
  x.drawImage(horma(semilla, claro), 0, 0, W * .5, H); x.drawImage(horma(semilla + 1, otro), W * .5, 0, W * .5, H);
  const q = x.createLinearGradient(W * .44, 0, W * .56, 0); q.addColorStop(0, '#6f675200'); q.addColorStop(.5, '#6f6752aa'); q.addColorStop(1, '#6f675200'); x.fillStyle = q; x.fillRect(W * .44, 0, W * .12, H);
  if (zocalo) {
  const z = lz(W, H, y => { // el zócalo, con mordiscos por donde se ha caído la pintura
   y.fillStyle = zocalo[0]; y.fillRect(0, Y(1.12), W, H); y.fillStyle = '#241c12'; y.fillRect(0, Y(1.15), W, .035 * e);
   for (let i = 0; i < 60; i++) mancha(y, r() * W, Y(r() * 1.1), 20 + r() * 90, zocalo[2 - i % 2]);
   y.globalCompositeOperation = 'destination-out'; y.fillStyle = '#000'; for (let i = 0; i < W / 5; i++) { const px = r() * W, py = Y(i % 3 ? r() * r() * .6 : r() * 1.15), R = 2 + r() * r() * r() * 78; y.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * 6.283, s = R * (.55 + r() * .6); y.lineTo(px + Math.cos(a) * s * 1.3, py + Math.sin(a) * s) } y.fill() }
  });
  x.save(); x.shadowColor = '#000a'; x.shadowBlur = 3; x.shadowOffsetY = 2; x.globalAlpha = .9; x.drawImage(z, 0, 0); x.restore();
  }
  for (let i = 0; i < 34; i++) mancha(x, r() * W, r() * H, 50 + r() * 200, ['#17120a77', '#0c0a0688', '#2c2a1455'][i % 3]); // moho
  const regueros = lz(W, H, y => { // el agua que baja de la tubería: hilos que serpentean, se juntan y dejan cerco
   for (let i = 0; i < W / 34; i++) { let px = r() * W, py = Y(3.1 - r() * r() * 1.4), w = 3 + r() * r() * 26, l = 40 + r() * r() * 520, dx = 0; const oxido = i % 5 === 0, a = .1 + r() * .2; while (l > 0 && w > .6) { dx = dx * .82 + (r() - .5) * .9; const q = 5 + r() * 6; y.fillStyle = oxido ? `rgba(74,34,12,${a})` : `rgba(18,13,8,${a})`; y.beginPath(); y.ellipse(px, py, w * (.8 + r() * .35), q, 0, 0, 7); y.fill(); if (r() < .3) { y.fillStyle = `rgba(10,7,4,${a * 1.3})`; y.fillRect(px - w, py, 1.4, q * 1.4); y.fillRect(px + w - 1, py + r() * 4, 1.4, q * 1.4) } px += dx * 1.6; py += q; l -= q; w *= .985 - r() * .012 } }
   for (let i = 0; i < 9; i++) { const px = r() * W, py = Y(.3 + r() * 2.9), R = 50 + r() * 130, f = r() * 9; for (let k = 0; k < 4; k++) { y.strokeStyle = `rgba(52,36,16,${.34 - k * .07})`; y.lineWidth = 5 - k; y.beginPath(); for (let q = 0; q <= 40; q++) { const a = q / 40 * 6.283, s = R * (1 - k * .13) * (1 + .16 * Math.sin(a * 3 + f) + .08 * Math.sin(a * 7 + f)); y.lineTo(px + Math.cos(a) * s, py + Math.sin(a) * s * .8) } y.stroke() } } // manchas de humedad, con sus orlas
  }); x.save(); x.filter = 'blur(1.6px)'; x.drawImage(regueros, 0, 0); x.restore();
  for (let i = 0; i < W / 170; i++) { let px = r() * W, py = Y(.5 + r() * 2.4), a = r() * 6.28; x.strokeStyle = '#0a0806dd'; for (let k = 0; k < 24; k++) { const nx = px + Math.cos(a) * 11, ny = py + Math.sin(a) * 11; x.lineWidth = 3.2 * (1 - k / 24) + .5; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; a += (r() - .5) * 1.1 } }
  extra?.(x, r, e, Y);
  let d = x.createLinearGradient(0, Y(0), 0, Y(.45)); d.addColorStop(0, '#000000d0'); d.addColorStop(1, '#00000000'); x.fillStyle = d; x.fillRect(0, Y(.45), W, .45 * e);
  d = x.createLinearGradient(0, 0, 0, Y(2.8)); d.addColorStop(0, '#000000d8'); d.addColorStop(1, '#00000000'); x.fillStyle = d; x.fillRect(0, 0, W, Y(2.8));
  if (bordes) for (const [a, b] of [[0, 1], [W, -1]]) { d = x.createLinearGradient(a, 0, a + b * .6 * e, 0); d.addColorStop(0, '#000000c0'); d.addColorStop(1, '#00000000'); x.fillStyle = d; x.fillRect(b > 0 ? 0 : W - .6 * e, 0, .6 * e, H) }
 }));
 /* sangre: solo cuánta hay en cada punto (transparencia). Se pone encima de la pared oscureciéndola, como una capa de color de verdad: KIT.calca */
 const chorro = (x, r, px, py, w, l) => { let dx = 0; const n = Math.ceil(l / 3), w0 = w; for (let i = 0; i < n; i++) { const k = i / n; dx = dx * .9 + (r() - .5) * .22; px += dx; py += 3; w = w0 * (1 - k * .62) * (.92 + r() * .16); x.fillStyle = `rgba(0,0,0,${.5 + .3 * k})`; x.beginPath(); x.ellipse(px, py, w, 3.4, 0, 0, 7); x.fill(); if (i % 2) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(px - w, py - 2, 1.1, 5); x.fillRect(px + w - 1, py - 2, 1.1, 5) } if (r() < .012) w0 > 2 && chorro(x, r, px + w, py, w * .5, (l - i * 3) * .6 * r()) } x.fillStyle = 'rgba(0,0,0,.88)'; x.beginPath(); x.ellipse(px, py + w0 * .5, w0 * .78 + .8, w0 * 1.25 + 1.4, 0, 0, 7); x.fill() }; // baja, adelgaza y acaba en una gota
 const gota = (x, r, cx, cy, a, d, R) => { x.save(); x.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d); x.rotate(a); const l = R * (1 + Math.min(3.2, d / 95)); x.fillStyle = `rgba(0,0,0,${.55 + r() * .4})`; x.beginPath(); x.moveTo(-l * 1.5, 0); x.quadraticCurveTo(-l * .3, -R, l * .5, -R * .8); x.arc(l * .5, 0, R * .8, -1.57, 1.57); x.quadraticCurveTo(-l * .3, R, -l * 1.5, 0); x.fill(); if (l > 6) { x.beginPath(); x.arc(l * 1.5 + r() * 8, (r() - .5) * 3, R * .24, 0, 7); x.fill() } x.restore() };
 const huella = (x, r, px, py, s, giro) => { // la palma apoyada: almohadillas, huecos donde la piel no tocó y el arrastre hacia abajo
  x.save(); x.translate(px, py); x.rotate(giro); x.scale(s, s); const p = lz(220, 300, y => { y.translate(110, 120); const b = (a, c, w, h, g = 0, q = .8) => { y.fillStyle = `rgba(0,0,0,${q})`; y.beginPath(); y.ellipse(a, c, w, h, g, 0, 7); y.fill() }; b(-10, 26, 20, 24, .3); b(15, 20, 17, 26, -.2); b(2, 0, 29, 11, 0, .72); b(-26, 14, 9, 19, .55, .85); b(-39, -6, 7, 11, .7); [[-22, -26, -.17, .96], [-6, -33, -.04, 1.1], [10, -31, .08, 1.05], [26, -20, .24, .84]].forEach(([a, c, g, l]) => { y.save(); y.translate(a, c); y.rotate(g); b(0, 0, 6.4, 8 * l, 0, .78); b(0, -16 * l, 6, 7.6 * l, 0, .7); b(0, -32 * l, 6.6, 9.4 * l, 0, .9); y.restore() });
   y.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { y.globalAlpha = .2 + r() * .6; const a = (r() - .5) * 110, c = (r() - .5) * 150; y.fillRect(a, c, 1 + r() * 9, .6 + r() * 1.4) } y.globalAlpha = 1; y.lineWidth = 1.5; y.strokeStyle = '#000c'; for (const [a, c, d, e] of [[-26, 22, 20, 6], [-24, 34, 14, 40], [-20, 4, 26, 8]]) { y.beginPath(); y.moveTo(a, c); y.quadraticCurveTo((a + d) / 2, c - 10, d, e); y.stroke() } });
  for (const [a, c, g] of [[-31, -72, -.5], [-9, -80, -.12], [15, -77, .16], [37, -57, .5], [-50, -18, -1.2]]) { // de cada yema: la gota que se aplasta, lo que salpica hacia fuera y el arrastre
   x.fillStyle = 'rgba(0,0,0,.8)'; x.beginPath(); for (let k = 0; k <= 16; k++) { const q = k / 16 * 6.283, s = 7.6 * (.82 + .26 * Math.sin(q * 3 + a) + .14 * r()); x.lineTo(a + Math.cos(q) * s, c + Math.sin(q) * s * 1.2) } x.fill();
   for (let i = 0; i < 26; i++) { const h = g - 1.57 + (r() - .5) * (i < 16 ? 1.1 : 3), d = 9 + r() ** 1.7 * 58; gota(x, r, a, c, h, d, .5 + r() ** 2 * 3.4 * (1 - d / 80)) }
   if (r() < .75) { const l = 14 + r() * 26; for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(0,0,0,${.2 + r() * .35})`; x.lineWidth = .8 + r() * 2.4; const o = (r() - .5) * 11; x.beginPath(); x.moveTo(a + o, c + 4); x.lineTo(a + o + (r() - .5) * 4, c + 4 + l * (.5 + r() * .6)); x.stroke() } } if (r() < .7) chorro(x, r, a + (r() - .5) * 5, c + 6, 1 + r() * 1.8, 30 + r() * 130) }
  x.drawImage(p, -110, -120); for (let i = 0; i < 34; i++) { const a = (r() - .5) * 62, q = x.createLinearGradient(0, 26, 0, 60 + r() * 150); q.addColorStop(0, `rgba(0,0,0,${.12 + r() * .3})`); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(a, 24 + r() * 14, .8 + r() * 4, 190) } x.restore(); for (let i = 0; i < 5; i++) chorro(x, r, px + (r() - .5) * 56 * s, py + (18 + r() * 34) * s, (1.4 + r() * 3) * Math.max(.7, s), (50 + r() * r() * 330) * s) };
 const SANGRES = [
  (x, r, W, H) => { const cx = W * (.4 + r() * .2), cy = H * .3; for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = r() ** 1.6 * 96, R = 7 + r() * 30 * (1 - d / 120); x.fillStyle = `rgba(0,0,0,${.35 + r() * .4})`; x.beginPath(); for (let k = 0; k <= 18; k++) { const q = k / 18 * 6.283, s = R * (.8 + .28 * Math.sin(q * 3 + i) + .16 * Math.sin(q * 5 + i * 2)); x.lineTo(cx + Math.cos(a) * d + Math.cos(q) * s, cy + Math.sin(a) * d * .85 + Math.sin(q) * s) } x.fill() } for (let i = 0; i < 330; i++) { const a = r() * 6.283, d = 60 + r() ** 1.5 * 230; gota(x, r, cx, cy, a, d, .7 + r() ** 3 * 8 * (1 - d / 420)) } for (let i = 0; i < 17; i++) { const a = (r() - .5) * 170; chorro(x, r, cx + a, cy + 20 + r() * 70, 1.3 + r() * r() * 6.5, 60 + r() * r() * (H * .85)) } }, // el golpe: masa, rayos y lo que escurre
  (x, r, W, H) => { huella(x, r, W * .36, H * .3, 1.02, -.16); huella(x, r, W * .68, H * .42, .98, .22); for (let i = 0; i < 26; i++) gota(x, r, W * .5, H * .4, r() * 6.283, 90 + r() * 140, .6 + r() * 2) },
  (x, r, W, H) => { for (let q = 0; q < 3; q++) { const y0 = H * (.16 + q * .13), f = r() * 6; for (let i = 0; i < 54; i++) { const k = i / 54, px = W * (.04 + .92 * k) + (r() - .5) * 9, py = y0 - Math.sin(k * 3.1) * H * .1 + Math.sin(k * 21 + f) * 9 + (r() - .5) * 13, R = 1.5 + r() * r() * 9; gota(x, r, px, py, .3 + r() * .5, 0, R); if (r() < .34) chorro(x, r, px, py + R, .8 + R * .42, 16 + r() * r() * 330) } } }, // a chorros, tres latidos
  (x, r, W, H) => { const f1 = r() * 6, f2 = r() * 6; for (const [k, a] of [[1, .4], [.95, .5], [.84, .55]]) { x.fillStyle = `rgba(0,0,0,${a})`; x.beginPath(); for (let i = 0; i <= 80; i++) { const q = i / 80 * 6.283, s = k * (1 + .18 * Math.sin(q * 2 + f1) + .13 * Math.sin(q * 3 + f2) + .06 * Math.sin(q * 7 + f1)); x.lineTo(W / 2 + Math.cos(q) * W * .33 * s, H / 2 + Math.sin(q) * H * .27 * s) } x.fill() } for (let i = 0; i < 120; i++) gota(x, r, W / 2, H / 2, r() * 6.283, W * (.3 + r() * r() * .2), .6 + r() ** 3 * 7) }, // en el suelo
  (x, r, W, H) => { let px = W * .5, py = 6; while (py < H) { px += (r() - .5) * 46; px = Math.max(60, Math.min(W - 60, px)); py += 16 + r() * 34; const R = 2.4 + r() * 8, n = 5 + r() * 9 | 0; x.fillStyle = `rgba(0,0,0,${.7 + r() * .25})`; x.beginPath(); for (let k = 0; k <= 26; k++) { const a = k / 26 * 6.283; x.lineTo(px + Math.cos(a) * R * (1 + .16 * Math.sin(a * n)), py + Math.sin(a) * R * (1 + .16 * Math.sin(a * n))) } x.fill(); for (let k = 0; k < 6; k++) gota(x, r, px, py, r() * 6.283, R * (1.5 + r() * 1.6), .5 + r()) } } // goteando mientras andaba
 ];
 const TINTES = {}, sangre = (tipo, n) => TINTES[tipo + '-' + n] || (TINTES[tipo + '-' + n] = textura(lz(...(K.baja ? [256, 320] : [512, 640]), x => { x.scale(x.canvas.width / 512, x.canvas.height / 640); SANGRES[tipo](x, dado('sangre' + tipo + n), 512, 640) })));
 const mano = (x, px, py, s, giro) => { const r = dado('mano' + (px | 0) + (py | 0)), c = lz(420, 620, y => huella(y, r, 210, 130, 1, 0)), t2 = lz(420, 620, y => { y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#7a1a10'; y.fillRect(0, 0, 420, 620) }); x.save(); x.translate(px, py); x.rotate(giro * .4); x.scale(s, s); x.globalCompositeOperation = 'multiply'; x.drawImage(t2, -210, -130); x.drawImage(t2, -210, -130); x.restore() };
 const papel = (w, h, f) => textura(lz(w, h, x => { const r = dado('cartel' + w + f.length); x.fillStyle = '#b9ab84'; x.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) mancha(x, r() * w, r() * h, 20 + r() * 90, i % 2 ? '#5a421c55' : '#d8ccA830'); f(x, r); for (let i = 0; i < 400; i++) { x.fillStyle = r() < .5 ? '#1a100822' : '#fff0d018'; x.fillRect(r() * w, r() * h, 2, 2) } }));
 const hojas = (semilla, cuantas, ancho, z0, largo) => { // papeles tirados, cada uno con su curva, en una sola malla
  const r = dado(semilla), v = [], idx = [], N = 3;
  for (let h = 0; h < cuantas; h++) {
   const cx = (r() - .5) * ancho, cz = z0 + r() * largo, a = r() * 6.28, w = .21, d = .297, alza = .008 + r() * r() * .05, lado = r() < .5, base = v.length / 8, c = Math.cos(a), s = Math.sin(a), y0 = .003 + h * .00012, F = DETALLES.folio(r() * 8 | 0);
   for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const u = i / N, q = j / N, px = (u - .5) * w, pz = (q - .5) * d, k = lado ? u : (u + q) / 2, y = y0 + alza * k * k * k; v.push(cx + px * c - pz * s, y, cz + px * s + pz * c, -alza * 3 * k * k / w * c * .5, 1, -alza * 3 * k * k / w * s * .5, F[0] + u * F[2], F[1] + q * F[3]) }
   for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = base + j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2) }
  }
  return malla(v, idx);
 };
 const plano = (tex, x, y, z, w, h, giro = 0, op) => pinta(caja(w, h, .012, 0), tex, M(T(x, y, z), RZ(giro)), op);
 const cierre = (paredLado, ANCHO, FONDO, Z0, id) => { // lo que la cámara de seguridad no llega a ver: el techo y la pared de las puertas
  if (id === 9 || id === 10) { const w = (ANCHO - 3.34) / 2, f = FONDO + Z0 - 1.3; for (const s of [-1, 1]) pinta(caja(w, .02, FONDO, 0), TX.techo, T(s * (1.67 + w / 2), ALTO + .01, Z0 + FONDO / 2)); pinta(caja(3.34, .02, f, 0), TX.techo, T(0, ALTO + .01, 1.3 + f / 2)) } // con el hueco de la escalera
  else pinta(caja(ANCHO, .02, FONDO, 0), TX.techo, T(0, ALTO + .01, Z0 + FONDO / 2));
  pinta(MUNDO.muro(K, -ANCHO / 2, ANCHO / 2, ALTO, MUNDO.huecos(id, 'f').map(([x, ...q]) => [-x, ...q])), paredLado, M(T(0, 0, 5.41), RY(Math.PI)));
 };
 const lados = (paredLado, borde, Z0, id) => { // las paredes de los lados, con sus huecos de puerta (la cámara las ve sin ellos: caen fuera de su cuadro)
  const c = Z0 + 3.7; for (const s of [-1, 1]) { const a = s < 0 ? c - 5.5 : Z0 - c, b = s < 0 ? 3.7 : 5.5 - c; pinta(MUNDO.muro(K, a, b, ALTO, MUNDO.huecos(id, s < 0 ? 'i' : 'd').map(([z, ...q]) => [s * (z - c), ...q]), -3.7, 7.4), paredLado, M(T(s * borde, 0, c), RY(-s * Math.PI / 2))) }
 };
 return { sangre, cierre, lados, horma, mancha, charco, baldosas, orillas, yeso, mano, papel, hojas, plano };
}

function clase(K) {
 const { M, T, RX, RY, RZ, S3, caja, textura, lz, dado, pinta, prop, TX, YO } = K;
 const { mancha, charco, baldosas, orillas, yeso, mano, papel, hojas, plano } = K.taller;
 const ANCHO = 9, FONDO = 6.8, ALTO = 3.78, Z0 = -1.3; // paredes a ±4.4, la del fondo en z=-1.3
 const PUPITRES = [[-3, .3, .05], [-1.55, -.2, -.03], [1.55, -.2, .04], [3, .3, -.06], [-2.2, 3.0, .22]];
 const SILLAS = [[-3.03, .88, .1], [-1.5, .37, -.12], [1.6, .36, .07], [2.96, .9, -.16], [-2.45, 3.72, .5]];

 const suelo = textura(lz(2048, 1536, (x, W, H) => {
  const r = dado('clase-suelo'), X = v => (v + ANCHO / 2) / ANCHO * W, Z = v => (v - Z0) / FONDO * H, e = W / ANCHO;
  baldosas(x, W, H, r, e);
  for (const [a, b] of [[-3, .9], [-1.5, .4], [1.6, .4], [2.95, .9]]) for (const s of [-.18, .18]) for (let k = 0; k < 5; k++) { x.strokeStyle = '#0806044a'; x.lineWidth = 2; x.beginPath(); x.moveTo(X(a + s), Z(b - .15)); x.quadraticCurveTo(X(a + s + (r() - .5) * .1), Z(b + .3), X(a + s + (r() - .5) * .3), Z(b + .5 + r() * .5)); x.stroke() } // años de arrastrar sillas
  charco(x, r, X(-1.08), Z(2.26), .4 * e, .17 * e, '#3c0605', '#1c0302'); charco(x, r, X(-.72), Z(2.18), .2 * e, .12 * e, '#3c0605', '#1c0302');
  charco(x, r, X(-1.77), Z(1.44), .34 * e, .1 * e, '#060506', '#100d0c'); charco(x, r, X(-4.0), Z(1.5), .3 * e, .16 * e, '#070607', '#100d0c');
  charco(x, r, X(1.0), Z(-.98), .3 * e, .09 * e, '#3c0605', '#1c0302');
  x.lineCap = 'round'; for (let i = 0; i < 95; i++) { const off = (r() - .5) * (r() < .8 ? .2 : .34), k0 = r() * .9, k1 = Math.min(1, k0 + .06 + r() * .38), W2 = 1 + r() * r() * 9; x.strokeStyle = ['#1e0202', '#2a0403', '#120101'][i % 3] + ['cc', '88', '55'][i * 7 % 3]; for (let k = k0; k < k1; k += .012) { const en = q => [X(.95 - q * .75 + Math.sin(q * 9) * .09 + off + Math.sin(q * 40 + i) * .006), Z(-.95 + q * 3.9)], f = Math.sin((k - k0) / (k1 - k0) * 3.1416); if (r() < .12) continue; x.lineWidth = .5 + W2 * f; x.beginPath(); x.moveTo(...en(k)); x.lineTo(...en(k + .014)); x.stroke() } } // alguien fue arrastrado hacia la cámara
  orillas(x, W, H, e, X, 4.4); // sombra de contacto, cocida: rincones, patas y muebles
  for (const [a, b] of PUPITRES) { x.save(); x.translate(X(a), Z(b)); x.scale(1, .68); mancha(x, 0, 0, .74 * e, '#000000a0'); x.restore(); for (const sx of [-.45, .45]) for (const sz of [-.25, .25]) mancha(x, X(a + sx), Z(b + sz), .11 * e, '#000000e0') }
  for (const [a, b] of SILLAS) { mancha(x, X(a), Z(b), .36 * e, '#00000080'); for (const sx of [-.18, .18]) for (const sz of [-.18, .18]) mancha(x, X(a + sx), Z(b + sz), .08 * e, '#000000d0') }
  for (const [a, b, q] of [[2.25, -.8, .3], [-2.32, .32, .34], [2.35, .42, .36], [-3.72, -1.1, .5], [3.5, 1.65, .5]]) mancha(x, X(a), Z(b), q * e, '#000000c0');
 }));

 const paredFondo = yeso(61, 2048, 860, (x, r, e, Y) => {
  const X = v => (v + ANCHO / 2) * e * (2048 / 860) * (ALTO / ANCHO);
  x.save(); x.shadowColor = '#000'; x.shadowBlur = 26; x.shadowOffsetY = 12; x.fillStyle = '#14100a'; x.fillRect(X(-1.8), Y(2.7), X(1.8) - X(-1.8), 1.5 * e); x.restore();
  mano(x, X(-1.98), Y(1.58), .62, -.12); mano(x, X(2.36), Y(1.56), .66, .1); mano(x, X(2.62), Y(1.3), .5, .5);
 });
 const paredLado = yeso(73, 1024, 512);

 const PIZARRA = textura(lz(1536, 600, (x, W, H) => {
  const r = dado('pizarra'); x.fillStyle = '#16271d'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) mancha(x, r() * W, r() * H, 60 + r() * 200, i % 2 ? '#0a140e66' : '#2a3e3040');
  const tiza = (alfa, dibuja) => { const c = lz(W, H, y => { y.fillStyle = y.strokeStyle = '#e6e4d4'; y.lineCap = 'round'; dibuja(y); y.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 52000; i++) { y.globalAlpha = .35 + r() * .6; y.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 1.6) } }); x.globalAlpha = alfa; x.drawImage(c, 0, 0); x.globalAlpha = 1 };
  const letra = (y, t, px, py, tam, giro = 0, peso = 700) => { y.save(); y.translate(px, py); y.rotate(giro); y.font = `${peso} ${tam}px ${TIZA}`; y.fillText(t, 0, 0); y.restore() };
  tiza(.16, y => { for (let i = 0; i < 6; i++) letra(y, ['hoy a las doce', 'no contestéis al teléfono', 'uno, dos, tres, cuatro...', 'el que falta soy yo', 'pasar lista otra vez', '¿quién ha movido las sillas?'][i], 90 + (i % 2) * 520, 110 + i * 82, 54, (r() - .5) * .05, 400) }); // lo que se borró
  for (let i = 0; i < 26; i++) { const px = r() * W, py = r() * H; x.save(); x.translate(px, py); x.rotate((r() - .5) * .7); x.globalAlpha = .05 + r() * .06; x.fillStyle = '#cfd2c0'; for (let k = 0; k < 12; k++) x.fillRect(-170, -40 + k * 7, 340 * (.7 + r() * .3), 4); x.restore() } // pasadas de borrador
  tiza(1, y => {
   y.textAlign = 'center'; letra(y, 'NO SALGAS', 700, 262, 158, -.012); letra(y, 'DE CLASE', 706, 420, 158, .01);
   y.lineWidth = 9; y.beginPath(); y.moveTo(400, 466); y.bezierCurveTo(580, 448, 800, 482, 1010, 454); y.stroke();
   y.textAlign = 'left'; letra(y, 'Jueves, 31', 46, 74, 46, -.02, 400);
   ['Nikolas', 'Claudenso', 'Ethan', 'Lenningo', 'Monika'].forEach((n, i) => { letra(y, n, 1222, 104 + i * 58, 40, (r() - .5) * .04, 400); y.lineWidth = 5; y.beginPath(); y.moveTo(1424, 88 + i * 58); y.lineTo(1436, 102 + i * 58); y.lineTo(1462, 68 + i * 58); y.stroke() });
   letra(y, '¿y tú?', 1210, 418, 52, -.05);
   y.lineWidth = 5; for (let g = 0; g < 5; g++) for (let k = 0; k < 5; k++) { y.beginPath(); if (k < 4) { y.moveTo(52 + g * 74 + k * 12, 486 + r() * 5); y.lineTo(50 + g * 74 + k * 12, 536 + r() * 6) } else { y.moveTo(42 + g * 74, 528); y.lineTo(100 + g * 74, 494) } y.stroke() } // noches contadas
  });
  for (let i = 0; i < 40; i++) { const px = r() * W, l = 40 + r() * 160, d = x.createLinearGradient(0, H - l, 0, H); d.addColorStop(0, '#d8d6c600'); d.addColorStop(1, '#d8d6c622'); x.fillStyle = d; x.fillRect(px, H - l, 10 + r() * 70, l) } // polvo de tiza que cae
 }));

 const LISTA = papel(384, 512, (x, r) => {
  x.fillStyle = '#6a120c'; x.textAlign = 'center'; x.font = `52px ${MAQUINA}`; x.fillText('LISTA', 192, 70); x.fillStyle = '#1c140a'; x.font = `22px ${MAQUINA}`; x.fillText('de los que se quedan', 192, 104); x.textAlign = 'left';
  ['Nikolas', 'Claudenso', 'Ethan', 'Lenningo', 'Monika', '__________'].forEach((n, i) => { x.font = `36px ${MAQUINA}`; x.fillStyle = '#1c140a'; x.fillText(n, 52, 172 + i * 56); if (i < 5) { x.strokeStyle = '#7a100c'; x.lineWidth = 6; x.beginPath(); x.moveTo(298, 156 + i * 56); x.lineTo(312, 172 + i * 56); x.lineTo(342, 136 + i * 56); x.stroke() } });
 });
 const HORARIO = papel(400, 300, (x, r) => {
  x.fillStyle = '#1c140a'; x.textAlign = 'center'; x.font = `38px ${MAQUINA}`; x.fillText('HORARIO', 200, 48); x.strokeStyle = '#1c140a'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.strokeRect(24 + i * 58.6, 66, 58.6, 210) } for (let j = 0; j < 6; j++) { x.beginPath(); x.moveTo(24, 66 + j * 42); x.lineTo(376, 66 + j * 42); x.stroke() }
  x.font = `19px ${MAQUINA}`; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) x.fillText(i ? j ? '12 AM' : 'LMXJV'[i - 1] : j ? j + 'ª' : '', 53 + i * 58.6, 94 + j * 42);
 });
 const ESFERA = textura(lz(256, 256, x => {
  x.fillStyle = '#c9bf9e'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.fillStyle = '#17110a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `30px ${MAQUINA}`;
  for (let i = 1; i <= 12; i++) { const a = i / 6 * Math.PI; x.fillText(i, 128 + Math.sin(a) * 98, 130 - Math.cos(a) * 98) }
  x.lineCap = 'round'; x.strokeStyle = '#17110a'; for (const [a, l, w] of [[0.02, 54, 9], [-.03, 82, 6]]) { x.lineWidth = w; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); x.stroke() } // parado a las doce
  mancha(x, 180, 190, 90, '#3a240c88');
 }));


 const HOJAS = hojas('papeles-clase', 46, 8.2, -1, 4.7);
 const VIEJA = { tono: [.6, .5, .43] }, HIERRO = { tono: [.78, .42, .27] }, GOMA = { tono: [.4, .38, .36] };
 const G = [M(T(-4.4, 3.02, Z0 + .16)), M(T(0, 3.02, Z0 + .16)), M(T(4.4, 3.02, Z0 + .16))];

 return {
  paseo: { x: [-4.15, 4.15], z: [-1.05, 5.15], cajas: [[-3, .3, .5, .3], [-1.55, -.2, .5, .3], [1.55, -.2, .5, .3], [3, .3, .5, .3], [-2.2, 3, .52, .36],
   [-3.03, .88, .2, .2], [-1.5, .37, .2, .2], [1.6, .36, .2, .2], [2.96, .9, .2, .2], [-2.45, 3.72, .23, .23],
   [3.45, 1.45, .4, .42], [-2.32, .4, .18, .13], [2.25, -.8, .16, .16], [-3.72, -1.1, .5, .15]] }, // por donde se puede andar: centro y medio lado de cada mueble
  materiales: [[suelo, [[.42, 36, 0, 0], .006]], [paredFondo, [[.05, 8, 0, 0], .014]], [paredLado, [[.05, 8, 0, 0], .014]], [PIZARRA, [[.12, 14, 0, 0], .0015]], [LISTA, [[.04, 6, 0, 0], .0006]], [HORARIO, [[.04, 6, 0, 0], .0006]]],
  nitidas: [suelo, paredFondo, paredLado],
  colgada: [-1.5, 3.62, 1.3], cable: .73,
  luces: (bombilla, c, k, dentro) => [[[...bombilla, k], c.map(v => v * 17)], [[2.6, 2.7, 3.2, 1], [1.0, 1.15, 1.35]], dentro ? [[1.6, 2.6, 3.6, 1], [.7, .8, .85]] : [[0, 2.5, 6.2, 1], [2.1, 2.3, 2.3]], [[0, 2.5, .7, 1], c.map(v => v * .5)], [[-4.1, 1.2, 1.4, 1], [.35, .45, .62]]],
  muebles(sombra, baja) { // lo que da y recibe sombra
   for (const [x, z, a] of PUPITRES) prop('sa_pupitre', M(T(x, 0, z), RY(a)), VIEJA);
   for (const [x, z, a] of SILLAS) prop('sa_silla', M(T(x, 0, z), RY(a)), VIEJA);
   prop('sa_silla', M(T(3.45, .22, 1.45), RY(-.9), RX(1.52), RZ(.06)), VIEJA); // volcada
   prop('sa_mochila', M(T(-2.32, 0, .32), RY(.5), RX(-.08)), { tono: [.5, .42, .4] });
   prop('sa_papelera', M(T(2.25, 0, -.8)));
   prop('sa_libros_suelo', M(T(2.3, 0, .42), RY(-.4)), { tono: [.6, .55, .5] });
   prop('of_radiador', T(-3.72, 0, Z0 + .1), { tono: [.7, .6, .48] });
   prop('sa_marco_pizarra', T(0, 1.95, Z0 + .05), { tono: [.62, .48, .4] });
   for (const m of G.slice(0, 3)) prop('sa_tuberia', m, HIERRO);
   prop('sa_cables', T(-2.6, 3.06, Z0 + .2), GOMA); prop('sa_cables', M(T(3.0, 3.06, Z0 + .2), S3(-1.15, 1, 1)), GOMA);
   prop('sa_altavoz', M(T(3.78, 2.32, Z0 + .1), RX(.12), RZ(-.07)), VIEJA);
   prop('sa_reloj', T(-3.5, 2.28, Z0 + .04));
   if (sombra) return;
   prop('sa_llave_paso', M(T(1.15, 3.02, Z0 + .2), RX(.3)));
   prop('sa_riel', T(-4.3, .95, 1.0), HIERRO); prop('sa_riel', M(T(4.3, .95, 1.0), RY(Math.PI)), HIERRO);
   if (!baja) { prop('sa_telaranas', T(-4.38, 3.5, Z0 + .02)); prop('sa_telaranas', M(T(4.38, 3.5, Z0 + .02), S3(-1, 1, 1))) }
   [0, 1, 3].forEach(i => prop('of_taza', T(PUPITRES[i][0] + .27, .72, PUPITRES[i][1] - .08)));
  },
  cuarto(dentro) { // lo que solo la recibe
   if (dentro) { K.taller.cierre(paredLado, ANCHO, FONDO, Z0, 2); K.taller.lados(paredLado, 4.4, Z0, 2) }
   pinta(caja(ANCHO, .02, FONDO, 0), suelo, T(0, -.01, Z0 + FONDO / 2));
   pinta(caja(ANCHO, ALTO, .02, 0), paredFondo, T(0, ALTO / 2, Z0 - .01));
   if (!dentro) for (const s of [-1, 1]) pinta(caja(7.4, ALTO, .02, 0), paredLado, M(T(s * 4.41, ALTO / 2, Z0 + 3.7), RY(-s * Math.PI / 2)));
   pinta(HOJAS, DETALLES.folios(), YO, { corte: .4, tono: [.62, .58, .5] });
   plano(PIZARRA, 0, 1.95, Z0 + .045, 3.42, 1.33);
   plano(LISTA, -2.72, 1.62, Z0 + .012, .74, .99, .025); plano(HORARIO, 3.25, 1.62, Z0 + .012, .86, .645, -.04);
   plano(ESFERA, -3.5, 2.28, Z0 + .068, .34, .34, 0, { corte: .5 });
   PUPITRES.forEach(([x, z, a], i) => { for (let k = 0; k < 2; k++) pinta(caja(.21, .003, .297, 0), TX.hoja, M(T(x - .12 + k * .1, .7215 + k * .004, z + .06 - k * .05), RY(a + (i * 1.7 + k * 2.1) % 1 - .5))) });
  }
 };
}
return { lista, taller, 2: clase };
})();
