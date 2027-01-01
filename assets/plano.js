/* ===== EL PLANO DIGITAL =====
 El mismo mapa que usa el guardia en las cámaras, para quien anda por dentro: cada sala en su sitio, los pasillos
 entre ellas y tú encima, en una pantalla verde que falla. Lo usan el paseo y los monstruos del multijugador. */
window.PLANO = (() => {
/* Todo sale de MUNDO.PLANTA: metros de verdad, mirando desde arriba, con el norte arriba. Nada está puesto a ojo. */
const SALA = { 5: [-7.45, 7.45, -3.3, 5.7], 11: [-2.5, 2.5, -5.93, 5.41], 12: [-2.5, 2.5, -5.93, 5.41] }, rect = ([a, b, c, d]) => [[a, c], [b, c], [b, d], [a, d]];
const CONTORNO = { O: [[-1.35, -3.03], [1.35, -3.03], [2.75, -2.1], [3, -2.1], [3, 1.9], [-3, 1.9], [-3, -2.1], [-2.75, -2.1]] };
for (const id in SALAS) CONTORNO[id] = rect(SALA[id] || [-4.4, 4.4, -1.3, 5.41]).map(([x, z]) => MUNDO.enPlanta(id, x, z));
const LINEAS = {}; const ZONAS = MUNDO.PASILLOS.filter(P => P.zona); for (const P of ZONAS) CONTORNO[P.id] = rect([-P.A, P.A, 0, P.ejes[0].L]).map(([x, z]) => MUNDO.enPlanta(P.id, x, z));
for (const P of MUNDO.PASILLOS) if (!P.zona) LINEAS[P.id] = { arriba: P.arriba, v: [...P.ejes.map(e => [e.x, e.z]), [P.fin.x, P.fin.z]].map(([x, z]) => MUNDO.enPlanta(P.id, x, z)), ancho: 2 * P.A, P };
for (const l of ['I', 'D']) { const L = MUNDO.LADOS[l]; LINEAS['O' + l] = { v: [[L.x, L.z], [L.x - Math.sin(L.a) * 10.34, L.z - Math.cos(L.a) * 10.34]], ancho: 1.5 } }
const CENTRO = id => { const c = CONTORNO[id]; return id === 'O' ? [0, -.4] : [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2] };
const donde = o => o.id !== 'O' ? o.id : (b => b ? 'O' + b[0] : 'O')(MUNDO.enBoca(o.x, o.z));
function pos(o) { // {id, x, z, yaw} -> [metros este, metros sur, rumbo]
 const [x, z] = MUNDO.enPlanta(o.id, o.x, o.z), a = MUNDO.PLANTA[o.id].g + (o.yaw || 0); return [x, z, Math.atan2(-Math.sin(a), Math.cos(a))];
}
const CN = { 1: 'ARCHIVOS', 2: 'CLASE', 3: 'DOORS', 4: 'PIEZAS', 5: 'CEMENTERIO', 6: 'SMOKE', 7: 'RUINAS', 8: 'ESTUDIO', 9: 'ESCALERA O.', 10: 'ESCALERA E.', 11: 'PUERTA O.', 12: 'PUERTA E.' };
const nombre = id => id === 'O' ? 'OFICINA' : MUNDO.dato(id)?.nombre ? MUNDO.dato(id).nombre : LINEAS[id]?.P ? 'PASILLO ' + CN[LINEAS[id].P.de] + '-' + CN[LINEAS[id].P.a] : SALAS[id][0].toUpperCase();

function aparato(ancho, alto, borde = 5) { // la caja de una pantalla y la sombra de su cristal, con 20 de margen por lado
 const suya = PANTALLAS.clave ? PANTALLAS.aparato(ancho, alto, borde) : null, k = 3, hz = () => Object.assign(document.createElement('canvas'), { width: (ancho + 40) * k, height: (alto + 40) * k }), caja = hz(), cristal = hz();
 let m = caja.getContext('2d'); m.scale(k, k); m.shadowColor = '#000'; m.shadowBlur = 12 * k; m.fillStyle = '#15171a'; m.beginPath(); m.roundRect(20 - borde, 20 - borde, ancho + 2 * borde, alto + 2 * borde, 4); m.fill(); m.shadowBlur = 0; m.strokeStyle = '#3c4248'; m.lineWidth = 1; m.stroke();
 m = cristal.getContext('2d'); m.scale(k, k); m.translate(20 + ancho / 2, 20 + alto / 2); m.scale(ancho / alto / 1.27, 1); const v = m.createRadialGradient(0, 0, alto * .35, 0, 0, alto * .84); v.addColorStop(0, '#0000'); v.addColorStop(1, '#000b'); m.fillStyle = v; m.fillRect(-alto * .635, -alto / 2, alto * 1.27, alto);
 return { caja, cristal, ...suya }; // la de un Pana, de lo suyo (assets/hud.js)
}
function fallos(y, base, t, fuerza) { // lo que le pasa a la imagen en una pantalla vieja: tiras que se desplazan, colores separados, nieve y líneas
 PANTALLAS.tine(y); const W = base.width, H = base.height; if (calma) fuerza = 0; y.globalAlpha = 1; y.globalCompositeOperation = 'source-over'; y.drawImage(base, 0, 0);
 if (fuerza > .05) { y.globalCompositeOperation = 'screen'; y.globalAlpha = .55 * fuerza; y.filter = 'hue-rotate(-120deg) saturate(3)'; y.drawImage(base, -5 * fuerza, 0); y.filter = 'hue-rotate(100deg) saturate(3)'; y.drawImage(base, 6 * fuerza, 1); y.filter = 'none'; y.globalCompositeOperation = 'source-over'; y.globalAlpha = 1 }
 const tiras = calma ? 0 : Math.round((1 + fuerza * 12) * Math.min(1, H / 158)); for (let i = 0; i < tiras; i++) { const yy = Math.random() * H, hh = 2 + Math.random() * (4 + fuerza * 18), dx = (Math.random() - .5) * (3 + fuerza * 46); y.drawImage(base, 0, yy, W, hh, dx, yy, W, hh) }
 y.globalAlpha = .05 + fuerza * .28; if (!baja) y.drawImage(azar(RUIDO), 0, 0, W, H); y.globalAlpha = 1;
 y.fillStyle = '#0005'; for (let j = (t * 14) % 3; j < H; j += 3) y.fillRect(0, j, W, 1.2);
 const barrido = (t * 60) % (H + 90) - 60; const q = y.createLinearGradient(0, barrido, 0, barrido + 60); q.addColorStop(0, '#7dffa800'); q.addColorStop(.8, '#7dffa81c'); q.addColorStop(1, '#7dffa800'); y.fillStyle = q; y.fillRect(0, barrido, W, 60);
}
/* las salas se dibujan un poco más pequeñas de lo que son: si no, las que están pegadas comparten línea y parecen una sola */
const encoge = (c, HUECO) => c.map((p, i) => { const q = [p[0], p[1]]; for (const o of [c[(i + 1) % 4], c[(i + 3) % 4]]) { const l = Math.hypot(o[0] - p[0], o[1] - p[1]) || 1, k = Math.min(HUECO, l * .2) / l; q[0] += (o[0] - p[0]) * k; q[1] += (o[1] - p[1]) * k } return q }), FOSO = {}, DIBUJO = {}; for (const id in CONTORNO) { const c = CONTORNO[id], O = id === 'O'; FOSO[id] = O ? c : encoge(c, .2); DIBUJO[id] = O ? c : encoge(c, .85) } // el foso tapa el borde del pasillo de al lado; la sala va dentro
const W = 400, H = 316, base = Object.assign(document.createElement('canvas'), { width: W, height: H }), fin = Object.assign(document.createElement('canvas'), { width: W, height: H });
let salto = 0, golpe = 0, idAntes = null, pintado = -1, marco = null;
/* info: {cam, I, D, otros: [{id,x,z,yaw,color}], t, humo} */
function dibuja(g, yo, info, px, py, ancho) { // la pantalla se refresca a tirones, como las cámaras: queda mejor y cuesta mucho menos
 if (info.t < pintado || info.t - pintado > (baja ? .14 : .08) || idAntes !== yo.id) { pintado = info.t; pantalla_(yo, info) }
 const alto = ancho * H / W; if (marco?.ancho !== ancho || marco.piel !== PANTALLAS.clave) { // el aparato y las sombras del cristal, una sola vez
  marco = { ancho, piel: PANTALLAS.clave, ...aparato(ancho, alto) };
 }
 g.save(); g.drawImage(marco.caja, px - 20, py - 20, ancho + 40, alto + 40); g.globalAlpha = calma ? 1 : .93 + .07 * Math.sin(info.t * 40) * Math.random(); g.drawImage(fin, px, py, ancho, alto); g.globalAlpha = 1; g.drawImage(marco.cristal, px - 20, py - 20, ancho + 40, alto + 40); if (marco.encima) g.drawImage(marco.encima, px - 20, py - 20, ancho + 40, alto + 40); g.restore(); PANTALLAS.vivo(g, px, py, ancho, alto, info.t);
}
const imagen = (yo, info) => { pantalla_(yo, info); return fin }; // sola, para la pantalla de la muñeca
const fondo = Object.assign(document.createElement('canvas'), { width: W, height: H }); let clave = '';
const E = 4.35, X = x => W / 2 + (x - 2.5) * E, Y = z => 289 + (z - 1.9) * E + baja2; let baja2 = 0; // píxeles por metro, igual en las dos direcciones
function fondo_(yo, info) { baja2 = MUNDO.arriba(yo.id) ? 70 : 0; // la planta de arriba, centrada
 // salas y pasillos con su resplandor: solo se repinta cuando algo cambia
 const aqui = donde(yo), k = [aqui, info.cam, !!info.I, !!info.D, baja, PANTALLAS.clave, document.fonts?.status].join(); if (k === clave) return; clave = k;
 const x = PANTALLAS.tine(fondo.getContext('2d')), letra = (s, a, b, tam, c, al) => { x.font = tam + "px 'VT323',Consolas,monospace"; x.textAlign = al; x.fillStyle = c; x.fillText(s, a, b) };
 const f = x.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * .65); f.addColorStop(0, '#0b2a18'); f.addColorStop(1, '#020805'); x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = f; x.fillRect(0, 0, W, H);
 x.strokeStyle = '#17442a'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= W; i += 20) { x.moveTo(i + .5, 0); x.lineTo(i + .5, H) } for (let j = 0; j <= H; j += 20) { x.moveTo(0, j + .5); x.lineTo(W, j + .5) } x.stroke();
 x.shadowColor = '#4dff8c'; x.shadowBlur = baja ? 0 : 5;
 const via = v => { x.beginPath(); v.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))) }; x.lineJoin = 'miter'; x.miterLimit = 6;
 const pasillo = (id, on) => { const { v, ancho, P } = LINEAS[id]; via(v); if (P?.ducto) { x.shadowBlur = 0; x.strokeStyle = on ? '#eafff0' : '#59c7d6'; x.lineWidth = on ? 3 : 1.6; x.setLineDash(on ? [] : [2.5, 2.5]); x.stroke(); x.setLineDash([]); x.shadowBlur = baja ? 0 : 5; return } /* los conductos, en azul y a puntos */ x.strokeStyle = on ? '#d6ffe2' : '#3f9a5e'; x.lineWidth = ancho * E + 2; x.stroke(); x.shadowBlur = 0; x.strokeStyle = on ? '#1f6b3c' : '#051409'; x.lineWidth = ancho * E - 1; x.stroke(); x.strokeStyle = on ? '#8fe6ac' : '#2c7044'; x.lineWidth = 1; x.setLineDash([3, 3]); x.stroke(); x.setLineDash([]); x.shadowBlur = baja ? 0 : 5 };
 const alta = MUNDO.arriba(yo.id); for (const id in LINEAS) if (id !== aqui && !!LINEAS[id].arriba === alta) pasillo(id); if (LINEAS[aqui]) pasillo(aqui, true);
 for (const id of [...Object.keys(SALAS).map(Number), ...ZONAS.map(P => P.id), 'O']) { if (MUNDO.arriba(id) !== alta) continue;
  const on = aqui === id, mira = info.cam === id, O = id === 'O'; if (!O) { x.shadowBlur = 0; via(FOSO[id]); x.closePath(); x.fillStyle = '#020805'; x.fill(); x.shadowBlur = baja ? 0 : 5 } via(DIBUJO[id]); x.closePath(); x.fillStyle = mira ? '#5a0d08' : on ? '#1f6b3c' : O ? '#231a05' : '#06180d'; x.strokeStyle = mira ? '#ff5a48' : on ? '#d6ffe2' : O ? '#ffb52e' : '#6fbf85'; x.lineWidth = on || mira ? 2.2 : 1.4; x.fill(); x.stroke();
 }
 x.shadowBlur = 0; for (const v of [...MUNDO.PASILLOS.filter(P => !P.ducto && !!P.arriba === alta).flatMap(P => MUNDO.vanos(P.id).filter(v => !v.p.rejilla).map(v => [P.id, v])), ...(alta ? [] : MUNDO.vanos('O').filter(v => !v.p.rejilla).map(v => ['O', v]))]) { const [id, q] = v, c = Math.cos(q.m.a) * .55, s = Math.sin(q.m.a) * .55, [a, b] = MUNDO.enPlanta(id, q.m.x - c, q.m.z + s), [d, e] = MUNDO.enPlanta(id, q.m.x + c, q.m.z - s); x.strokeStyle = '#c9ffd8'; x.lineWidth = 2; x.beginPath(); x.moveTo(X(a), Y(b)); x.lineTo(X(d), Y(e)); x.stroke() } // las puertas
 for (const l of ['I', 'D']) if (info[l] && !alta) { const L = MUNDO.LADOS[l], c = Math.cos(L.a) * 1.1, s = Math.sin(L.a) * 1.1; x.strokeStyle = '#ff5a48'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(L.x - c), Y(L.z + s)); x.lineTo(X(L.x + c), Y(L.z - s)); x.stroke() } // compuerta bajada
}
/* los nombres, en palabras. Se pintan lo último, para que ningún icono los tape. Los cuartos pequeños, solo cuando estás en ellos (abajo) */
const CORTOS = { 1: ['ARCHIVOS'], 2: ['CLASE'], 3: ['DOORS'], 4: ['PIEZAS'], 5: ['CEMENTERIO'], 6: ['SMOKE', 'FACTORY'], 7: ['RUINAS'], 8: ['ESTUDIO'], 9: ['ESCALERA', 'OESTE'], 10: ['ESCALERA', 'ESTE'], 11: ['PUERTA', 'OESTE'], 12: ['PUERTA', 'ESTE'], O: ['OFICINA'], zc: ['COMEDOR'], zl: ['LAVANDERÍA'], za: ['ALMACÉN'] };
function nombres_(x, yo, info) { const alta = MUNDO.arriba(yo.id), aqui = donde(yo); x.save(); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = '#020a05'; x.font = "13px 'VT323',Consolas,monospace"; for (const id in CORTOS) { const k = isNaN(+id) ? id : +id; if (MUNDO.arriba(k) !== alta || !CONTORNO[id]) continue; const l = CORTOS[id], c = CENTRO(k), meta = info.meta?.id === k; x.fillStyle = info.cam === k ? '#ffb0a0' : meta ? '#ffe9a8' : aqui === k ? '#eafff0' : k === 'O' ? '#ffd27a' : '#a9e6b8'; l.forEach((s, i) => { const Y_ = Y(c[1]) + 4 + (i - (l.length - 1) / 2) * 11; x.strokeText(s, X(c[0]), Y_); x.fillText(s, X(c[0]), Y_) }) } x.restore() }
/* adónde ir ahora: el camino de verdad, por los pasillos, y una flecha encima. info.meta: {id, x, z, y, nom, ruta: [[x, z, y]]} */
function meta_(x, m, t, alta) { x.save(); x.strokeStyle = '#ffd27a'; x.lineWidth = 2.6; x.lineJoin = 'round'; x.setLineDash([6, 5]); x.lineDashOffset = calma ? 0 : -t * 16; x.beginPath(); let antes = false; for (const [a, b, y] of m.ruta || []) { if (!!y !== alta) { antes = false; continue } antes ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b)); antes = true } x.stroke(); x.setLineDash([]);
 if (!!m.y === alta) { const k = calma ? 0 : Math.abs(Math.sin(t * 3)) * 5, a = X(m.x), b = Y(m.z) - 9 - k; x.fillStyle = '#ffd27a'; x.strokeStyle = '#1a1002'; x.lineWidth = 2; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 9, b - 13); x.lineTo(a - 3.5, b - 13); x.lineTo(a - 3.5, b - 21); x.lineTo(a + 3.5, b - 21); x.lineTo(a + 3.5, b - 13); x.lineTo(a + 9, b - 13); x.closePath(); x.stroke(); x.fill() } x.restore() }
