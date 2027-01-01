/* ===== LO QUE LLEVAS ENCIMA =====
 Una pantalla igual que la del plano (misma caja, mismo verde, mismos fallos) con la pila y cuatro huecos. Los iconos son
 los modelos de verdad, fotografiados por O3D.icono y pasados a fósforo.
 También salen de aquí los avisos de acción, [E] Esconderse y compañía: pantallitas del mismo aparato. */
window.MOCHILA = (() => {
const PX = 400 / 172, ANCHO = 250, ALTO = 48.6, W = Math.round(ANCHO * PX), H = Math.round(ALTO * PX), AN = 215, AL = 41.8; // AN x AL: lo que ocupa en pantalla. // la misma escala que el plano: letras y píxeles del mismo tamaño
const VE = '#7dffa8', CLARO = '#eafff0', ROJO = '#ff8a70', X0 = 140, PASO = 108, LADO = 100, Y0 = 25, ALTOP = 81;
const OBJETOS = { // modelo, nombre, cómo se le hace la foto y cuánto pesa al caer
 pila: { modelo: 'sa_pilas', nombre: 'Pilas', foto: { yaw: .55, alza: .62, centro: [0, .028, 0], alto: .2 }, tono: [.8, .76, .72], peso: .35 },
 fusible: { modelo: 'sa_fusible', nombre: 'Fusible', foto: { yaw: .6, alza: .5, centro: [0, .036, 0], alto: .225 }, tono: [.85, .8, .74], peso: .4 },
 gasolina: { modelo: 'sa_bidon', nombre: 'Gasolina', foto: { yaw: .5, alza: .22, centro: [0, .222, 0], alto: .545 }, tono: [.78, .62, .56], peso: 1 },
 refresco: { modelo: 'sa_refresco', nombre: 'Refresco', foto: { yaw: .5, alza: .3, centro: [0, .058, 0], alto: .15 }, tono: [.85, .75, .7], usa: 'Q BEBER' },
 lata: { modelo: 'sa_lata', nombre: 'Lata vacía', foto: { yaw: .6, alza: .55, centro: [0, .03, 0], alto: .13 }, tono: [.8, .72, .68], usa: 'Q LANZAR' },
 ladrillo: { modelo: 'sa_ladrillo', nombre: 'Ladrillo', foto: { yaw: .55, alza: .5, centro: [0, .035, 0], alto: .26 }, tono: [.36, .37, .34], peso: .8, usa: 'Q LANZAR' },
 botella: { modelo: 'sa_botella', nombre: 'Botella', foto: { yaw: .4, alza: .25, centro: [0, .125, 0], alto: .31 }, tono: [.8, .85, .78], peso: .4, usa: 'Q LANZAR' },
 moneda: { modelo: 'sa_moneda', nombre: 'Moneda', foto: { yaw: .5, alza: .9, centro: [0, .004, 0], alto: .06 }, tono: [1, .85, .5] },
 botiquin: { modelo: 'sa_botiquin', nombre: 'Botiquín', foto: { yaw: .5, alza: .72, centro: [0, .062, .01], alto: .44 }, tono: [.82, .77, .68], peso: .6, usa: 'Q CURAR' },
 cinta: { modelo: 'sa_cinta', nombre: 'Cinta maestra', foto: { yaw: .5, alza: .8, centro: [0, .013, 0], alto: .2 }, tono: [.86, .8, .74], peso: .4 },
 llave: { modelo: 'sa_llave', nombre: 'Llave inglesa', foto: { yaw: .6, alza: .7, centro: [0, .01, 0], alto: .27 }, tono: [.62, .6, .56], peso: .5 },
 cepo: { modelo: 'sa_cepo_suelto', nombre: 'Cepo', foto: { yaw: .5, alza: .85, centro: [0, .02, .03], alto: .4 }, tono: [.7, .6, .52], peso: .8, usa: 'Q PONER' },
 radio: { modelo: 'sa_radio', nombre: 'Radio', foto: { yaw: .45, alza: .3, centro: [.02, .19, 0], alto: .46 }, tono: [.8, .74, .66], peso: .5, usa: 'Q ENCENDER' }
};
const lz = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const letra = (x, s, a, b, tam, c = VE, al = 'left') => { x.font = tam + "px 'VT323',Consolas,monospace"; x.textAlign = al; x.fillStyle = c; x.fillText(s, a, b) };
const vidrio = (x, w, h) => { // el fondo verde con su cuadrícula
 const f = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .65); f.addColorStop(0, '#0b2a18'); f.addColorStop(1, '#020805'); x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = f; x.fillRect(0, 0, w, h);
 x.strokeStyle = '#17442a'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= w; i += 20) { x.moveTo(i + .5, 0); x.lineTo(i + .5, h) } for (let j = 0; j <= h; j += 20) { x.moveTo(0, j + .5); x.lineTo(w, j + .5) } x.stroke();
};
const fotos = {};
function foto(tipo) { // el icono en verde: encendido (en la mano) y apagado. Se hace una vez, con el modelo ya cargado
 if (fotos[tipo]) return fotos[tipo]; const m = O3D.icono(OBJETOS[tipo].modelo, OBJETOS[tipo].foto), n = 192, mete = x => x.drawImage(m, 10, 10, n - 20, n - 20);
 const silueta = lz(n, n), s = silueta.getContext('2d'); mete(s); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, n, n);
 const hace = (brillo, tinte, fondo, canto) => { // luces y sombras del modelo, un solo color, y el contorno marcado
  const v = lz(n, n), x = v.getContext('2d'); x.filter = `grayscale(1) contrast(1.35) brightness(${brillo})`; mete(x); x.filter = 'none'; x.globalCompositeOperation = 'multiply'; x.fillStyle = tinte; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'screen'; x.fillStyle = fondo; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'destination-in'; x.drawImage(silueta, 0, 0);
  const c = lz(n, n), y = c.getContext('2d'); for (let i = 0; i < 12; i++) y.drawImage(silueta, Math.cos(i * Math.PI / 6) * 3, Math.sin(i * Math.PI / 6) * 3); y.globalCompositeOperation = 'source-in'; y.fillStyle = canto; y.fillRect(0, 0, n, n); y.globalCompositeOperation = 'source-over'; y.drawImage(v, 0, 0); return c };
 return fotos[tipo] = { c: hace(1.9, '#a8ffc6', '#0f4425', '#d6ffe2'), o: hace(1.3, '#5fc381', '#08210f', '#3f9a5e') };
}

