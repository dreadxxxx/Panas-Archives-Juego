/* ===== LA SALA DE ESPERA =====
 Todos de pie en el Estudio, cada uno como lo que ha elegido: los guardias a la izquierda y los Panas a la derecha, con su nombre encima.
 La usan los dos modos en línea (antena_vista.js y multi.js). Ellos llevan la red y las normas; aquí solo se ve quién es quién y se elige.
 SALA.abre({ codigo, host, yo, papeles: [{ v, nom, sub, max }], gente(): [{ k, nom, v, bot, listo, carga }], elige(v), listo(si), empezar(), echa(k), sal(), bots }) */
window.SALA = (() => {
const COLOR = ['#7dffa8', '#7dc8ff', '#ffd27a', '#ff9ad0']; // los mismos que en la partida
const hace = (tag, clase, txt) => { const e = document.createElement(tag); if (clase) e.className = clase; if (txt != null) e.textContent = txt; return e };
let D = null, t = 0, foco = null; const figuras = new Map(), caja = hace('div'); caja.id = 'sala'; caja.hidden = true; $('stage').append(caja);
const cod = hace('b'), copia = hace('button', 'sl-copia', 'Copiar'), cuantos = hace('span', 'sl-cuantos'), papeles = hace('div', 'sl-papeles'), mandos = hace('div', 'sl-mandos'), estado = hace('p', 'sl-estado'), lista = hace('ul', 'sl-lista');
estado.setAttribute('aria-live', 'polite'); { const c = hace('div', 'sl-codigo'); const guia = hace('button', 'sl-guia', '? Cómo se juega'); guia.onclick = () => GUIA.abre(); caja.guia = guia; c.append(hace('span', '', 'SALA'), cod, copia, cuantos, guia); caja.append(c, lista, papeles, mandos, estado) }
copia.onclick = async () => { try { await navigator.clipboard.writeText(D.codigo); copia.textContent = 'Copiado' } catch { copia.textContent = D.codigo } setTimeout(() => copia.textContent = 'Copiar', 1500) };

/* la foto de cada guardia, para elegirlo */
const CARNET = {}, carnet = i => { const n = PERSONAS[i]; if (CARNET[i] || !window.MODELOS?.[n]) return CARNET[i]; const u = O3D.foto(n, { anim: 'quieto', t: 1, yaw: .2, cuadro: 'cara', clave: 'carnet' }).toDataURL(); if (!O3D.desnudo(n)) return CARNET[i] = u; clearTimeout(carnet.t); carnet.t = setTimeout(() => D && pinta(), 700); return u }; // aún sin su piel ni su pelo: se repite en un momento
function abre(d) {
 D = d; t = 0; firmas = {}; figuras.clear(); caja.hidden = false; $('ov').hidden = true; $('red').hidden = true; cod.textContent = d.codigo; copia.hidden = d.codigo.length !== 4 || d.codigo === 'SOLO'; estado.textContent = ''; caja.guia.hidden = !d.traje; pinta(); if (d.traje) GUIA.primera();
 cargaGente().then(() => D && pinta()); // con las caras, cuando ya están
}
function cierra(empieza) { if (!D) return; D = null; caja.hidden = true; figuras.clear(); if (!empieza) $('ov').hidden = false }
const di = s => { estado.textContent = s };
const esG = v => String(v)[0] === 'g', color = (q, l) => esG(q.v) ? COLOR[l.filter(p => esG(p.v)).indexOf(q) % 4] : '#ff8a70';

/* cada panel se rehace solo si cambia lo que enseña: mientras carga el edificio llegan avisos sin parar, y rehacerlo todo atascaba los móviles */
let firmas = {}; const cambia = (n, ...q) => { const s = JSON.stringify(q); return firmas[n] !== s && (firmas[n] = s, true) };
function pinta() {
 if (!D) return; const l = D.gente(), yo = l.find(q => q.k === D.yo), reales = l.filter(q => !q.bot);
 cuantos.textContent = reales.length + (reales.length === 1 ? ' jugador' : ' jugadores');
 if (cambia('lista', D.host, l.map(q => [q.k, q.nom, q.v, q.bot, q.listo, q.carga, q.carga === false && q.pc]))) lista.replaceChildren(...l.map(q => { const li = hace('li', q.bot ? 'bot' : q.listo && q.carga !== false ? 'listo' : ''); const n = hace('b', '', q.nom + (q.k === D.yo ? ' (tú)' : '')); n.style.color = color(q, l); li.append(n, hace('span', '', D.papeles.find(p => p.v === q.v)?.nom || '?'), hace('i', '', q.bot ? 'ordenador' : q.carga === false ? 'cargando' + (q.pc ? ' ' + q.pc + '%' : '') : q.listo ? 'listo' : 'eligiendo'));
  if (D.host && !q.bot && q.k !== D.yo) { const x = hace('button', 'sl-echa', '×'); x.title = 'Sacar a ' + q.nom; x.setAttribute('aria-label', x.title); x.onclick = () => D.echa(q.k); li.append(x) } return li }));
 papeles.classList.toggle('dos', D.papeles.length > 7); const foc = papeles.contains(document.activeElement) ? document.activeElement.dataset.v : null;
 if (cambia('papeles', D.yo, D.maxPanas, D.papeles, l.map(q => [q.k, q.nom, q.v, q.bot]))) papeles.replaceChildren(...D.papeles.map(p => { const suyos = l.filter(q => q.v === p.v && !q.bot), mio = yo?.v === p.v, lleno = !mio && (suyos.length >= p.max || esG(p.v) && !esG(yo?.v) && l.filter(q => esG(q.v) && !q.bot).length >= p.max || !esG(p.v) && (!yo || esG(yo.v)) && l.filter(q => !esG(q.v) && !q.bot).length >= D.maxPanas), b = hace('button', 'sl-papel' + (mio ? ' mio' : '') + (p.v === 'g' ? ' guardia' : p.img ? ' clase' : '')); b.dataset.v = p.v; b.disabled = lleno || p.cerrado || p.fijo && !mio; if (p.cerrado) b.classList.add('cerrado'); b.setAttribute('aria-pressed', mio);
  if (p.img) { const f = hace('i', 'sl-cara sl-cosa'); f.style.backgroundImage = `url(${p.img})`; b.append(f) } else if (p.cerrado) b.append(hace('i', 'sl-nadie', '?')); else if (p.v !== 'g') { const f = hace('i', 'sl-cara'); try { f.style.backgroundImage = `url(${retrato(p.nom)})` } catch {} b.append(f) }
  b.append(hace('b', '', p.nom + (p.max > 1 && !p.img ? ` ${l.filter(q => q.v === p.v).length}/${p.max}` : '')), hace('small', '', p.sub), hace('em', '', suyos.length ? suyos.map(q => q.k === D.yo ? 'tú' : q.nom).join(', ') : l.some(q => q.v === p.v) ? 'ordenador' : p.cerrado ? 'bloqueado' : lleno ? 'completo' : 'libre')); b.onclick = () => { if (!mio) D.elige(p.v) }; return b }));
 if (foc) papeles.querySelector(`[data-v="${foc}"]`)?.focus();
 const ca = D.caras?.(), fotos = ca?.map((q, i) => { try { return carnet(i) } catch {} }), tr = D.traje && yo && D.traje.ve(), faltan = reales.filter(q => !q.listo && q.k !== D.yo).length, no = D.host && D.falta(l);
 if (!cambia('mandos', D.host, D.bots?.filas.map(f => [f, D.bots.lee(f[0])]), window.VOZ && [VOZ.puesto, VOZ.texto(), !!D.voz?.()], ca, fotos?.map(f => f?.length), tr, faltan, no, yo?.listo)) return;
 const m = []; if (D.host && D.bots) for (const [que, nom, max] of D.bots.filas) { const f = hace('div', 'sl-bots'), n = D.bots.lee(que), pone = (s, v, si) => { const b = hace('button', '', s); b.disabled = !si; b.setAttribute('aria-label', `${nom} del ordenador: ${v}`); b.onclick = () => D.bots.pon(que, v); return b }; f.append(hace('span', '', 'Bots: ' + nom.toLowerCase()), pone('−', n - 1, n > 0), hace('b', '', n), pone('+', n + 1, n < max)); m.push(f) }
 if (window.VOZ && D.voz?.()) { const f = hace('div', 'sl-bots sl-voz'), b = hace('button', VOZ.puesto ? 'si' : '', VOZ.puesto ? 'Apagar' : 'Encender'); b.onclick = async () => { b.disabled = true; await VOZ.cambia(); firmas.mandos = 0; pinta() }; const a = hace('button', '', 'Ajustes'); a.onclick = () => VOZ.panel(); f.append(hace('span', '', VOZ.texto()), b, a); m.push(f) } else if (window.VOZ) { const f = hace('div', 'sl-bots sl-voz'), a = hace('button', '', 'Ajustes'); a.onclick = () => VOZ.panel(); f.append(hace('span', '', 'Sensibilidad'), a); m.push(f) }
 if (ca) { const f = hace('div', 'sl-caras'); f.setAttribute('role', 'group'); f.setAttribute('aria-label', 'Tu guardia'); f.append(hace('span', '', 'Tu guardia'), ...ca.map((q, i) => { const b = hace('button', q.mia ? 'si' : ''), c = hace('i'); try { const u = fotos[i]; if (u) c.style.backgroundImage = `url(${u})` } catch {} b.append(c, hace('b', '', q.n)); b.disabled = !!q.no; if (q.no) b.title = 'Lo lleva ' + q.no; b.setAttribute('aria-pressed', q.mia); b.onclick = () => D.elige('c' + i); return b })); m.unshift(f) }
 if (tr) { const q = tr, f = hace('div', 'sl-bots sl-traje'), b = (s, n) => { const x = hace('button', '', s); x.setAttribute('aria-label', n > 0 ? 'Traje siguiente' : 'Traje anterior'); x.onclick = () => D.traje.pasa(n); return x }; f.append(hace('span', '', 'Traje:'), b('◄', -1), hace('b', '', q.n), b('►', 1)); if (!q.tiene) f.append(hace('small', '', `Para tenerlo, ${q.txt}` + (q.pide[1] > 1 ? ` (${q.van}/${q.pide[1]})` : ''))); m.push(f) }
 const pie = hace('div', 'sl-pie'), fuera = hace('button', 'sl-salir', 'Salir'), va = hace('button', 'sl-va'); fuera.onclick = () => D.sal();
 if (D.host) { va.textContent = faltan ? `Empezar (${faltan === 1 ? 'falta 1' : 'faltan ' + faltan})` : 'Empezar'; va.disabled = !!no; va.title = no || ''; va.onclick = () => { va.disabled = true; firmas.mandos = 0; D.empezar() }; if (no) m.push(hace('p', 'sl-falta', no)) }
 else { va.textContent = yo?.listo ? 'Listo ✓' : 'Estoy listo'; va.classList.toggle('si', !!yo?.listo); va.onclick = () => D.listo(!yo?.listo) } pie.append(fuera, va); m.push(pie); mandos.replaceChildren(...m);
}

/* cada uno entra andando por su lado y se queda en su sitio; si cambia de papel, sale otro */
function coloca(dt) {
 const l = D.gente().filter(q => q.v != null), gs = l.filter(q => esG(q.v)), ps = l.filter(q => !esG(q.v)), n = l.length, paso = Math.min(1.12, 5.2 / Math.max(1, n)), hueco = gs.length && ps.length ? .45 : 0, ancho = (n - 1) * paso + hueco, vivos = new Set(); let cola = 0;
 [...gs, ...ps].forEach((q, i) => { const id = q.k + ':' + (esG(q.v) ? 'g' : q.v), x = -ancho / 2 + i * paso + (esG(q.v) ? 0 : hueco); vivos.add(id); let f = figuras.get(id); if (!f) figuras.set(id, f = { x: t < .3 ? x : (esG(q.v) ? -1 : 1) * (4.7 + cola++ * .95), giro: 0, fase: i * 1.7 % 6 });
  const d = x - f.x, v = Math.min(Math.abs(d), dt * 1.9); f.x += Math.sign(d) * v; f.anda = Math.abs(d) > .03; f.giro += ((f.anda ? Math.sign(d) * 1.25 : -x * .1) - f.giro) * Math.min(1, dt * 7); f.q = q; f.z = .7 - Math.abs(x) * .1; f.i = gs.indexOf(q) });
 for (const k of figuras.keys()) if (!vivos.has(k)) figuras.delete(k); return l;
}
let medio = 0; // en el móvil, la sala va a 30 por segundo: nadie corre, y así queda sitio para cargar el edificio
function ciclo(dt) { // true: este fotograma es de la sala de espera
 if (!D) return false; if (MOVIL && !RITMO.mitad) { if (!medio) { medio = dt || .016; return true } dt += medio; medio = 0 } dt = Math.min(dt, .1); t += dt; window.VOZ?.paso(dt); const l = coloca(dt), en = [...figuras.values()];
 const quienes = en.filter(f => !esG(f.q.v) || window.MODELOS?.Guardia4).map(f => esG(f.q.v) ? { nombre: quienEs(l.filter(q => esG(q.v)), f.q), equipo: f.q.v[1], traje: f.q.traje, x: f.x, z: f.z, yaw: f.giro, anim: f.anda ? 'andar' : 'quieto', v: 1.7, fase: f.fase } : { nombre: +f.q.v === 5 ? 'Nikelu' : PANAS[f.q.v].nombre, traje: f.q.traje, x: f.x, z: f.z, yaw: f.giro, anim: f.anda ? 'andar' : 'espera', v: 2, fase: f.fase });
 const sx = calma || MOVIL ? 0 : Math.sin(t * .23) * .12, quieta = MOVIL && en.map(f => f.x.toFixed(2)).join() + '|' + Math.floor(t < 14 ? t / 2 : 7 + t / 20); // la cámara fija deja guardar el fondo; se repasa cada tanto, por si ha llegado alguna textura
 O3D.salaViva(quienes, 8, t, LUZ[8], g, { quieta, x: sx, y: 1.5, z: 4.35, yaw: sx * .22, alza: -.075 + (calma || MOVIL ? 0 : Math.sin(t * .31) * .006) }); grano(.05); vineta(.55);
 for (const f of en) { const [x, y, w] = O3D.enPantalla2(f.x, esG(f.q.v) ? 1.86 : f.q.v === 3 ? 1.75 : 1.98, f.z); if (w < .3) continue; g.font = "15px 'VT323',Consolas,monospace"; const an = Math.max(46, g.measureText(f.q.nom).width) + 10; g.fillStyle = '#020805b8'; g.fillRect(x - an / 2, y - 22, an, 26); const pon = (s, b, tam, c) => { g.font = tam + "px 'VT323',Consolas,monospace"; g.textAlign = 'center'; g.fillStyle = '#000d'; g.fillText(s, x + 1, b + 1); g.fillStyle = c; g.fillText(s, x, b) };
  pon((window.VOZ?.habla(f.q.k) ? '♪ ' : '') + f.q.nom, y - 9, 15, color(f.q, l)); pon(f.q.bot ? 'ordenador' : f.q.carga === false ? 'cargando ' + (f.q.pc || 0) + '%' : f.q.listo ? 'LISTO' : 'eligiendo...', y + 1, 11, f.q.listo && !f.q.bot && f.q.carga !== false ? '#eafff0' : '#7fa08a') }
 return true;
}
addEventListener('keydown', e => { if (!D) return; e.stopImmediatePropagation(); if (e.key === 'Escape') D.sal() }, true);
return { abre, cierra, pinta, ciclo, di, get abierta() { return !!D } };
})();