/* qué es cada icono: solo los que salen ahora mismo en el mapa */
const LEYENDA = { emisora: 'EMISORA', busca: 'BUSCAR', cinta: 'CINTA', horno: 'CALDERA', preso: 'PRESO', averia: 'AVERÍA', sabotaje: 'ROMPER', carcel: 'ENCERRAR', suceso: 'SUCESO', falso: 'FALSO', camaras: 'CÁMARAS' };
function leyenda_(x, info, t) { const l = []; for (const m of info.marcas || []) if (LEYENDA[m.tipo] && !l.some(q => q.tipo === m.tipo)) l.push(m); if (!l.length && !info.meta) return; const alto = 14, n = l.length + (info.meta ? 1 : 0), y0 = H - 30 - (n - 1) * alto; x.save(); x.fillStyle = '#04140bcc'; x.fillRect(0, y0 - 12, 66, n * alto + 4); x.font = "12px 'VT323',Consolas,monospace"; x.textAlign = 'left'; const pon = (s, i) => { x.fillStyle = '#c9f5d4'; x.fillText(s, 19, y0 + i * alto + 2) };
 l.forEach((m, i) => { x.save(); x.translate(10, y0 + i * alto - 2); x.scale(.5, .5); x.translate(-X(0), -Y(0)); marca_(x, { ...m, x: 0, z: 0, mia: 1, listo: 1 }, 0, true); x.restore(); pon(LEYENDA[m.tipo], i) }); if (info.meta) { x.strokeStyle = '#ffd27a'; x.lineWidth = 2; x.setLineDash([4, 2]); x.beginPath(); x.moveTo(3, y0 + l.length * alto - 2); x.lineTo(16, y0 + l.length * alto - 2); x.stroke(); pon('POR AQUÍ', l.length) } x.restore() }