/* ---------- avisos: [E] Esconderse ---------- */
const visto = {}, cajas = {}; // cada sitio de la pantalla recuerda su último aviso, para que aparezcan y se vayan sin saltar
function escribe(v, tam, rojo) { // la pantallita de un aviso, quieta; los fallos se le echan encima después
 const px = tam * PX, m = lz(1, 1).getContext('2d'), mide = s => { m.font = px + "px 'VT323',Consolas,monospace"; return m.measureText(s).width }, tw = v.letra ? Math.max(px * .78, mide(v.letra) + px * .4) : 0, w = Math.ceil(px * .4 * 2 + tw + (tw ? px * .35 : 0) + mide(v.texto)), h = Math.round(px * 1.32);
 const b = v.base = lz(w, h), x = PANTALLAS.tine(b.getContext('2d')), c = rojo ? ROJO : CLARO, q = px * .4; vidrio(x, w, h); v.fin = lz(w, h); v.w = Math.round(w / PX); v.h = h / PX; x.shadowColor = rojo ? '#ff5a48' : '#4dff8c'; x.shadowBlur = baja ? 0 : 5;
 if (tw) { x.fillStyle = rojo ? '#ff8a70' : '#9dffbd'; x.fillRect(q, h * .15, tw, h * .7); x.shadowBlur = 0; letra(x, v.letra, q + tw / 2, h / 2 + px * .29, px, '#04140b', 'center'); x.shadowBlur = baja ? 0 : 5 } // la tecla, en negativo
 letra(x, v.texto, q + tw + (tw ? px * .35 : 0), h / 2 + px * .29, px, c); x.shadowBlur = 0;
}
function aviso(g, sitio, tecla, texto, x, y, dt, tam = 14, rojo = false) { // x, y: el centro
 const v = visto[sitio] = visto[sitio] || { k: 0, t: 0, pintado: -1, golpe: 0, texto: '', letra: '' }; v.t += dt;
 if (texto && (texto !== v.texto || tecla !== v.letra || rojo !== v.rojo)) { v.texto = texto; v.letra = tecla; v.rojo = rojo; v.k = Math.min(v.k, .3); v.golpe = 1; v.base = null }
 v.k += ((texto ? 1 : 0) - v.k) * Math.min(1, dt * (texto ? 13 : 10)); if (v.k < .02) { v.k = 0; return } if (!v.texto) return;
 const f = document.fonts?.status; if (!v.base || v.fuente !== f || v.piel !== PANTALLAS.clave) { v.fuente = f; v.piel = PANTALLAS.clave; escribe(v, tam, rojo); v.pintado = -1 }
 if (v.pintado < 0 || v.t - v.pintado > (baja ? .14 : .08)) { v.pintado = v.t; v.golpe = Math.max(0, v.golpe - .3); if (!calma && Math.random() < .03) v.golpe = .45; PLANO.fallos(v.fin.getContext('2d'), v.base, v.t, v.golpe * .7) }
 const clave = v.w + 'x' + v.h + PANTALLAS.clave, c = cajas[clave] = cajas[clave] || PLANO.aparato(v.w, v.h, 2.5);
 g.save(); g.globalAlpha = Math.min(1, v.k * 1.3); g.translate(x, y); g.scale(1, Math.min(1, .08 + v.k * 1.02)); // se enciende como un tubo: de una raya a la imagen entera
 g.drawImage(c.caja, -v.w / 2 - 20, -v.h / 2 - 20, v.w + 40, v.h + 40); g.drawImage(v.fin, -v.w / 2, -v.h / 2, v.w, v.h); if (c.encima) g.drawImage(c.encima, -v.w / 2 - 20, -v.h / 2 - 20, v.w + 40, v.h + 40); g.restore();
}

