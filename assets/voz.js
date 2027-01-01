/* ===== LA VOZ DE CERCA =====
 Se oye a quien está cerca, y más apagado si hay paredes de por medio. Quién puede oír a quién se decide en quien habla: a quien no debe oírlo no se le manda nada.
  - Un guardia: lo oye cualquiera que esté cerca, los Panas también. Y hablar hace ruido para los que lleva el ordenador.
  - Un Pana: solo los demás Panas, estén donde estén, como por una radio vieja. A los guardias no les llega nunca.
  - Un fantasma: los demás fantasmas; a los vivos, solo mientras susurra por las radios.
  - Quien ya está a salvo: solo los que ya no juegan. En la sala de espera y al acabar, todos.
 El micrófono está apagado hasta que uno lo enciende. Abierto (V lo silencia) o de pulsar para hablar (mantener V). VOZ.panel() es la hoja de ajustes: N en la partida y un botón en la sala.
 Este archivo va antes que los demás de la partida para que sus teclas lleguen siempre. ANTENA.voz dice cómo está la red y la partida (assets/antena_vista.js). */
window.VOZ = (() => {
const ALCANCE = 17, salen = new Map(), /* cada uno con su llamada */ entran = new Map(), ids = new Map(); // salen: a quién le hablo · entran: a quién oigo · ids: la dirección de cada uno
let flujo = null, puesto = false, mudo = false, medidor = null, datos = null, nivel = 0, peer = null, tHabla = 0, aviso = '';
const AJ = { modo: 'abierto', vol: 1, mic: '', sens: 1, /* cuánto gira la cámara con el ratón, solo en línea */ ...(() => { try { return JSON.parse(localStorage.getItem('panas-voz-ajustes')) || {} } catch { return {} } })() }, guardaAj = () => { try { localStorage.setItem('panas-voz-ajustes', JSON.stringify(AJ)) } catch {} };
const deCada = new Map(), suyo = k => deCada.get(k) || deCada.set(k, { vol: 1, mudo: false }).get(k); // a cada jugador, su volumen; solo mientras dure la sala
let callado_ = 0, jefe = null; const fallos = new Map(), crudos = new Map(), puentes = new Map(); // callado_: segundos con el micrófono abierto sin que entre nada · crudos: voces que solo paso a otros · puentes: 'de>a'
let pulsa = false, tPulsa = 0, prueba = null; const abierto = () => puesto && (AJ.modo === 'pulsa' ? pulsa : !mudo), pasa = () => { for (const t of flujo?.getAudioTracks() || []) t.enabled = abierto() || !!prueba };
const V = () => ANTENA.voz, rolDe = k => { const j = V().J.get(k); return !j ? null : j.est === 'fuera' ? 'fuera' : j.rol }; // guardia, pana, eco o fuera
const suelto = () => { const v = V(); return !v.jugando || v.final }; // en la sala o con la partida acabada

function oye(de, a) { // ¿puede `a` oír a `de`?
 if (suelto()) return true; const d = rolDe(de), q = rolDe(a); if (!d || !q) return false;
 if (d === 'guardia') return true; if (d === 'pana') return q === 'pana'; if (d === 'eco') return q === 'eco' || q === 'fuera' || V().J.get(de)?.su > 0; return q === 'fuera' || q === 'eco';
}
async function pon() { // encender el micrófono: el navegador pregunta
 if (flujo) { puesto = true; mudo = false; pasa(); return true }
 const coge = a => navigator.mediaDevices.getUserMedia({ audio: a }); try { flujo = window.VOZ_PRUEBA || await coge({ echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(AJ.mic ? { deviceId: { ideal: AJ.mic } } : {}) }).catch(e => { if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') throw e; return coge(true) }) /* hay micrófonos que no admiten los arreglos: tal cual */ } catch (e) { aviso = e.name === 'NotAllowedError' ? 'Sin permiso para el micrófono' : e.name === 'NotFoundError' ? 'No hay micrófono' : 'El micrófono no responde'; return false }
 aviso = ''; callado_ = 0; const pista = flujo.getAudioTracks()[0]; if (pista && !window.VOZ_PRUEBA) pista.onended = () => { if (flujo?.getAudioTracks()[0] !== pista) return; flujo = null; for (const c of salen.values()) c.close(); salen.clear(); if (puesto) pon().then(si => { if (!si) puesto = false; refresca?.() }) }; /* desenchufado o cambiado: se busca otro */ try { audio = audio || new AudioContext(); audio.resume(); const f = audio.createMediaStreamSource(flujo); medidor = audio.createAnalyser(); medidor.fftSize = 512; datos = new Float32Array(512); f.connect(medidor) } catch {}
 puesto = true; mudo = false; pasa(); try { localStorage.setItem('panas-voz', '1') } catch {} repasa(); return true;
}
function quita() { paraPrueba(); puesto = false; try { localStorage.removeItem('panas-voz') } catch {} for (const c of salen.values()) c.close(); salen.clear(); if (flujo && !window.VOZ_PRUEBA) for (const t of flujo.getTracks()) t.stop(); flujo = medidor = null; nivel = 0 }
async function cambia() { if (puesto) quita(); else await pon(); return puesto }
function calla() { if (!puesto) return pon(); if (AJ.modo === 'pulsa') return; mudo = !mudo; pasa(); if (mudo) nivel = 0 }
function aprieta(si) { if (AJ.modo !== 'pulsa' || !puesto) return; clearTimeout(tPulsa); if (si) { pulsa = true; pasa() } else tPulsa = setTimeout(() => { pulsa = false; pasa(); nivel = 0 }, 220) } // al soltar se espera un poco, para no comerse la última sílaba
const escribe = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) && e.target.type !== 'range';
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'v' && !e.repeat && !escribe(e)) aprieta(true) }, true); addEventListener('keyup', e => { if (e.key.toLowerCase() === 'v') aprieta(false) }, true); addEventListener('blur', () => aprieta(false));
async function otroMic(id) { AJ.mic = id; guardaAj(); if (!puesto) return; const antes = [mudo, !!prueba]; for (const c of salen.values()) c.close(); salen.clear(); paraPrueba(); if (flujo && !window.VOZ_PRUEBA) for (const t of flujo.getTracks()) t.stop(); flujo = null; if (await pon()) { mudo = antes[0]; pasa(); if (antes[1]) prueba_() } }
/* oírse a uno mismo, con un poco de retraso, para saber si se oye bien */
function prueba_() { if (!flujo || prueba) return; const f = audio.createMediaStreamSource(flujo), d = audio.createDelay(1), g = audio.createGain(); d.delayTime.value = .35; g.gain.value = 1.2; f.connect(d).connect(g).connect(salida_()); prueba = { f, g, t: setTimeout(() => { paraPrueba(); refresca?.() }, 8000) }; pasa() }
function paraPrueba() { if (!prueba) return; clearTimeout(prueba.t); try { prueba.f.disconnect(); prueba.g.disconnect() } catch {} prueba = null; pasa() }

/* ---------- las llamadas: una por cada par y en un solo sentido ----------
 Quien habla decide a quién llama. Quien escucha nunca cuelga: si no le toca oír, lo pone a cero.
 Una llamada anuncia su sonido antes de estar conectada: solo cuenta cuando lo está. Si llegan dos de la misma persona, la directa y la del anfitrión, suena la que funcione */
const vienen = new Map(), ultimo = new Map(), viva = c => c?.peerConnection?.connectionState === 'connected'; // vienen: todas las llamadas que entran · ultimo: cuándo falló cada uno
/* Las llamadas se acuerdan por la conexión que cada uno ya tiene con el anfitrión, que lleva los recados entre los demás. Antes iban por el servidor público de salas, que tarda o los pierde, y a quien le tocaba no se le oía */
const llamadas = new Map(); // todas, las que salen y las que entran, por su número
function manda_(a, m) { const v = V(); if (!v.canal) return; if (!v.host) return v.canal.enviar({ t: 'vozs', a, m }); for (const [de, k] of v.porCanal) if (k === a) v.canal.enviar({ t: 'vozs', de: v.yoK, m }, de) }
function lleva(de, { a, m }) { const v = V(); if (a === v.yoK) return llega(de, m); for (const [c, k] of v.porCanal) if (k === a) v.canal.enviar({ t: 'vozs', de, m }, c) } // el anfitrión: para él, o para otro
function linea(id, con) {
 const pc = new RTCPeerConnection(peer?.options?.config), c = { id, con, peerConnection: pc, desde: performance.now(), cola: [], close(callado) { if (c.fin) return; c.fin = 1; llamadas.delete(id); pc.close(); if (!callado) manda_(con, { c: id, q: 'fin' }); c.alCerrar?.() } };
 pc.onicecandidate = e => { if (e.candidate && !c.fin) manda_(con, { c: id, q: 'ice', d: e.candidate.toJSON() }) }; pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed') c.close() }); llamadas.set(id, c); return c;
}
function llama(k, s, meta) { // llamar a `k`: yo mando mi sonido y no espero ninguno
 const c = linea(Math.random().toString(36).slice(2, 10), k), pc = c.peerConnection; for (const p of s.getAudioTracks()) pc.addTransceiver(p, { direction: 'sendonly', streams: [s] });
 pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => c.fin || manda_(k, { c: c.id, q: 'oferta', d: pc.localDescription.toJSON(), meta })).catch(e => { console.error('voz', e); c.close() }); return c;
}
async function llega(de, m) {
 if (!m || typeof m.c !== 'string') return; let c = llamadas.get(m.c); if (c && c.con !== de) return;
 try {
  if (m.q === 'oferta' && !c) { engancha(); if (!peer) return; c = linea(m.c, de); atiende(c, m.meta?.via && ids.get(de) === jefe ? m.meta.k : de, m.meta || {}); await c.peerConnection.setRemoteDescription(m.d); await c.peerConnection.setLocalDescription(await c.peerConnection.createAnswer()); manda_(de, { c: m.c, q: 'resp', d: c.peerConnection.localDescription.toJSON() }) }
  else if (!c) return; else if (m.q === 'resp') await c.peerConnection.setRemoteDescription(m.d); else if (m.q === 'fin') return c.close(true); else if (m.q === 'ice') { if (!c.lista) return void c.cola.push(m.d); return await c.peerConnection.addIceCandidate(m.d) } else return;
  c.lista = true; for (const d of c.cola.splice(0)) await c.peerConnection.addIceCandidate(d);
 } catch (e) { if (c && !c.fin) { console.error('voz', e); c.close() } }
}
function atiende(c, k, meta) {
 c.alCerrar = () => { const q = vienen.get(c); if (!q) return; vienen.delete(c); q.a.srcObject = null; if (entran.get(k)?.c === c) deja(k); elige() };
 c.peerConnection.ontrack = e => { if (vienen.has(c)) return; const s = e.streams[0] || new MediaStream([e.track]), a = new Audio(); a.srcObject = s; a.muted = true; a.play?.().catch(() => {}); /* sin esto, Chrome no deja pasar el sonido */ vienen.set(c, { k, c, s, a, via: !!meta.via, solo: !!meta.solo }); elige() }; c.peerConnection.addEventListener('connectionstatechange', elige);
}
function elige() { // de cada uno, la última directa que funcione; si no hay, la que pasa el anfitrión
 const mejor = new Map(); crudos.clear(); for (const q of vienen.values()) { if (!viva(q.c)) continue; if (q.solo) { crudos.set(q.k, q); continue } const m = mejor.get(q.k); if (!m || m.via || !q.via) mejor.set(q.k, q) }
 for (const [k, q] of mejor) if (entran.get(k)?.c !== q.c) { deja(k); suena(k, q) }
}
function suena(k, { c, s, via }) {
 audio = audio || new AudioContext(); const f = audio.createMediaStreamSource(s), bajo = audio.createBiquadFilter(), alto = audio.createBiquadFilter(), g = audio.createGain(), p = audio.createStereoPanner(), m = audio.createAnalyser(), h = audio.createGain(), aire = audio.createGain(), banda = audio.createBiquadFilter(), ru = siseo(); h.gain.value = aire.gain.value = 0; banda.type = 'bandpass'; banda.Q.value = .6; ru.connect(banda).connect(aire).connect(p); g.connect(h).connect(eco()); bajo.type = 'lowpass'; bajo.frequency.value = 9000; alto.type = 'highpass'; alto.frequency.value = 60; g.gain.value = 0; m.fftSize = 512; f.connect(alto).connect(bajo).connect(g).connect(p).connect(salida_()); bajo.connect(m); entran.set(k, { s, via, c, f, bajo, alto, g, p, h, aire, banda, ru, m, d: new Float32Array(512), n: 0 });
}
const sitio_ya = () => ecoYa || 'pasillo'; // dónde estás tú: su eco lo ponen los pasos y los golpes también
const salida_ = () => { salida(0); return mandoVol }; // con el volumen del juego, pero sin pasar por el compresor
function deja(k) { const e = entran.get(k); if (!e) return; entran.delete(k); try { e.f.disconnect(); e.p.disconnect(); e.h.disconnect(); e.ru.stop() } catch {} }
/* aire: el soplo de quien susurra y la estática de la radio salen del mismo ruido, cada uno en su banda */
let ruidoB = null; const siseo = () => { if (!ruidoB) { ruidoB = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate); const x = ruidoB.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1 } const s = audio.createBufferSource(); s.buffer = ruidoB; s.loop = true; s.start(0, Math.random() * 2); return s };
const MOJA = { ducto: .85, nave: .6, pasillo: .5, sala: .3, cuarto: .22, sorda: .1, fuera: .06 };
const despierta = () => { if (entran.size && audio && audio.state !== 'running') audio.resume?.().catch?.(() => {}) }; addEventListener('pointerdown', despierta, true); // en el móvil el sonido solo arranca al tocar
function engancha() { const nuevo = V().canal?.peer || null; if (nuevo === peer) return; peer = nuevo; for (const c of [...llamadas.values()]) c.close(true); salen.clear(); vienen.clear(); for (const k of [...entran.keys()]) deja(k); ids.clear(); fallos.clear(); ultimo.clear(); crudos.clear(); puentes.clear() }
const caida = c => { const e = c.peerConnection?.connectionState, t = performance.now(); if (e === 'connected') { c.bien = 1; c.mal = 0; return false } if (/failed|closed/.test(e)) return true; if (c.bien) return t - (c.mal ||= t) > 5000; return t - c.desde > 12000 }; // la que se corta o no llega a cuajar
function repasa() { // dos veces por segundo: con quién hay que hablar y con quién ya no
 const v = V(), t = performance.now(); engancha(); if (!peer) return; despierta();
 if (v.host) { const l = [[v.yoK, peer.id], ...[...v.porCanal].map(([de, k]) => [k, de])]; recibe(l); if ((repasa.n = (repasa.n || 0) + 1) % 4 === 0 || l.length !== repasa.l) { repasa.l = l.length; v.canal.enviar({ t: 'voces', l }) } }
 for (const [k, c] of salen) { if (caida(c)) { salen.delete(k); c.close(); fallos.set(k, (fallos.get(k) || 0) + 1); ultimo.set(k, t) } else if (c.bien && !c.mal) fallos.delete(k) }
 const kJefe = [...ids].find(([, id]) => id === jefe)?.[0], pide = !v.host && puesto ? [...ids.keys()].filter(k => k !== v.yoK && k !== kJefe && oye(v.yoK, k) && (fallos.has(k) || salen.has(k) && !salen.get(k).bien && t - salen.get(k).desde > 3500)) : [], solo = !v.host && pide.length && kJefe && !oye(v.yoK, kJefe); // a quien cuesta llegar, por el anfitrión mientras tanto
 if (!pide.length) repasa.p = 0; else if ((repasa.p = (repasa.p || 0) + 1) % 6 === 1) v.canal.enviar({ t: 'puente', l: pide }); if (v.host) tiende(v);
 for (const [k, c] of salen) if (!puesto || !ids.has(k) || !oye(v.yoK, k) && !(k === kJefe && solo) || !!c.solo !== !!(k === kJefe && solo) || c.peer !== ids.get(k)) { salen.delete(k); c.close() }
 for (const [c, q] of [...vienen]) if (!ids.has(q.k)) c.close(); elige();
 if (puesto && flujo) for (const [k, id] of ids) if (k !== v.yoK && !salen.has(k) && !(fallos.get(k) > 3 && k !== kJefe && t - ultimo.get(k) < 20000) && (oye(v.yoK, k) || k === kJefe && solo)) { const m = k === kJefe && !!solo, c = llama(k, flujo, m ? { solo: 1 } : {}); c.peer = id; c.solo = m; salen.set(k, c); c.alCerrar = () => { if (salen.get(k) !== c) return; salen.delete(k); fallos.set(k, (fallos.get(k) || 0) + 1); ultimo.set(k, performance.now()) } }
}
/* el anfitrión hace de puente entre dos que no se alcanzan: les reenvía la voz, y solo a quien puede oírla */
function puente(de, l) { for (const a of Array.isArray(l) ? l.slice(0, 8) : []) { const q = puentes.get(de + '>' + a) || { de, a }; q.t = performance.now(); puentes.set(de + '>' + a, q) } }
function tiende(v) {
 for (const [n, q] of puentes) { const s = (entran.get(q.de) || crudos.get(q.de))?.s, id = ids.get(q.a); if (performance.now() - q.t > 9000 || !id || !ids.has(q.de)) { q.c?.close(); puentes.delete(n); continue }
  if (q.c && (!s || !oye(q.de, q.a) || q.s !== s || q.id !== id || caida(q.c))) { q.c.close(); q.c = null } if (s && !q.c && oye(q.de, q.a)) { q.c = llama(q.a, s, { k: q.de, via: 1 }); q.s = s; q.id = id } }
}
function recibe(l) { engancha(); jefe = l[0]?.[1] || null; for (const [k, id] of l) if (ids.has(k) && ids.get(k) !== id) fallos.delete(k); /* ha vuelto con otra dirección */ ids.clear(); for (const [k, id] of l) ids.set(k, id) }
const fuerza = (m, d) => { m.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; return Math.sqrt(s / d.length) };