function marca_(x, m, t, aqui) { // {tipo, x, z en metros de la planta, y: 1 si es arriba, edad}
 const a = X(m.x), b = Y(m.z), late = .5 + .5 * Math.sin(t * 6); x.save(); if (!aqui) { if (/ruido|carcel|sabotaje|busca|cinta|falso|camaras/.test(m.tipo)) return x.restore(); x.globalAlpha = .55 } x.translate(a, b);
 if (m.tipo === 'ruido') { x.strokeStyle = `rgba(255,90,72,${1 - m.edad})`; x.lineWidth = 2.5; for (const k of [0, .3]) { x.beginPath(); x.arc(0, 0, 4 + (m.edad + k) * (m.f > 1 ? 34 : 22), 0, 7); x.stroke() } }
 else if (m.tipo === 'averia') { x.globalAlpha *= .5 + .5 * late; x.strokeStyle = x.fillStyle = '#ff8a48'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -11); x.lineTo(11, 8); x.lineTo(-11, 8); x.closePath(); x.stroke(); x.fillRect(-1.5, -4, 3, 6); x.fillRect(-1.5, 4, 3, 2.5) }
 else if (m.tipo === 'busca') { x.globalAlpha *= .55 + .45 * late; x.font = "24px 'VT323',monospace"; x.textAlign = 'center'; x.fillStyle = '#ffd27a'; x.fillText('?', 0, 8) }
 else if (m.tipo === 'suceso') { x.globalAlpha *= .5 + .5 * late; x.strokeStyle = x.fillStyle = '#9ad8ff'; x.lineWidth = 2; if (m.que === 'telefono') { for (const k of [6, 11]) { x.beginPath(); x.arc(0, 0, k, 0, 7); x.stroke() } x.fillRect(-2.5, -2.5, 5, 5) } else x.strokeRect(-7, -6, 14, 12), x.fillRect(-7, -1, 14, 2) }
 else if (m.tipo === 'horno') { x.globalAlpha *= .6 + .4 * late; x.fillStyle = '#ff8a48'; x.beginPath(); x.moveTo(0, -11); x.quadraticCurveTo(10, 0, 5, 8); x.lineTo(-5, 8); x.quadraticCurveTo(-10, 0, -2, -4); x.closePath(); x.fill() }
 else if (m.tipo === 'cinta') { x.strokeStyle = x.fillStyle = '#ffb0a0'; x.lineWidth = 2; x.globalAlpha *= .6 + .4 * late; x.beginPath(); x.arc(0, 0, 7.5, 0, 7); x.stroke(); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(Math.cos(k * 2.09 + t) * 4, Math.sin(k * 2.09 + t) * 4, 1.6, 0, 7); x.fill() } }
  else if (m.tipo === 'camaras') { x.strokeStyle = x.fillStyle = m.off ? '#7a3a28' : '#ff8a3a'; x.lineWidth = 2; x.strokeRect(-8, -6, 11, 11); x.beginPath(); x.moveTo(4, -1); x.lineTo(10, -5); x.lineTo(10, 4); x.closePath(); x.fill() }
  else if (m.tipo === 'falso') { x.fillStyle = '#ff5a48'; x.fillRect(-3, -3, 6, 6) }
 else if (m.tipo === 'sabotaje') { if (!m.listo) return x.restore(); x.strokeStyle = x.fillStyle = '#ffb52e'; x.lineWidth = 1.5; x.strokeRect(-6.5, -6.5, 13, 13); x.font = "14px 'VT323',monospace"; x.textAlign = 'center'; x.fillText(m.que === 'luz' ? 'L' : 'V', 0, 4.5) }
 else if (m.tipo === 'carcel') { x.strokeStyle = '#ffd27a'; x.lineWidth = 2; x.strokeRect(-6, -4, 12, 8) }
 else if (m.tipo === 'aqui') { x.fillStyle = x.strokeStyle = '#fff2c4'; x.lineWidth = 2.5; x.fillRect(-8, -6, 16, 12); const k = t * 1.1 % 1, a = x.globalAlpha; for (const q of [k, (k + .5) % 1]) { x.globalAlpha = a * (1 - q); x.strokeRect(-10 - q * 20, -8 - q * 20, 20 + q * 40, 16 + q * 40) } x.globalAlpha = a; x.fillStyle = '#04140a'; x.beginPath(); x.moveTo(0, 4); x.lineTo(-4.5, -3); x.lineTo(4.5, -3); x.closePath(); x.fill() } // adonde llevar a quien va a rastras
 else { const c = m.tipo === 'preso' ? '#ff3a22' : m.tipo === 'salida' ? '#eafff0' : m.off ? '#3f9a5e' : '#ffb52e'; x.fillStyle = c; x.strokeStyle = c; x.lineWidth = 2; if (m.tipo === 'emisora') { x.beginPath(); x.moveTo(0, -8); x.lineTo(6, 7); x.lineTo(-6, 7); x.closePath(); x.fill(); if (!m.off) for (const k of [9, 14]) { x.globalAlpha *= .4 + .6 * late; x.beginPath(); x.arc(0, -8, k, -2.5, -.6); x.stroke() } } else if (m.tipo === 'preso') { x.globalAlpha *= .45 + .55 * late; x.lineWidth = 3.5; x.beginPath(); x.moveTo(-7, -7); x.lineTo(7, 7); x.moveTo(7, -7); x.lineTo(-7, 7); x.stroke() } else { x.lineWidth = 2.5; x.strokeRect(-9 - late * 3, -9 - late * 3, 18 + late * 6, 18 + late * 6) } }
 if (!aqui) { x.globalAlpha = 1; x.font = "15px 'VT323',monospace"; x.textAlign = 'center'; x.fillStyle = '#eafff0'; x.fillText(m.y ? '▲ PLANTA 2' : '▼ PLANTA 1', 0, 29) } x.restore();
}
function pantalla_(yo, info) {
 const t = info.t, x = PANTALLAS.tine(base.getContext('2d')), VE = '#7dffa8', letra = (s, a, b, tam, c = VE, al = 'left') => { x.font = tam + "px 'VT323',Consolas,monospace"; x.textAlign = al; x.fillStyle = c; x.fillText(s, a, b) };
 if (idAntes !== yo.id) { idAntes = yo.id; golpe = 1 } // al cambiar de sitio, la señal se rompe un momento
 if (info.apagado) { x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = '#020a05'; x.fillRect(0, 0, W, H); x.fillStyle = '#7dffa8'; for (let i = 0; i < 260; i++) { x.globalAlpha = Math.random() * .22; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 14, 1.5) } x.globalAlpha = 1; letra('SIN SEÑAL', W / 2, H / 2 - 12, 40, t % 1 < .6 ? '#ff8a70' : '#7a3a2c', 'center'); letra('CORTE DE LUZ', W / 2, H / 2 + 16, 20, VE, 'center'); letra(info.apagado, W / 2, H / 2 + 42, Math.min(20, 760 / info.apagado.length), '#eafff0', 'center'); return fallos(fin.getContext('2d'), base, t, .5) }
 golpe = Math.max(0, golpe - .16); if (!calma && Math.random() < .05) salto = 2 + Math.random() * 3; salto = Math.max(0, salto - 1);
 fondo_(yo, info); x.shadowBlur = 0; x.globalAlpha = 1; x.drawImage(fondo, 0, 0);
 for (const o of info.objetos || []) { if (MUNDO.arriba(o.id) !== MUNDO.arriba(yo.id)) continue; const [a, b] = pos(o); x.fillStyle = '#ffd27a'; x.fillRect(X(a) - 1.5, Y(b) - 1.5, 3, 3) }
 for (const o of info.otros || []) { if (MUNDO.arriba(o.id) !== MUNDO.arriba(yo.id)) continue; const [a, b] = pos(o); x.fillStyle = o.color || '#ffb52e'; x.beginPath(); x.arc(X(a), Y(b), 4, 0, 7); x.fill() }
 if (info.meta) meta_(x, info.meta, t, MUNDO.arriba(yo.id)); for (const m of info.marcas || []) if (!info.mini || ['emisora', 'aqui', 'salida', 'preso', 'averia', 'ruido'].includes(m.tipo)) marca_(x, m, t, !!m.y === MUNDO.arriba(yo.id));
 if (!info.mini) nombres_(x, yo, info); const [a, b, r] = pos(yo), late = (t * 1.3) % 1; x.save(); x.translate(X(a), Y(b));
 x.strokeStyle = 'rgba(214,255,226,' + (1 - late) + ')'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 6 + late * 20, 0, 7); x.stroke();
 x.rotate(r); const c = x.createLinearGradient(0, 0, 0, -38); c.addColorStop(0, '#eafff080'); c.addColorStop(1, '#eafff000'); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.lineTo(-15, -30); x.lineTo(15, -30); x.fill(); // hacia dónde miras
 x.fillStyle = '#f4fff7'; x.strokeStyle = '#03140a'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -8); x.lineTo(5.5, 5.5); x.lineTo(0, 3); x.lineTo(-5.5, 5.5); x.closePath(); x.stroke(); x.fill(); x.restore();
 if (info.mini) return fallos(fin.getContext('2d'), base, t, Math.max(golpe, salto / 5)); /* el pequeño de los Panas: solo dónde estás y adónde vas */ leyenda_(x, info, t); x.shadowBlur = 0; x.fillStyle = '#04140bdd'; x.fillRect(0, 0, W, 21); x.fillRect(0, H - 22, W, 22);
 const txt = nombre(yo.id), roto = golpe > .1 ? [...txt].map(q => Math.random() < golpe * .7 ? '#%&/01█'[Math.random() * 7 | 0] : q).join('') : txt; letra((t % 1 < .6 ? '► ' : '  ') + 'ESTÁS EN: ' + roto, 7, H - 6, 18, '#eafff0');
 letra(info.meta ? 'VE A: ' + info.meta.nom : 'PLANO DEL EDIFICIO', 7, 16, 18, info.meta ? '#ffd27a' : VE); letra(MUNDO.arriba(yo.id) ? 'PLANTA 2' : 'PLANTA 1', W - 7, 16, 16, VE, 'right');
 fallos(fin.getContext('2d'), base, t, Math.max(golpe, salto / 5));
}
/* el mapa de las cámaras del guardia: las salas en su sitio y los mismos pasillos que hay de verdad, pero separados para leerlos de un vistazo.
 Cada pasillo va por su propio carril y entra por un lado de la sala. No salen los conductos, la planta de arriba ni los cuartos pequeños. */