/* ---------- la pantalla de los huecos ---------- */
const base = lz(W, H), fin = lz(W, H); let F = null, marco = null;
const nueva = () => ({ golpe: 1, lleno: 0, pintado: -1, sel: -1, pozos: Array.from({ length: 4 }, () => ({ tipo: null, antes: null, roto: 0 })) });
function golpe(f = 1) { if (F) { F.golpe = Math.max(F.golpe, f); F.lleno = 1.4; F.pintado = -1 } } // no cabe nada más
function roto(x, img, a, b, n, f, alfa) { // un icono que entra o se va a tiras
 x.globalAlpha = alfa; if (f < .05 || calma) { x.drawImage(img, a, b, n, n); x.globalAlpha = 1; return }
 const k = 9, s = img.width / k; for (let i = 0; i < k; i++) if (Math.random() > f * .55) x.drawImage(img, 0, i * s, img.width, s, a + (Math.random() - .5) * f * 46, b + i * n / k, n, n / k); x.globalAlpha = 1;
}
function pinta(e) {
 const x = base.getContext('2d'), t = e.t, baja_ = e.pila < .2, brillo = baja ? 0 : 5, parpadea = calma || t % .7 < .45; vidrio(x, W, H);
 // la pila, a segmentos
 const cp = e.recarga > 0 ? VE : baja_ ? '#ff5a48' : VE, bx = 14, by = 55, bw = 96, bh = 36, nivel = e.recarga > 0 ? 1 - e.recarga / 1.6 : e.pila; letra(x, e.recarga > 0 ? 'CAMBIO' : 'PILA', bx, 46, 20, '#7fd098'); x.shadowColor = cp; x.shadowBlur = brillo; x.strokeStyle = cp; x.lineWidth = 2; x.strokeRect(bx, by, bw, bh); x.fillStyle = cp; x.fillRect(bx + bw + 1, by + 11, 6, bh - 22);
 const llenos = Math.ceil(Math.max(0, nivel) * 8 - .01); for (let i = 0; i < 8; i++) { const on = i < llenos && (!baja_ || e.recarga > 0 || parpadea); x.shadowBlur = on ? brillo : 0; x.fillStyle = on ? cp : '#0a2415'; x.fillRect(bx + 5 + i * 11, by + 5, 8, bh - 10) }
 if (e.recarga <= 0) letra(x, Math.max(0, Math.round(e.pila * 100)) + '%', bx + bw + 6, 46, 22, baja_ ? ROJO : CLARO, 'right');
 F.pozos.forEach((p, i) => { // los cuatro huecos
  const a = X0 + i * PASO, mano = i === e.sel, n = 76; x.shadowBlur = brillo; x.shadowColor = '#4dff8c'; x.fillStyle = mano ? '#1f6b3c' : '#06180d'; x.strokeStyle = mano ? '#d6ffe2' : '#3f9a5e'; x.lineWidth = mano ? 2.4 : 1.4; x.fillRect(a, Y0, LADO, ALTOP); x.strokeRect(a, Y0, LADO, ALTOP); x.shadowBlur = 0;
  x.save(); x.beginPath(); x.rect(a + 1, Y0 + 1, LADO - 2, ALTOP - 2); x.clip(); const q = a + (LADO - n) / 2, z = Y0 + (ALTOP - n) / 2 + 2;
  if (p.tipo) roto(x, foto(p.tipo)[mano ? 'c' : 'o'], q, z, n, p.roto, 1); else { if (p.antes && p.roto > .05) roto(x, foto(p.antes).c, q, z, n, 1.2 - p.roto, p.roto); else letra(x, 'VACÍO', a + LADO / 2, Y0 + ALTOP / 2 + 6, 18, mano ? '#7fd098' : '#2c7044', 'center') } x.restore();
  p.roto = Math.max(0, p.roto - .2); letra(x, i + 1, a + 6, Y0 + 17, 20, mano ? CLARO : '#6fbf85');
 });
 x.fillStyle = '#04140bdd'; x.fillRect(0, 0, W, 20); const son = e.huecos.filter(Boolean).length, lleno = F.lleno > 0;
 const s = e.huecos[e.sel]; letra(x, (t % 1 < .6 ? '► ' : '  ') + (s ? OBJETOS[s].nombre.toUpperCase() : 'VACÍO'), 7, 17, MOVIL ? 25 : 20, CLARO); if (s) letra(x, (OBJETOS[s].usa ? (MOVIL ? OBJETOS[s].usa.replace(/^Q /, '') : OBJETOS[s].usa) + ' · ' : '') + (MOVIL ? 'MANTÉN: SOLTAR' : 'G SOLTAR'), MOVIL ? W - 7 : X0 + 2 * PASO + 22, 17 - !MOVIL, MOVIL ? 23 : 18, VE, lleno || !MOVIL ? 'center' : 'right');
 if (lleno || !MOVIL) letra(x, (lleno ? 'LLENO ' : 'CARGA ') + son + '/4', W - 7, 16, 18, lleno ? ROJO : VE, 'right');
}
const agranda = g => { if (MOVIL) { g.translate(-BANDA * .3, 360); g.scale(1.18, 1.18); g.translate(0, -360) } }; // en el móvil, más grande; `hueco`, en tactil.js, cuenta con ello
function dibuja(g, e) { // e: {huecos, sel, pila, recarga, dt, t, esconde}
 if (!F) { F = nueva(); F.pozos.forEach((p, i) => p.tipo = e.huecos[i]) } if (!marco) marco = PLANO.aparato(AN, AL); F.lleno = Math.max(0, F.lleno - e.dt);
 F.pozos.forEach((p, i) => { if (p.tipo !== e.huecos[i]) { p.antes = p.tipo; p.tipo = e.huecos[i]; p.roto = 1; F.golpe = Math.max(F.golpe, .35); F.pintado = -1 } }); if (F.sel !== e.sel) { F.sel = e.sel; F.pintado = -1 }
 if (e.esconde > .98) return; // escondido no se mira la mochila
 if (F.pintado < 0 || e.t < F.pintado || e.t - F.pintado > (baja ? .14 : .08)) { F.pintado = e.t; F.golpe = Math.max(0, F.golpe - .16); if (!calma && Math.random() < .03) F.golpe = Math.max(F.golpe, .4); pinta(e); PLANO.fallos(fin.getContext('2d'), base, e.t, F.golpe) }
 const px = 10, py = 341 - AL + e.esconde * 85; g.save(); agranda(g); g.drawImage(marco.caja, px - 20, py - 20, AN + 40, AL + 40); g.globalAlpha = calma ? 1 : .93 + .07 * Math.sin(e.t * 40) * Math.random(); g.drawImage(fin, px, py, AN, AL); g.globalAlpha = 1; g.drawImage(marco.cristal, px - 20, py - 20, AN + 40, AL + 40); g.restore();
}