/* ---------- cada fotograma: a qué volumen llega cada voz ---------- */
let tPaso = 0; function paso(dt) { tPaso = performance.now();
 if ((abierto() || prueba) && medidor) nivel += (fuerza(medidor, datos) - nivel) * Math.min(1, dt * 12);
 if (puesto && abierto() && !prueba) { callado_ = nivel > .0006 ? 0 : callado_ + dt; if (callado_ > 7 && !aviso) { aviso = 'Por este micrófono no entra nada: ' + (MOVIL ? 'elige otro en Voz y sensibilidad' : 'pulsa N y elige otro'); refresca?.() } else if (!callado_ && /^Por este/.test(aviso)) { aviso = ''; refresca?.() } }
 const v = V(), yo = v.yoK, mio = rolDe(yo), ahora_ = performance.now() / 1000;
 for (const [k, e] of entran) { let g = 1, corte = 9000, bajo = 60, pan = 0, moja = 0, aire = 0, banda = 2600, radio = false; const j = v.J.get(k), r = rolDe(k);
  if (!suelto() && j) { if (r === 'pana') { g = .75; corte = 2600; bajo = 380; radio = true; banda = 1800; aire = .006 + e.n * .1 } else if (r === 'eco' && mio !== 'eco') { g = .7; corte = 1900; bajo = 700; radio = true; banda = 1300; aire = .012 + e.n * .3 } else if (r === 'guardia') { const d = v.dist(j), pared = !v.ve(j), baja_ = !!(j.bajo || j.oc || j.en), al = ALCANCE * (baja_ ? .45 : 1), le = Math.max(0, 1 - d / al) ** 1.5; g = le * (pared ? .5 : 1); corte = pared ? 750 : 9000 - 4500 * Math.min(1, d / al); pan = v.pan(j) * Math.min(1, d / 2); moja = (MOJA[sitio_ya()] ?? .3) * (pared ? 1.3 : .45 + .55 * Math.min(1, d / 6));
    if (baja_) { g *= .8; bajo = 300; corte = Math.min(corte, 5200); if (!pared) { aire = le * e.n * .8; banda = 3200 } } // agachado o escondido: casi todo aire, y llega a la mitad de lejos
    if (j.vida < 2) { g *= 1 - .3 * Math.max(0, Math.sin(ahora_ * 9.7) * Math.sin(ahora_ * 3.1)); if (!pared) { aire = Math.max(aire, le * e.n * .3); banda = 2200 } } else if (j.corre) g *= 1 - .22 * Math.max(0, Math.sin(ahora_ * 16)) } } // herido se le quiebra; corriendo se le corta
   if (radio) { const hab = e.n > .012; if (hab !== !!e.hab) { if (hab || ahora_ - e.tHab > .35) { e.hab = hab; if (!suyo(k).mudo && AJ.vol > 0) { tocar('rele', (hab ? .14 : .1) * AJ.vol, 0, 0, 0); soplo(hab ? .05 : .11, 2400, 1500, .05 * AJ.vol, 0) } } } if (hab) e.tHab = ahora_; if (!e.hab) aire = 0 } // la radio: chasquido al entrar y al salir, y estática mientras habla
  const t = audio.currentTime, q = suyo(k); e.g.gain.setTargetAtTime(q.mudo || !oye(k, yo) ? 0 : g * 1.5 * q.vol * AJ.vol, t, .06); e.bajo.frequency.setTargetAtTime(corte, t, .08); e.alto.frequency.setTargetAtTime(bajo, t, .08); e.p.pan.setTargetAtTime(pan, t, .06); { const si = q.mudo || !oye(k, yo) ? 0 : q.vol * AJ.vol; e.h.gain.setTargetAtTime(moja, t, .15); e.aire.gain.setTargetAtTime(aire * si, t, .03); e.banda.frequency.setTargetAtTime(banda, t, .1) } e.n += (fuerza(e.m, e.d) - e.n) * Math.min(1, dt * 12) }
 if (mio === 'guardia' && !suelto() && abierto() && nivel > .025 && (tHabla -= dt) <= 0) { tHabla = 1.4; v.manda({ t: 'habla', f: window.PASEO?.yo?.bajo_ || window.PASEO?.yo?.esc ? .5 : nivel > .09 ? 2 : 1 }) } else if (nivel <= .025) tHabla = Math.max(0, tHabla - dt);
}
/* ---------- la hoja de ajustes ---------- */
let refresca = null;
function panel() {
 const { hace } = HOJA, dentro = hace('div', 'hj-dentro'), fila = (n, ...q) => hace('div', 'hj-fila', hace('span', '', n), ...q), boton = (s, f, si) => { const b = hace('button', si ? 'si' : '', s); b.onclick = f; return b };
 const barra = (v, max, f, nom) => { const i = hace('input'), o = hace('output', '', Math.round(v * 100) + '%'); i.type = 'range'; i.min = 0; i.max = max * 100; i.step = 5; i.value = v * 100; i.setAttribute('aria-label', nom); i.oninput = () => { o.textContent = i.value + '%'; f(i.value / 100) }; return [i, o] }, luz = () => { const e = hace('div', 'hj-nivel', hace('i')); return e }, sube = (e, n) => { e.firstChild.style.clipPath = 'inset(0 ' + (100 - Math.min(100, Math.sqrt(n * 5) * 100)).toFixed(0) + '% 0 0)' };
 const mio = luz(), suyas = new Map(); let firma = '';
 const gente = () => { const v = V(); return (v.jugando || v.final ? [...v.J.values()].filter(j => !j.bot && !j.bo) : [...ANTENA.lista.values()].filter(q => !q.bot)).filter(j => j.k !== v.yoK) };
 const camara = () => { const n = boton('Normal', () => { AJ.sens = 1; guardaAj(); refresca?.() }, AJ.sens === 1), [i, o] = barra(AJ.sens, 3, v => { AJ.sens = v; guardaAj(); n.className = v === 1 ? 'si' : '' }, 'Sensibilidad de la cámara'); i.min = 10; const C = CAMARA.AJ, b = (nom, k, largo) => fila(nom, ...barra(C[k], 1, v => { C[k] = v; CAMARA.guarda() }, largo)); return [fila('Sensibilidad', i, o, n), b('Balanceo al andar', 'bob', 'Cuánto se mueve la cámara al andar y al respirar'), b('Temblor', 'temblor', 'Cuánto tiembla la cámara con los golpes')] };
 const pinta = async () => {
  if (!V().canal?.peer) { firma = gente().map(j => j.k + j.nom).join(); return dentro.replaceChildren(...camara()) } // sin nadie más, no hay voz que ajustar
  const l = gente(), f = [...camara(), fila('Micrófono', boton(puesto ? 'Apagar' : 'Encender', async () => { await cambia(); refresca?.() }, puesto), hace('span', 'crece', texto()))]; suyas.clear();
  f.push(fila('Hablar', boton('Siempre abierto', () => { AJ.modo = 'abierto'; guardaAj(); pulsa = false; pasa(); refresca?.() }, AJ.modo === 'abierto'), boton(MOVIL ? 'Con un botón' : 'Pulsar V', () => { AJ.modo = 'pulsa'; mudo = false; guardaAj(); pasa(); refresca?.() }, AJ.modo === 'pulsa'), hace('span', 'crece', AJ.modo === 'pulsa' ? MOVIL ? 'Solo te oyen mientras mantienes el micro.' : 'Solo te oyen mientras la mantienes.' : MOVIL ? 'En el menú de la partida te silencias.' : 'V te silencia.')));
  if (puesto) { f.push(fila('Tu voz', mio, boton(prueba ? 'Parar' : 'Oírme', () => { prueba ? paraPrueba() : prueba_(); refresca?.() }, !!prueba))); try { const mics = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId !== 'communications'); if (mics.length > 1) { const s = hace('select'); s.setAttribute('aria-label', 'Qué micrófono'); for (const m of mics) { const o = hace('option', '', m.label || 'Micrófono'); o.value = m.deviceId === 'default' ? '' : m.deviceId; s.append(o) } s.value = AJ.mic; if (s.selectedIndex < 0) s.value = ''; s.onchange = () => otroMic(s.value); f.push(fila('Cuál', s)) } } catch {} }
  f.push(fila('Volumen de voces', ...barra(AJ.vol, 2, v => { AJ.vol = v; guardaAj() }, 'Volumen de las voces'))); const h = hace('h3', '', 'Jugadores'); h.style.marginTop = '1cqw'; f.push(h); if (!l.length) f.push(hace('p', '', 'Todavía no hay nadie más. Aquí podrás subir, bajar o silenciar a cada uno.'));
  for (const j of l) { const q = suyo(j.k), n = luz(), le = entran.has(j.k), me = salen.get(j.k)?.bien; f.push(hace('p', '', j.nom + ': ' + (le ? 'le oyes' : 'no le oyes, tiene el micrófono apagado o aún conecta') + (puesto ? me ? ' · te oye.' : ' · conectando...' : ' · tu micrófono está apagado.'))); n.style.flex = '0 0 9cqw'; suyas.set(j.k, n); const via = entran.get(j.k), sin = puesto && fallos.get(j.k) > 1; if (via?.via || sin) f.push(hace('p', '', j.nom + (via?.via ? ': su voz te llega por el anfitrión.' : ': no se puede conectar directamente; tu voz va por el anfitrión.'))); f.push(fila(j.nom, n, ...barra(q.vol, 2, v => { q.vol = v }, 'Volumen de ' + j.nom), boton(q.mudo ? 'Silenciado' : 'Silenciar', () => { q.mudo = !q.mudo; refresca?.() }, q.mudo))) }
  if (refresca) { const i = [...dentro.querySelectorAll('button,input,select')].indexOf(document.activeElement); dentro.replaceChildren(...f); if (i >= 0) dentro.querySelectorAll('button,input,select')[i]?.focus({ focusVisible: false }) } firma = l.map(j => j.k + j.nom).join();
 };
 refresca = pinta; HOJA.abre('voz', V().canal?.peer ? 'Ajustes, voz y jugadores' : 'Ajustes', [dentro], { estrecha: true, alCerrar: () => { clearInterval(reloj); refresca = null; paraPrueba(); window.SALA?.pinta() }, pie: V().canal?.peer && hace('div', 'hj-pie', hace('span', '', 'Los guardias se oyen de cerca, y los Panas también los oyen. A los Panas solo los oyen los Panas.')) });
 const reloj = setInterval(() => { sube(mio, abierto() || prueba ? nivel : 0); for (const [k, e] of suyas) sube(e, suyo(k).mudo ? 0 : entran.get(k)?.n || 0); if (gente().map(j => j.k + j.nom).join() !== firma) pinta() }, 70); return pinta();
}
const texto = () => aviso || (!puesto ? 'Micrófono apagado' : AJ.modo === 'pulsa' ? pulsa ? 'Te están oyendo' : MOVIL ? 'Mantén el micro para hablar' : 'Mantén V para hablar' : mudo ? 'Micrófono en silencio' : 'Micrófono encendido');
setInterval(() => { const d = performance.now() - tPaso; if (d > 220 && entran.size + (puesto ? 1 : 0)) try { paso(Math.min(.3, d / 1000)) } catch {} }, 120); // en la escena final o con la ventana minimizada no hay fotogramas, y las voces tienen que seguir
setInterval(() => { try { if (window.ANTENA?.voz) repasa() } catch (e) { console.error('voz', e) } }, 500);
return { lleva, llega, get llamadas() { return llamadas }, panel, AJ, suyo, aprieta, cambia, calla, pon, quita, paso, recibe, oye, puente, get fallos() { return fallos }, get puentes() { return puentes }, habla: k => k === ANTENA.yoK ? abierto() && nivel > .025 : (entran.get(k)?.n || 0) > .02 && oye(k, ANTENA.yoK), get puesto() { return puesto }, get mudo() { return puesto && !abierto() }, get nivel() { return nivel }, get aviso() { return aviso }, get entran() { return entran }, get vienen() { return vienen }, get salen() { return salen }, get ids() { return ids }, texto };
})();