let sitio, elige;
{ const m = $('map'), H = 10.5, caja = { 1: [50, 9, 19], 2: [28, 22, 17], 3: [72, 22, 17], 8: [92, 22, 14], zc: [50, 22, 12], 7: [11, 37, 16], 5: [50, 37, 21], 6: [89, 37, 20], 9: [24, 52, 20], 4: [50, 52, 22], 10: [76, 52, 20], 11: [32, 69, 19], 12: [68, 69, 19], zl: [11, 80, 15], za: [89, 80, 15], O: [50, 90, 18] };
 const EXTRA_ = { zc: 'Comedor', zl: 'Lavan-<br>dería', za: 'Almacén' }; // salas sin cámara a las que también dan los pasillos
 const pon = (b, id) => { const [x, y, w] = caja[id]; Object.assign(b.style, { left: x + '%', top: y + '%', width: w + '%', height: H + '%', minHeight: 0 }) };
 pon([...m.querySelectorAll('button')].find(b => !b.dataset.id), 'O'); for (const b of m.querySelectorAll('[data-id]')) pon(b, b.dataset.id);
 for (const id in EXTRA_) { const b = boton(EXTRA_[id], 0, 0); b.disabled = true; b.dataset.zona = id; if (id !== 'zc') b.classList.add('cerrada'); pon(b, id) }
 // [de, a, x del carril]: sale de una, baja por su carril y entra en la otra
 const CAMINOS = [[1, 2, 40], [1, 3, 60], ['zc', 2, 40], ['zc', 3, 60], [2, 7, 24], [2, 5, 33], [3, 5, 67], [3, 6, 76], [3, 8, 84], [7, 9, 11], [6, 10, 89], [9, 11, 27], [10, 12, 73], [4, 11, 43], [4, 12, 57], [11, 'O', 37], [12, 'O', 63]];
 const CORTES = [[[11, 52], [11, 80]], [[89, 52], [89, 80]], [[11, 80], [28, 80], [28, 69]], [[89, 80], [72, 80], [72, 69]]]; // los pasillos de la lavandería y el almacén, por donde no viene nadie
 sitio = id => id === 'I' || id === 'D' ? [id === 'I' ? 37 : 63, 81] : [caja[id][0], caja[id][1] + H / 2]; // dónde pone su punto el escáner: en el borde de abajo de la sala, o en mitad del pasillo de la puerta
 const s = m.querySelector('svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('preserveAspectRatio', 'none');
 const linea = (v, clase = '', mas = '') => `<polyline class="${clase}" ${mas} fill="none" vector-effect="non-scaling-stroke" points="${v.map(q => q.join()).join(' ')}"/>`;
 const aspa = ([x, y]) => linea([[x - 1.6, y - 2.1], [x + 1.6, y + 2.1]], 'aspa') + linea([[x - 1.6, y + 2.1], [x + 1.6, y - 2.1]], 'aspa');
 const v = CAMINOS.map(([a, b, x]) => [[caja[a][0], caja[a][1]], [x, caja[a][1]], [x, caja[b][1]], [caja[b][0], caja[b][1]]]);
 s.innerHTML = CORTES.map(q => linea(q, 'corte')).join('') + v.map(q => linea(q, 'borde')).join('') + v.map((q, i) => linea(q, 'via', `data-u="${CAMINOS[i][0]} ${CAMINOS[i][1]}"`)).join('') + [[11, 65], [89, 65], [24, 80], [76, 80]].map(aspa).join('');
 /* al elegir una cámara se encienden sus caminos y las salas a las que llevan. Y cada nombre, si la letra es más ancha de la cuenta, encoge hasta caber */
 elige = id => { const lado = new Set(); for (const l of [...s.querySelectorAll('.via')]) { const [a, b] = l.dataset.u.split(' '), si = !l.dataset.u.includes('zc') && (a === String(id) || b === String(id)); l.classList.toggle('viva', si); if (si) { lado.add(a === String(id) ? b : a); s.insertBefore(l, s.querySelector('.aspa')) } }
  for (const b of m.querySelectorAll('button')) { b.classList.toggle('vecina', lado.has(b.dataset.id || (b.dataset.zona ? '' : 'O'))); b.style.fontSize = ''; const k = (b.clientWidth - 4) / b.scrollWidth; if (b.clientWidth && b.scrollWidth > b.clientWidth) b.style.fontSize = parseFloat(getComputedStyle(b).fontSize) * k + 'px' } };
 addEventListener('resize', () => { if (window.S !== null && !m.hidden) elige(m.querySelector('.on')?.dataset.id) });
 m.querySelector('.estado').style.cssText = 'top:3%;left:2%;right:auto'; m.querySelector('.aviso').style.cssText = 'top:3%;left:auto;right:2%' }
return { sitio, elige, dibuja, imagen, aparato, fallos, pos, nombre, LINEAS, CONTORNO, X, Y, E, base, fondo };
})();