/* ---------- salud, aguante y monedas: una pantallita encima de la otra ---------- */
const EH = 40, eBase = lz(W, EH), eFin = lz(W, EH); let eMarco = null, eT = -1, eGolpe = 0, eAntes = 1;
function estado(g, e) { // e: {vida, aire, azucar, monedas, sinAire, t, esconde}
 const al = EH / PX * AN / ANCHO; if (!eMarco) eMarco = PLANO.aparato(AN, al, 3.5); if (e.vida < eAntes - .01) eGolpe = 1; eAntes = e.vida; if (e.esconde > .98) return;
 if (e.t < eT || e.t - eT > (baja ? .14 : .08)) {
  eT = e.t; eGolpe = Math.max(0, eGolpe - .16); const x = eBase.getContext('2d'), parp = calma || e.t % .6 < .4; vidrio(x, W, EH);
  const barra = (txt, a, v, c, n = 10) => { letra(x, txt, a, 27, MOVIL ? 25 : 20, c === VE ? MOVIL ? '#a9e6b8' : '#7fd098' : c); const b = a + txt.length * (MOVIL ? 10.6 : 8.6) + 8, llenos = Math.ceil(v * n - .02); for (let i = 0; i < n; i++) { const on = i < llenos && (c !== '#ff5a48' || parp); x.shadowColor = c; x.shadowBlur = on && !baja ? 5 : 0; x.fillStyle = on ? c : '#0a2415'; x.fillRect(b + i * 14, 11, 11, 18) } x.shadowBlur = 0 };
  barra('SALUD', 12, e.vida, e.vida < .3 ? '#ff5a48' : VE); barra('AGUANTE', 224, e.aire, e.sinAire ? '#ff5a48' : e.azucar > 0 ? '#59c7d6' : VE); // en azul, con el azúcar dentro no se gasta
  x.fillStyle = '#ffd27a'; x.shadowColor = '#ffb52e'; x.shadowBlur = baja ? 0 : 5; x.beginPath(); x.arc(486, 20, 8, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = '#2a1c04'; x.fillRect(484.5, 14, 3, 12); letra(x, 'x' + e.monedas, 502, 27, 22, '#ffd27a'); PLANO.fallos(eFin.getContext('2d'), eBase, e.t, eGolpe);
 }
 const px = 10, py = 341 - AL - al - 11 + e.esconde * 105; g.save(); agranda(g); g.drawImage(eMarco.caja, px - 20, py - 20, AN + 40, al + 40); g.drawImage(eFin, px, py, AN, al); g.drawImage(eMarco.cristal, px - 20, py - 20, AN + 40, al + 40); g.restore();
}

return { OBJETOS, dibuja, estado, aviso, golpe, foto, reinicia: () => { F = null; for (const k in visto) delete visto[k] } };
})();
