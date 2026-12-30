/* ===== LA VOZ DE CERCA =====
 Se oye a quien está cerca, y más apagado si hay paredes de por medio. Quién puede oír a quién se decide en quien habla: a quien no debe oírlo no se le manda nada.
  - Un guardia: lo oye cualquiera que esté cerca, los Panas también. Y hablar hace ruido para los que lleva el ordenador.
  - Un Pana: solo los demás Panas, estén donde estén, como por una radio vieja. A los guardias no les llega nunca.
  - Un fantasma: los demás fantasmas; a los vivos, solo mientras susurra por las radios.
  - Quien ya está a salvo: solo los que ya no juegan. En la sala de espera y al acabar, todos.
 El micrófono está apagado hasta que uno lo enciende. ANTENA.voz dice cómo está la red y la partida (assets/antena_vista.js). */
window.VOZ = (() => {
const ALCANCE = 17, salen = new Map(), entran = new Map(), ids = new Map(); // salen: a quién le hablo · entran: a quién oigo · ids: la dirección de cada uno
let flujo = null, puesto = false, mudo = false, medidor = null, datos = null, nivel = 0, peer = null, tHabla = 0, aviso = '';
const V = () => ANTENA.voz, rolDe = k => { const j = V().J.get(k); return !j ? null : j.est === 'fuera' ? 'fuera' : j.rol }; // guardia, pana, eco o fuera
const suelto = () => { const v = V(); return !v.jugando || v.final }; // en la sala o con la partida acabada

function oye(de, a) { // ¿puede `a` oír a `de`?
 if (suelto()) return true; const d = rolDe(de), q = rolDe(a); if (!d || !q) return false;
 if (d === 'guardia') return true; if (d === 'pana') return q === 'pana'; if (d === 'eco') return q === 'eco' || q === 'fuera' || V().J.get(de)?.su > 0; return q === 'fuera' || q === 'eco';
}
async function pon() { // encender el micrófono: el navegador pregunta
 if (flujo) { puesto = true; mudo = false; return true }
 try { flujo = window.VOZ_PRUEBA || await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) } catch (e) { aviso = e.name === 'NotAllowedError' ? 'Sin permiso para el micrófono' : e.name === 'NotFoundError' ? 'No hay micrófono' : 'El micrófono no responde'; return false }
 aviso = ''; try { audio = audio || new AudioContext(); audio.resume(); const f = audio.createMediaStreamSource(flujo); medidor = audio.createAnalyser(); medidor.fftSize = 512; datos = new Float32Array(512); f.connect(medidor) } catch {}
 puesto = true; mudo = false; try { localStorage.setItem('panas-voz', '1') } catch {} repasa(); return true;
}
function quita() { puesto = false; try { localStorage.removeItem('panas-voz') } catch {} for (const c of salen.values()) c.close(); salen.clear(); if (flujo && !window.VOZ_PRUEBA) for (const t of flujo.getTracks()) t.stop(); flujo = medidor = null; nivel = 0 }
async function cambia() { if (puesto) quita(); else await pon(); return puesto }
function calla() { if (!puesto) return pon(); mudo = !mudo; for (const t of flujo.getAudioTracks()) t.enabled = !mudo; if (mudo) nivel = 0 }

/* ---------- las llamadas: una por cada par y en un solo sentido ---------- */
function atiende(c, van = 0) {
 const k = c.metadata?.k; if (!k) return c.close(); if (ids.get(k) !== c.peer) return van < 20 ? void setTimeout(() => atiende(c, van + 1), 400) : c.close(); c.answer(); // si aún no se sabe quién es, se espera un poco a la lista
 c.on('stream', s => { deja(k); if (!oye(k, V().yoK)) return c.close(); const a = new Audio(); a.srcObject = s; a.muted = true; a.play?.().catch(() => {}); // sin esto, Chrome no deja pasar el sonido
  audio = audio || new AudioContext(); const f = audio.createMediaStreamSource(s), bajo = audio.createBiquadFilter(), alto = audio.createBiquadFilter(), g = audio.createGain(), p = audio.createStereoPanner(), m = audio.createAnalyser(); bajo.type = 'lowpass'; bajo.frequency.value = 9000; alto.type = 'highpass'; alto.frequency.value = 60; g.gain.value = 0; m.fftSize = 512; f.connect(alto).connect(bajo).connect(g).connect(p).connect(salida_()); bajo.connect(m); entran.set(k, { c, a, f, bajo, alto, g, p, m, d: new Float32Array(512), n: 0 }) });
 c.on('close', () => { if (entran.get(k)?.c === c) deja(k) }); c.on('error', () => { if (entran.get(k)?.c === c) deja(k) });
}
const salida_ = () => { salida(0); return mandoVol }; // con el volumen del juego, pero sin pasar por el compresor
function deja(k) { const e = entran.get(k); if (!e) return; entran.delete(k); try { e.f.disconnect(); e.p.disconnect(); e.a.srcObject = null } catch {} }
function repasa() { // dos veces por segundo: con quién hay que hablar y con quién ya no
 const v = V(), nuevo = v.canal?.peer || null; if (nuevo !== peer) { peer = nuevo; for (const c of salen.values()) c.close(); salen.clear(); for (const k of [...entran.keys()]) deja(k); ids.clear(); peer?.on('call', atiende) } if (!peer) return;
 if (v.host) { const l = [[v.yoK, peer.id], ...[...v.porCanal].map(([de, k]) => [k, de])]; recibe(l); if ((repasa.n = (repasa.n || 0) + 1) % 4 === 0 || l.length !== repasa.l) { repasa.l = l.length; v.canal.enviar({ t: 'voces', l }) } }
 for (const [k, c] of salen) { const e = c.peerConnection?.connectionState; if (e === 'connected') c.bien = 1; else if (/failed|closed/.test(e) || !c.bien && performance.now() - c.desde > 12000) { c.close(); salen.delete(k) } } // la que no llega a cuajar se vuelve a intentar
 for (const [k, c] of salen) if (!puesto || !ids.has(k) || !oye(v.yoK, k) || c.peer !== ids.get(k)) { c.close(); salen.delete(k) }
 for (const k of [...entran.keys()]) if (!ids.has(k) || !oye(k, v.yoK)) { entran.get(k).c.close(); deja(k) }
 if (puesto && flujo) for (const [k, id] of ids) if (k !== v.yoK && !salen.has(k) && oye(v.yoK, k)) { const c = peer.call(id, flujo, { metadata: { k: v.yoK } }); if (!c) continue; c.desde = performance.now(); salen.set(k, c); const fuera = () => { if (salen.get(k) === c) salen.delete(k) }; c.on('close', fuera); c.on('error', fuera) }
}
function recibe(l) { ids.clear(); for (const [k, id] of l) ids.set(k, id) }
const fuerza = (m, d) => { m.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; return Math.sqrt(s / d.length) };

/* ---------- cada fotograma: a qué volumen llega cada voz ---------- */
function paso(dt) {
 if (puesto && !mudo && medidor) nivel += (fuerza(medidor, datos) - nivel) * Math.min(1, dt * 12);
 const v = V(), yo = v.yoK, mio = rolDe(yo);
 for (const [k, e] of entran) { let g = 1, corte = 9000, bajo = 60, pan = 0; const j = v.J.get(k), r = rolDe(k);
  if (!suelto() && j) { if (r === 'pana') { g = .75; corte = 2600; bajo = 380 } else if (r === 'eco' && mio !== 'eco') { g = .7; corte = 1900; bajo = 700 } else if (r === 'guardia') { const d = v.dist(j), pared = !v.ve(j); g = Math.max(0, 1 - d / ALCANCE) ** 1.5 * (pared ? .5 : 1); corte = pared ? 750 : 9000 - 4500 * Math.min(1, d / ALCANCE); pan = v.pan(j) * Math.min(1, d / 2) } }
  const t = audio.currentTime; e.g.gain.setTargetAtTime(g * 1.5, t, .06); e.bajo.frequency.setTargetAtTime(corte, t, .08); e.alto.frequency.setTargetAtTime(bajo, t, .08); e.p.pan.setTargetAtTime(pan, t, .06); e.n += (fuerza(e.m, e.d) - e.n) * Math.min(1, dt * 12) }
 if (mio === 'guardia' && !suelto() && nivel > .025 && (tHabla -= dt) <= 0) { tHabla = 1.4; v.manda({ t: 'habla', f: nivel > .09 ? 2 : 1 }) } else if (nivel <= .025) tHabla = Math.max(0, tHabla - dt);
}
setInterval(() => { try { if (window.ANTENA?.voz) repasa() } catch (e) { console.error('voz', e) } }, 500);
return { cambia, calla, pon, quita, paso, recibe, oye, habla: k => k === ANTENA.yoK ? puesto && !mudo && nivel > .025 : (entran.get(k)?.n || 0) > .02, get puesto() { return puesto }, get mudo() { return mudo }, get nivel() { return nivel }, get aviso() { return aviso }, get entran() { return entran }, get salen() { return salen }, get ids() { return ids },
 texto: () => aviso || (!puesto ? 'Micrófono apagado' : mudo ? 'Micrófono en silencio' : 'Micrófono encendido') };
})();
