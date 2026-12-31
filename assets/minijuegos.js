/* ===== MINIJUEGOS DE «EN ANTENA» =====
 Romper y arreglar se hace con las manos. Cada avería tiene el suyo: los plomos se suben en el orden en que se encienden, el ventilador se
 arranca a manivela y la puerta se clava a golpes; el Pana, para romper, tiene que acertar las teclas antes de que se le pase el arranque.
 MINI.crea(tipo, { sube(d), falla() }) da { tipo, tick(dt), tecla(k), dibuja(c, w) }. sube: cuánto se avanza (de 0 a 1); falla: se ha oído.
 Quien lleva la cuenta de verdad es el anfitrión (assets/antena.js). El dibujo ocupa 230 x 104. */
window.MINI = (() => {
const VE = '#7dffa8', CL = '#eafff0', NA = '#ffb52e', RO = '#ff5a48', TE = '#0c3a22', W = 230;
const az = n => Math.random() * n | 0, zumba = (f, v = .05, d = .09) => audio && son('square', f, f * .98, d, v, 0);

function plomos({ sube, falla }) { // se encienden en un orden; se repite con 1, 2, 3 y 4
 let sec = [], i = 0, t = 0, fase = 'mira', ronda = 0, mal = 0, dado = 0; const PASO = .5;
 const nueva = () => { const n = ronda ? 4 : 3; sec = []; while (sec.length < n) { const q = az(4); if (q !== sec[sec.length - 1]) sec.push(q) } i = 0; t = -.45; fase = 'mira'; dado = -1 }; nueva();
 return { pista: () => fase === 'toca' ? String(sec[i] + 1) : null, tipo: 'luz', tick(dt) { mal = Math.max(0, mal - dt); t += dt; if (fase === 'mira') { const k = Math.floor(t / PASO); if (k !== dado && t > 0 && k < sec.length) { dado = k; zumba(300 + sec[k] * 110) } if (t > sec.length * PASO) { fase = 'toca'; t = 0 } } else if (fase === 'bien' && t > .35) { ronda++; nueva() } },
  tecla(k) { if (!/^[1-4]$/.test(k)) return false; if (fase !== 'toca') return true; const q = +k - 1; if (q === sec[i]) { i++; zumba(300 + q * 110); tocar('boton', .5, 0, 0, .1); sube(1 / 7); if (i >= sec.length) { fase = 'bien'; t = 0 } } else { mal = .5; falla(); nueva() } return true },
  dibuja(c, w) { w(fase === 'mira' ? 'FÍJATE EN EL ORDEN' : fase === 'bien' ? 'BIEN' : MOVIL ? 'REPITE EL ORDEN' : 'REPÍTELO: TECLAS 1 A 4', 8, 15, 13, mal > 0 ? RO : CL); const luce = fase === 'mira' && t > 0 && t % PASO < PASO * .72 ? sec[Math.floor(t / PASO)] : -1; for (let q = 0; q < 4; q++) { const x = 22 + q * 49, on = luce === q, ya = fase !== 'mira' && sec.slice(0, i).includes(q); c.fillStyle = mal > 0 ? '#3a0c08' : on ? NA : TE; c.fillRect(x, 25, 38, 46); c.fillStyle = on ? '#fff3cf' : ya ? VE : '#1f6b3c'; c.fillRect(x + 12, on || ya ? 30 : 49, 14, 17); w(String(q + 1), x + 19, 86, 15, on ? NA : VE, 'center') } } };
}

function manivela({ sube, falla }) { // A y D por turnos: ni tan lento que se pare ni tan rápido que se cale
 let v = 0, ult = '', giro = 0, junta = 0, cala = 0; const A = .5, B = .8;
 return { pista: () => v < .66 ? ult === 'a' ? 'd' : 'a' : null, tipo: 'aire', tick(dt) { cala = Math.max(0, cala - dt); v = Math.max(0, v - dt * (.24 + v * .3)); giro += v * dt * 16; if (v > A && v < B && !cala) { junta += dt / 4.2; if (junta > .05) { sube(junta); junta = 0 } } if (v > .96) { v = .12; cala = .8; falla() } },
  tecla(k) { k = k === 'arrowleft' ? 'a' : k === 'arrowright' ? 'd' : k; if (k !== 'a' && k !== 'd') return false; if (!cala && k !== ult) { ult = k; v = Math.min(1, v + .125); tocar('boton', .2, k === 'a' ? -.3 : .3, 0, .1); zumba(90 + v * 160, .03, .06) } return true },
  dibuja(c, w) { w(cala ? 'SE HA CALADO' : v < A ? 'A Y D POR TURNOS: MÁS RÁPIDO' : v < B ? 'ASÍ, MANTÉN EL RITMO' : 'DEMASIADO RÁPIDO', 8, 15, 13, cala || v >= B ? RO : v > A ? VE : CL); c.save(); c.translate(48, 58); c.strokeStyle = '#1f6b3c'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.stroke(); c.rotate(giro); c.fillStyle = cala ? RO : VE; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(9, -27); c.lineTo(-5, -27); c.fill() } c.restore(); c.fillStyle = TE; c.fillRect(96, 44, 122, 18); c.fillStyle = '#1f6b3c'; c.fillRect(96 + 122 * A, 44, 122 * (B - A), 18); c.fillStyle = v > A && v < B ? CL : NA; c.fillRect(96 + 121 * v - 1.5, 39, 4, 28); for (const [q, x] of [['A', 120], ['D', 194]]) w(q, x, 86, 17, ult === q.toLowerCase() ? '#3f7a52' : CL, 'center') } };
}

function clavos({ sube, falla }) { // espacio cuando la marca pasa por lo verde
 let n = 0, t = 0, z = .5, golpe = 0, mal = 0; const pos = () => .5 + .5 * Math.sin(t * (2.5 + n * .4)), ancho = () => Math.max(.13, .24 - n * .025), otra = () => { z = .16 + Math.random() * .68 }; otra();
 return { pista: () => Math.abs(pos() - z) < ancho() * .3 ? ' ' : null, tipo: 'puerta', tick(dt) { t += dt; golpe = Math.max(0, golpe - dt * 4); mal = Math.max(0, mal - dt) },
  tecla(k) { if (k !== ' ') return false; golpe = 1; if (Math.abs(pos() - z) < ancho() / 2 + .012) { n++; tocar('cierra_madera1', .6, 0, 0, .2); sube(.25); otra() } else { mal = .4; falla() } return true },
  dibuja(c, w) { w(mal > 0 ? 'TE HAS DADO EN EL DEDO' : MOVIL ? 'EL PUÑO, CUANDO PASE POR LO VERDE' : 'ESPACIO CUANDO PASE POR LO VERDE', 8, 15, 13, mal > 0 ? RO : CL); c.fillStyle = TE; c.fillRect(14, 58, 202, 16); c.fillStyle = '#2f9a56'; c.fillRect(14 + 202 * (z - ancho() / 2), 58, 202 * ancho(), 16); c.fillStyle = CL; c.fillRect(14 + 202 * pos() - 1.5, 53, 3.5, 26); for (let i = 0; i < 4; i++) { c.fillStyle = i < n ? VE : '#1f6b3c'; const x = 74 + i * 26, h = i < n ? 6 : 17; c.fillRect(x, 44 - h, 4, h); c.fillRect(x - 4, 42 - h, 12, 3.5) } w('[ESPACIO]', 115, 91, 13, golpe > .3 ? NA : '#7fd098', 'center') } };
}

function zarpazos({ sube, falla }) { // el Pana: la tecla que toca, antes de que se acabe el arranque
 const T = ['w', 'a', 's', 'd'], FL = { w: '▲', a: '◄', s: '▼', d: '►' }; let l = [], i = 0, t = 0, mal = 0; const PLAZO = 1.15; while (l.length < 24) { const q = T[az(4)]; if (q !== l[l.length - 1]) l.push(q) }
 return { pista: () => mal > .15 ? null : l[i % l.length], tipo: 'rompe', tick(dt) { mal = Math.max(0, mal - dt); if ((t += dt) > PLAZO + (i ? 0 : .8)) { t = 0; mal = .35; falla(); i++ } },
  tecla(k) { k = { arrowup: 'w', arrowleft: 'a', arrowdown: 's', arrowright: 'd' }[k] || k; if (!T.includes(k)) return false; if (mal > .15) return true; if (k === l[i % l.length]) { sube(1 / 8); tocar('taquilla_cierra', .45, 0, 0, .25) } else { mal = .4; falla() } i++; t = 0; return true },
  dibuja(c, w) { w(mal > 0 ? 'SE TE HA ESCAPADO' : MOVIL ? 'DESTRÓZALO: LA FLECHA QUE TOCA' : 'DESTRÓZALO: LA TECLA QUE TOCA', 8, 15, 13, mal > 0 ? RO : '#ffd27a'); for (let q = 0; q < 5; q++) { const k = l[(i + q) % l.length], x = 34 + q * 42, on = !q; c.fillStyle = on ? mal > 0 ? '#5a120c' : '#5a2a10' : '#0a1f14'; c.fillRect(x - 16, on ? 26 : 32, 32, on ? 42 : 30); c.strokeStyle = on ? NA : '#1f6b3c'; c.lineWidth = 1.5; c.strokeRect(x - 16, on ? 26 : 32, 32, on ? 42 : 30); w(k.toUpperCase(), x, on ? 50 : 52, on ? 25 : 17, on ? CL : '#4f8a62', 'center'); if (on) w(FL[k], x, 63, 11, NA, 'center') } c.fillStyle = TE; c.fillRect(14, 78, 202, 6); c.fillStyle = RO; c.fillRect(14, 78, 202 * Math.max(0, 1 - t / (PLAZO + (i ? 0 : .8))), 6) } };
}
return { crea: (tipo, o) => ({ luz: plomos, aire: manivela, puerta: clavos, rompe: zarpazos })[tipo](o), W, H: 104 };
})();
