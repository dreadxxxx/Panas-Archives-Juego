/* ===== MULTIJUGADOR: un guardia en la oficina contra los Panas en primera persona =====
 El guardia es el anfitrión: su partida manda. Cada monstruo anda por las salas y los pasillos de verdad
 (assets/pasillos.js), llega a la oficina por uno de sus dos pasillos y, si la compuerta está abierta, entra a por él.
 Conexión entre navegadores con PeerJS (servidor público solo para encontrarse). Con ?red=local en la
 dirección, dos pestañas del mismo navegador juegan entre sí sin internet, para probar. */
window.RED = (() => {
const LOCAL = /[?&]red=local/.test(location.search);
const PODER = [ // uno por Pana, en el orden de PANAS
 { n: 'Humo', cd: 45, d: 'Llena la oficina de humo. Mientras dura no puedes salir de tu sala: el guardia tiene que encontrarte en una cámara y ponerte música.' },
 { n: 'Sprint', cd: 14, d: 'Corres mucho más durante 3 segundos.' },
 { n: 'Ruido falso', cd: 18, d: 'El guardia oye pasos y golpes en el lado contrario al tuyo.' },
 { n: 'Chispazo', cd: 50, d: 'Apaga la linterna del guardia y le quita un 15% de batería.' },
 { n: 'Atascar puerta', cd: 30, d: 'Cerca de la oficina: la puerta de tu lado se abre y se atasca 4 segundos.' }];
const SALIDAS = [8, 1, 5, 3, 2]; // dónde empieza cada uno, lejos de la oficina
const ATURDE = 3; // segundos que pasa aturdido un Pana al que le cae la compuerta
const VEL = 3.2, ALCANCE = 1.55, SILLA = [0, .1]; // metros por segundo, a qué distancia se agarra al guardia, y dónde está sentado
const redondo = v => Math.round(v * 100) / 100;
const alGuardia = j => j.id === 'O' ? Math.hypot(j.x - SILLA[0], j.z - SILLA[1]) : 99;
const ladoDe = j => j.id === 11 ? 'I' : j.id === 12 ? 'D' : j.id === 'O' ? j.x < 0 ? 'I' : 'D' : null;
const boca = j => j.id === 'O' ? MUNDO.enBoca(j.x, j.z) : null; // [lado, a lo ancho, a cuánto de la compuerta]
const dondeEsta = j => { if (j.id !== 'O') return typeof j.id === 'number' ? j.id : 'pasillo'; const b = boca(j); return !b ? 'dentro' : b[2] > -2.6 ? b[0] : 'O' };
/* los demás se mueven a saltos de red: aquí se les sigue con suavidad */
function sigue(j, dt) {
 if (j.vid !== j.id || Math.hypot(j.x - j.vx, j.z - j.vz) > 3) Object.assign(j, { vid: j.id, vx: j.x, vz: j.z, vyaw: j.yaw });
 const k = Math.min(1, dt * 11); j.vx += (j.x - j.vx) * k; j.vz += (j.z - j.vz) * k; j.vyaw += Math.atan2(Math.sin(j.yaw - j.vyaw), Math.cos(j.yaw - j.vyaw)) * k;
}
const cuerpo = j => ({ nombre: PANAS[j.quien].nombre, x: j.vx, z: j.vz, y: MUNDO.piso(j.id, j.vx, j.vz), yaw: j.vyaw + Math.PI, anim: j.at > 0 ? 'aturdido' : j.anda ? 'andar' : 'espera', v: 2.4, fase: j.anda ? 0 : j.quien * 1.7 });

/* ---------- conexión ---------- */
const yo = Math.random().toString(36).slice(2, 8);
let canal = null, rol = null, codigo = '';
const cargarPeer = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => {
 const s = document.createElement('script'); s.src = 'assets/lib/peerjs.min.js';
 s.onload = ok; s.onerror = () => no(Error('No se pudo cargar la conexión. ¿Hay internet?')); document.head.append(s);
});
async function conectar(esAnfitrion, cod, alRecibir, alPerder, avisa, tope) { // tope: cuánto esperar, en milisegundos · avisa: para ir contando cómo va. Con ella, insiste: el servidor de salas es gratuito y a veces tarda o pierde el recado
 if (LOCAL) {
  const bc = new BroadcastChannel('panas-' + cod);
  bc.onmessage = ({ data: m }) => { if (m._de !== yo && (!m._para || m._para === yo)) m.t === '_fuera' ? (esAnfitrion || m.host) && alPerder(m._de) : alRecibir(m, m._de) };
  return { pregunta: (otra, m, ms = 2500) => new Promise(r => { const b = new BroadcastChannel('panas-' + otra), fin = v => { clearTimeout(t); b.close(); r(v) }, t = setTimeout(() => fin(null), ms), de = yo + '?'; b.onmessage = ({ data: q }) => q._para === de && fin(q); b.postMessage({ ...m, _de: de }) }), enviar: (m, para) => bc.postMessage({ ...m, _de: yo, _para: para }), cerrar: () => { bc.postMessage({ t: '_fuera', _de: yo, host: esAnfitrion }); bc.close() } };
 }
 await cargarPeer();
 return new Promise((ok, no) => {
  const enlaces = new Map(), sala = 'panas-archives-' + cod; let peer, dentro = false, roto = false, abierto = false, sin = 0, tLlama = 0, intento = null;
  /* preguntar algo a otra sala sin entrar en ella. null si no contesta nadie */
  const pregunta = (otra, m, ms = 7000) => new Promise(r => { if (!peer || peer.destroyed || peer.disconnected) return r(null); let c = null; const fin = v => { clearTimeout(t); try { c?.close() } catch {} r(v) }, t = setTimeout(() => fin(null), ms); c = peer.connect('panas-archives-' + otra, { reliable: true }); if (!c) return fin(null); c.on('open', () => c.send(m)); c.on('data', fin) });
  const api = { pregunta, get peer() { return peer }, enviar: (m, para) => { for (const [id, c] of enlaces) if ((!para || para === id) && c.open) c.send(m) }, cerrar: () => peer.destroy() };
  const falla = (s, tipo = 'yo') => { if (dentro || roto) return; roto = true; clearTimeout(reloj); clearTimeout(tLlama); const p = peer; setTimeout(() => p?.destroy()); no(Object.assign(Error(s), { tipo })) }, hecho = () => { if (dentro || roto) return; clearTimeout(reloj); clearTimeout(tLlama); dentro = true; ok(api) };
  const reloj = setTimeout(() => falla(esAnfitrion || !abierto ? 'El servidor de salas no responde. Prueba otra vez en un momento.' : 'No consigo entrar en esa sala. Mira que el código esté bien y que quien la creó siga dentro.', esAnfitrion || !abierto ? 'yo' : intento?.peerConnection?.remoteDescription ? 'lejos' : 'callada'), tope || (avisa ? 60000 : 15000)); // yo: no llego ni al servidor · lejos: la sala contesta, pero no hay camino hasta ella · callada: no contesta · nosala: no existe
  const atender = (c, listo) => {
   c.on('open', () => { if (roto) return c.close(); enlaces.set(c.peer, c); listo?.() });
   c.on('data', m => alRecibir(m, c.peer));
   c.on('close', () => { if (enlaces.get(c.peer) !== c) return; enlaces.delete(c.peer); alPerder(c.peer) }); // la de un intento anterior no cuenta
  };
  const llama = () => { // el que entra: si en unos segundos no contestan, otra vez
   if (dentro || roto || peer.destroyed || peer.disconnected) return; clearTimeout(tLlama); intento?.close(); const c = intento = peer.connect(sala, { reliable: true }); if (c) atender(c, hecho); if (avisa) tLlama = setTimeout(() => { avisa('Tarda más de la cuenta. Sigo probando...'); llama() }, 12000);
  };
  const empieza = () => {
   const p = peer = esAnfitrion ? new Peer(sala) : new Peer(), otraVez = () => { if (dentro || roto || p !== peer) return; if (!avisa) return falla('Fallo de conexión con el servidor de salas.'); avisa('El servidor de salas va lento. Sigo probando...'); peer = null; p.destroy(); setTimeout(() => !dentro && !roto && empieza(), 1500) };
   p.on('disconnected', () => { if (p !== peer) return; if (!dentro) return otraVez(); setTimeout(function otra() { if (p.destroyed || !p.disconnected) return; try { p.reconnect() } catch {} setTimeout(otra, 4000) }, 500) }); // sin el servidor la partida sigue, pero nadie puede entrar: se vuelve a enganchar
   p.on('error', e => { if (dentro || roto || p !== peer) return; /* un fallo con la sala ya abierta no la cierra */ if (e.type === 'unavailable-id') return falla('Ese código ya está en uso, prueba otra vez.'); if (e.type === 'browser-incompatible') return falla('Este navegador no puede jugar en línea.'); if (e.type !== 'peer-unavailable') return otraVez();
    if (!avisa || ++sin > 4) return falla('No encuentro esa sala. Mira que el código esté bien y que quien la creó siga dentro.', 'nosala'); avisa('No aparece la sala. Pruebo otra vez...'); clearTimeout(tLlama); tLlama = setTimeout(llama, 3000) }); // quien la creó puede haber perdido el servidor un momento
   p.on('open', () => { if (dentro || roto || p !== peer) return; abierto = true; if (esAnfitrion) { p.on('connection', c => atender(c)); hecho() } else llama() });
  };
  empieza();
 });
}

/* ---------- sala de espera ---------- */
const jugadores = new Map(); // id -> {quien, x, z, yaw, cd, luz, ciega}
let elegido = 2, jugando = false, estado = null, mio = null, preparando = false;
const texto = m => { $('red-estado').textContent = m; SALA.di(m) }, nombre = () => { const n = ($('ant-nombre').value.trim() || 'Pana').slice(0, 12); try { localStorage.setItem('panas-nombre', n) } catch {} return n };
let gente = [], cargado = false;
const lista_ = () => [...jugadores].map(([, j]) => ({ id: j.yo, quien: j.quien, nom: j.nom, listo: j.listo, carga: j.carga }));
function pintarSala(l, guardia) {
 if (rol === 'guardia') guardia = nombre(); gente = [{ k: 'g', nom: guardia || 'Guardia', v: 'g', listo: true }, ...l.map(j => ({ k: j.id, nom: j.nom, v: j.quien, listo: j.listo, carga: j.carga }))];
 if (rol === 'monstruo' && !jugando) { const m = l.find(j => j.id === yo); if (m) elegido = m.quien } SALA.pinta();
}
function abreSala() {
 const host = rol === 'guardia'; SALA.abre({ codigo, host, yo: host ? 'g' : yo, papeles: [{ v: 'g', nom: 'Guardia', sub: 'En la oficina. Aguanta hasta las seis.', max: 1, fijo: true }, ...[2, 4, 1, 0, 3].map(v => ({ v, nom: PANAS[v].nombre, sub: PODER[v].n, max: 1, fijo: host }))],
  gente: () => gente, elige: v => canal?.enviar({ t: 'quien', quien: v }), listo: v => canal?.enviar({ t: 'listo', v }), empezar: empezarPartida, sal() { salir(); menu(); abrir() },
  echa(k) { for (const [de, j] of jugadores) if (j.yo === k) { canal.enviar({ t: 'llena', txt: 'El guardia te ha sacado de la sala.' }, de); return fuera(de) } }, falta: () => { const c = [...jugadores.values()].filter(j => !j.carga); return !jugadores.size ? 'Hace falta al menos un Pana.' : c.length ? 'Esperando a que carguen: ' + c.map(j => j.nom).join(', ') + '.' : '' } });
}
const reparte = () => { pintarSala(lista_()); canal?.enviar({ t: 'sala', jugadores: lista_(), guardia: nombre() }) };
/* mientras se espera, se pintan los pasillos y se trae al guardia: así no hay tirones al jugar */
async function preparar() {
 if (preparando) return; preparando = true;
 await cargaGente();
 const x = document.createElement('canvas').getContext('2d'), ids = MUNDO.PASILLOS.map(p => p.id);
 for (const [i, id] of ids.entries()) {
  await new Promise(r => setTimeout(r, 30)); if (jugando) continue; // si ya ha empezado, cada uno se pinta al llegar
  try { O3D.salaViva([], id, 0, '#ffffff', x, { x: 0, y: 1.6, z: 1, yaw: Math.PI, alza: 0, mundo: MUNDO }) } catch (e) { console.error('pasillo ' + id, e) }
  if (!jugando && rol === 'monstruo') texto('Preparando los pasillos... ' + (i + 1) + '/' + ids.length);
 }
 cargado = true; if (rol === 'monstruo') canal?.enviar({ t: 'carga' }); if (!jugando && rol === 'monstruo') texto('Esperando a que el guardia empiece.');
}

function abrir() { salir(); $('red').hidden = false; $('red-inicio').hidden = $('ant-inicio').hidden = false; texto('') }
function salir() {
 SALA.cierra();
 if (canal) { canal.cerrar(); canal = null }
 rol = null; jugando = false; estado = mio = null; jugadores.clear();
 if ($('red')) $('red').hidden = true;
 vista(false);
}
async function crear() {
 salir(); $('red').hidden = false; rol = 'guardia';
 codigo = Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random() * 31 | 0]).join('');
 texto('Creando la sala...');
 try { canal = await conectar(true, codigo, delMonstruo, fuera, texto) } catch (e) { return texto(e.message) }
 pintarSala([]); abreSala(); texto('Pasa el código a tus panas. Cuando estén, pulsa Empezar.');
}
async function unirse() {
 const cod = $('red-cod').value.trim().toUpperCase(); if (cod.length < 4) return texto('El código tiene 4 letras.');
 salir(); $('red').hidden = false; rol = 'monstruo'; codigo = cod; elegido = +$('red-quien').value; texto('Buscando la sala...');
 try { canal = await conectar(false, codigo, delAnfitrion, () => { if (mio?.fin) return; const a = jugando; salir(); if (a) menu(); abrir(); texto('El guardia se ha ido.') }, texto) } catch (e) { return texto(e.message) }
 const hola = { t: 'hola', quien: elegido, yo, nom: nombre(), carga: cargado }; canal.enviar(hola); gente = []; abreSala(); texto('Dentro. Esperando a que el guardia empiece.'); preparar();
 if (LOCAL && !jugadores.size) setTimeout(() => !jugando && !gente.length && canal?.enviar(hola), 700);
}

/* ---------- el anfitrión (guardia) ---------- */
function delMonstruo(m, de) {
 if (m.t === 'hola') {
  if (jugadores.has(de)) return reparte(); if (jugando || jugadores.size >= 5) return canal.enviar({ t: 'llena' }, de);
  const libre = k => PANAS[k] && ![...jugadores.values()].some(j => j.quien === k), quien = libre(m.quien) ? m.quien : [2, 4, 1, 0, 3].find(libre); // si ya lo lleva otro, el primero que quede
  jugadores.set(de, { yo: m.yo, nom: String(m.nom || 'Pana').slice(0, 12), quien, listo: false, carga: !!m.carga, id: SALIDAS[quien], x: 0, z: 3.6, yaw: 0, cd: 8, luz: 0, ciega: 0 }); return reparte();
 }
 if (!jugando && jugadores.has(de)) { const j = jugadores.get(de); if (m.t === 'quien' && PANAS[m.quien] && ![...jugadores.values()].some(q => q.quien === m.quien)) { j.quien = m.quien; j.listo = false; return reparte() } if (m.t === 'listo') { j.listo = !!m.v; return reparte() } if (m.t === 'carga') { j.carga = true; return reparte() } }
 const j = jugadores.get(de); if (!j || !jugando || !S || S.fin) return;
 if (m.t === 'yo' && (m.id === 'O' || SALAS[m.id] || SALAS3D[m.id]) && isFinite(m.x) && isFinite(m.z)) {
  if (j.at > 0) return Object.assign(j, { anda: false }); const antes = boca(j), n = { id: m.id, x: m.x, z: m.z };
  if (antes && m.id === 'O' && !boca(n) && S[antes[0]] && S['p' + antes[0]] > .6) return devolver(j, de, antes[0], -.9, { txt: 'La compuerta se ha cerrado.' }); // no se atraviesa el acero
  Object.assign(j, n, { yaw: +m.yaw || 0, anda: !!m.anda });
 }
 if (j.at > 0) return; if (m.t === 'poder') usarPoder(j, de);
 if (m.t === 'ataque') atacar(j);
}
function devolver(j, de, lado, w, extra) { const L = MUNDO.LADOS[lado]; j.id = 'O'; j.x = L.x + Math.sin(L.a) * w; j.z = L.z + Math.cos(L.a) * w; canal.enviar({ t: 'echar', id: 'O', x: j.x, z: j.z, ...extra }, de) }
function atacar(j) { // al guardia si lo tiene a mano; si no, a la compuerta que tenga delante
 if (alGuardia(j) < ALCANCE + .35) return agarrar(j);
 const b = boca(j); if (!b || b[2] < -1.4 || !S[b[0]] || j.golpe > 0) return;
 const l = b[0], pan = l === 'I' ? -.85 : .85; j.golpe = .45; S.golpea = S.golpea || { I: 0, D: 0 }; S.golpea[l] = 1; S.golpe = Math.max(S.golpe || 0, .5); if (!calma) S.sacudida = .18;
 tocar('portazo', .45, pan, 0, .45); portazoPolvo(l); canal.enviar({ t: 'golpe', l });
}
function agarrar(j) { const a = pana_(j.quien); a.ruta = [ladoDe(j) || 'I']; a.i = 0; fin('monstruos', PANAS[j.quien].nombre, j.yo); susto(a) }
function fuera(id) { const j = jugadores.get(id); if (!j) return; jugadores.delete(id); if (S?.red) { pana_(j.quien).ruta = ['fuera']; pana_(j.quien).ia = 0 } else if (!jugando) reparte() }
const pana_ = k => S.panas[k];
function empezarPartida() {
 if (!jugadores.size) return;
 $('red').hidden = true; SALA.cierra(true);
 const antes = ['ia0', 'ia1', 'ia2', 'ia3', 'ia4', 'ia5', 'reto'].filter($).map(id => [id, $(id).value]); // los del turno especial se devuelven tal cual
 for (const [id] of antes) $(id).value = id === 'reto' ? '' : 0;
 empezar(6);
 for (const [id, v] of antes) $(id).value = v;
 $('amenazas').textContent = jugadores.size;
 S.red = { env: 0, baja: {} }; S.paso = -1; S.proxFalso = 1e9;
 for (const a of S.panas) { a.ruta = ['fuera']; a.i = 0; a.ia = 0 }
 for (const [, j] of jugadores) { Object.assign(j, { id: SALIDAS[j.quien], x: 0, z: 3.6, yaw: 0, anda: false, cd: 12, luz: 0, ciega: -9, golpe: 0, pie: 0, encima: 0, at: 0, dentro: false }); pana_(j.quien).ia = 10 }
 jugando = true; canal.enviar({ t: 'empieza', puestos: [...jugadores].map(([, j]) => ({ id: j.yo, sala: j.id, x: j.x, z: j.z })) });
}
function usarPoder(j, de) {
 if (j.cd > 0) return;
 const k = j.quien, lado = ladoDe(j) || (PLANO.pos(j)[0] < 0 ? 'I' : 'D'), pan = lado === 'I' ? -.9 : .9, no = txt => canal.enviar({ t: 'aviso', txt }, de);
 if (k === 0) { if (S.humo) return; if (typeof j.id !== 'number') return no('Hazlo dentro de una sala.'); S.humo = true; S.tos = 1; soplo(2.2, 300, 2600, .7) }
 else if (k === 2) { pasos(-pan, .9); setTimeout(() => S && !S.fin && tocar('portazo', .3, -pan, 0, .6), 500) }
 else if (k === 3) { if (!S.bat) return; S.bat = Math.max(0, S.bat - 15); S.foco = S.lI = S.lD = false; tocar('rele', .7); dice('Un chispazo te ha apagado la linterna.') }
 else if (k === 4) {
  if (!ladoDe(j)) return no('Acércate más a la oficina.');
  if (S.e <= 0) return no('Sin luz, las compuertas no se mueven.'); if (S.atasco[lado] || S.rota[lado]) return;
  S[lado] = false; S.atasco[lado] = true; ui(); tocar('portazo', .6, pan, 0, .5);
  setTimeout(() => { if (S?.red) S.atasco[lado] = false }, 4000);
 }
 j.cd = PODER[k].cd; canal.enviar({ t: 'aviso', txt: 'Hecho.', cd: j.cd }, de);
}
/* la compuerta que baja encima de un Pana lo deja aturdido, y vuelve a subir */
function aplasta() {
 for (const l of ['I', 'D']) {
  if (!S[l] || S.red.baja[l]) { if (!S[l]) S.red.baja[l] = false; continue } if (S['p' + l] < .45) continue; let dio = false; const pan = l === 'I' ? -.8 : .8;
  for (const [de, j] of jugadores) { if (j.id !== 'O') continue; const [u, w] = MUNDO.relativo(MUNDO.LADOS[l], j.x, j.z); if (Math.abs(u) > .8 || w < -.6 || w > .25) continue; dio = true; j.at = ATURDE; j.encima = 0; j.anda = false; canal.enviar({ t: 'aturde', s: ATURDE, x: j.x, z: j.z }, de) }
  if (!dio) { if (S['p' + l] >= 1) S.red.baja[l] = true; continue }
  if (S.e > 0) { S[l] = false; S.atasco[l] = true; setTimeout(() => { if (S?.red) S.atasco[l] = false }, 1500); ui() } S.sacudida = calma ? 0 : .3; tocar('portazo', .9, pan, 0, .5); tocar('subida', .8, pan, .1, .4); dice('La compuerta le ha dado en la cabeza.');
 }
}
function anfitrion(dt) { // lo llama avanzar() en lugar de la inteligencia de los Panas
 if (S.e > 0) aplasta();
 let ethan = null;
 for (const [de, j] of jugadores) {
  const a = pana_(j.quien); j.cd -= dt; j.ciega -= dt; j.golpe -= dt; j.at = Math.max(0, (j.at || 0) - dt); sigue(j, dt);
  const s = dondeEsta(j);
  if (a.ruta[0] !== s) { if (s === S.sel || a.ruta[0] === S.sel) S.ruido = .4; a.ruta = [s]; a.i = 0 }
  if (s === 'dentro' && !j.dentro) { S.sacudida = calma ? 0 : .3; S.golpe = 1; const pan = j.x < 0 ? -.8 : .8; tocar('palanca', .8, pan, 0, .6); son('sawtooth', 70, 34, 1.2, .3, pan); soplo(1, 1500, 180, .5, pan) } // se ha colado: lo oyes al lado
  j.dentro = s === 'dentro'; if (j.quien === 0) ethan = { j, de, a };
  // ya está encima: si no ataca él, lo hace solo
  j.encima = !j.at && alGuardia(j) < ALCANCE ? (j.encima || 0) + dt : 0; if (j.encima > 1.2) return agarrar(j);
  const b = boca(j);
  if (b && j.anda && b[2] > -9 && (j.pie -= dt) <= 0) { j.pie = .36; const v = .1 + .5 * Math.max(0, 1 + b[2] / 9), pan = b[0] === 'I' ? -.85 : .85; son('sine', 92, 40, .1, v * .5, pan); soplo(.07, 700, 240, v * .35, pan) } // sus pasos: es lo único que avisa
  // la linterna encima, un rato seguido, lo ciega y lo hace recular
  j.luz = b && b[2] > -8 && S['l' + b[0]] ? j.luz + dt : Math.max(0, j.luz - dt * 2);
  if (j.luz >= 1.8 && j.ciega <= -6) { j.ciega = 2.5; j.luz = 0; canal.enviar({ t: 'echar', ciega: 2.5, txt: 'La linterna te ciega.' }, de) }
 }
 if (S.humo && S.e > 0) {
  if (ethan && S.cam && S.sel === ethan.a.ruta[0] && S.apretando) {
   S.tox = Math.max(0, S.tox - dt * YEAT);
   if (!S.tox) { S.humo = false; Object.assign(ethan.j, { id: SALIDAS[0], x: 0, z: 3.6 }); canal.enviar({ t: 'echar', id: SALIDAS[0], x: 0, z: 3.6, txt: 'Tu canción. Vuelves al Estudio.' }, ethan.de) }
  } else { S.tox = Math.min(100, S.tox + dt * 4); if (S.tox >= 100 && ethan) { fin('monstruos', 'Ethan', ethan.j.yo); return susto(ethan.a) } }
  if (!ethan) S.humo = false;
 }
 if ((S.red.env -= dt) <= 0) {
  S.red.env = .07;
  canal.enviar({ t: 'estado', hora: S.t / HORA, energia: S.e, I: !!S.I, D: !!S.D, lI: !!S.lI, lD: !!S.lD, sube: S.cam ? 1 : 0, cam: S.cam ? S.sel : null, humo: !!S.humo, mira: redondo(((punto || [320])[0] - 320) / 320),
   j: [...jugadores].map(([, j]) => ({ yo: j.yo, quien: j.quien, id: j.id, x: redondo(j.x), z: redondo(j.z), yaw: redondo(j.yaw), anda: j.anda, luz: redondo(j.luz), encima: j.encima > 0, at: j.at > 0 ? 1 : 0 })) });
 }
}
/* lo que el guardia ve: en las cámaras, donde están de verdad; en la oficina, por sus pasillos */
const deQuien = a => [...jugadores.values()].find(j => PANAS[j.quien].nombre === a.nombre);
function posar(a, id) { const j = deQuien(a); if (!j || j.id !== id || j.vid !== id) return null; const q = cuerpo(j), z = Math.min(q.z, 3.1), lim = .5 * (7 - z); return { ...q, z, x: Math.max(-lim, Math.min(lim, q.x)) } } // pegado a la pared de la cámara no se le vería: se le trae al borde del cuadro
function enPasillos() {
 const l = []; for (const [, j] of jugadores) {
  if (j.id !== 'O' || j.vid !== 'O' || S.fin?.a?.nombre === PANAS[j.quien].nombre) continue;
  const b = MUNDO.enBoca(j.vx, j.vz); l.push({ nombre: PANAS[j.quien].nombre, lado: b ? b[0] : j.vx < 0 ? 'I' : 'D', z: b ? b[2] : 0, andando: !!j.anda, v: 2.4, dentro: !b, mundo: { x: j.vx, z: j.vz, yaw: j.vyaw } });
 }
 return l;
}
function fin(gana, quien = '', de) { if (!jugando) return; jugando = false; canal?.enviar({ t: 'fin', gana, quien, de }) }

/* ---------- el monstruo ---------- */
const otros = new Map(); // los demás monstruos, seguidos con suavidad
function delAnfitrion(m) {
 if (m.t === 'sala') pintarSala(m.jugadores, m.guardia);
 if (m.t === 'llena') { salir(); menu(); abrir(); return texto(m.txt || 'La partida ya ha empezado o está llena.') }
 if (rol !== 'monstruo') return;
 if (m.t === 'empieza') {
  const p = m.puestos.find(p => p.id === yo); if (!p) return;
  mio = { id: p.sala, x: p.x, z: p.z, yaw: rumbo(p.sala, p.x, p.z), alza: -.05, cd: 12, env: 0, sprint: 0, ciega: 0, v: 0, dx: 0, dz: 0, paso: 0, alto: 0, t: 0, golpe: 0, luz: 0, aviso: 'Llega a la oficina y atrapa al guardia.', tAviso: 6, fin: null };
  for (const p of MUNDO.PUERTAS_VIVAS) p.ang = p.meta = 0; MUNDO.luzHasta = 0; Object.assign(MUNDO.oficina, { t: 0, pI: 0, pD: 0, susto: 0, guardia: true }); otros.clear(); estado = null; jugando = true; $('red').hidden = true; SALA.cierra(true); vista(true);
 }
 if (!mio) return;
 if (m.t === 'estado') {
  if (estado) for (const l of ['I', 'D']) if (m[l] !== estado[l] && PLANO.pos(mio)[1] > -24) tocar(m[l] ? 'portazo' : 'subida', mio.id === 'O' ? .9 : .4, ladoDe(mio) === l ? 0 : .6, 0, .5);
  estado = m; Object.assign(MUNDO.oficina, { hora: m.hora, e: m.energia, I: m.I, D: m.D, lI: m.lI, lD: m.lD, apagado: m.energia <= 0, cam: m.cam, destino: m.sube ? 0 : m.mira });
  const vivos = new Set(); for (const j of m.j) { if (j.yo === yo) { mio.luz = j.luz; continue } vivos.add(j.yo); otros.set(j.yo, Object.assign(otros.get(j.yo) || {}, j)) } for (const k of otros.keys()) if (!vivos.has(k)) otros.delete(k);
 }
 if (m.t === 'aturde') { Object.assign(mio, { at: m.s, id: 'O', x: m.x, z: m.z, v: 0, nieve: 1, golpe: .5, aviso: 'La compuerta te ha dado en la cabeza.', tAviso: m.s }); tocar('portazo', 1, 0, 0, .5) }
 if (m.t === 'golpe') { MUNDO.oficina.golpea[m.l] = 1; if (mio.id === 'O') tocar('portazo', .7, 0, 0, .5) }
 if (m.t === 'aviso') { mio.aviso = m.txt; mio.tAviso = 3; if (m.cd) mio.cd = m.cd }
 if (m.t === 'echar') { if (m.id != null) { mio.id = m.id; mio.x = m.x; mio.z = m.z; mio.nieve = .5 } mio.ciega = m.ciega || 0; mio.aviso = m.txt; mio.tAviso = 3 }
 if (m.t === 'fin') { jugando = false; mio.fin = { ...m, t: 0 }; mio.yaw0 = mio.yaw; if (m.de === yo) grito(elegido); document.exitPointerLock?.() }
}
function rumbo(id, x, z) { const v = MUNDO.vanos(id)[0]; return v ? Math.atan2(x - v.m.x, z - v.m.z) : 0 } // al empezar, mirando a una puerta
const teclas = {};
function poder() {
 if (!jugando || !mio || mio.cd > 0 || mio.at > 0) return;
 if (elegido === 1) { mio.sprint = 3; mio.cd = PODER[1].cd; mio.aviso = '¡Corre!'; mio.tAviso = 2 } else canal.enviar({ t: 'poder' });
}
function ataque() {
 if (!jugando || !mio || mio.golpe > 0 || mio.ciega > 0 || mio.at > 0) return;
 mio.golpe = .5; const b = boca(mio); if (alGuardia(mio) < ALCANCE + .3 || b && b[2] > -1.4 && estado?.[b[0]]) { enviarme(); canal.enviar({ t: 'ataque' }) }
}
const enviarme = () => canal.enviar({ t: 'yo', id: mio.id, x: redondo(mio.x), z: redondo(mio.z), yaw: redondo(mio.yaw), anda: mio.v > .4 });
function puertasMonstruo(dt) { // los monstruos no llaman: empujan, y la puerta se cierra sola detrás
 const todos = [mio, ...otros.values()];
 MUNDO.agachado = false;
 for (const p of MUNDO.PUERTAS_VIVAS) {
  if (p.rejilla) continue; // por ahí no caben
  let cerca = null, d = 1.9;
  for (const j of todos) { if (j === mio && elegido === 0 && estado?.humo) continue; const v = MUNDO.vanos(j.id).find(v => v.p === p); if (!v) continue; const l = Math.hypot(j.x - v.m.x, j.z - v.m.z); if (l < d) { d = l; cerca = v } }
  if (cerca && !p.meta) { p.meta = cerca.desdeSala ? 1.75 : -1.75; if (MUNDO.vanos(mio.id).some(v => v.p === p)) SONIDO.puerta('madera', true, .5) } else if (!cerca) p.meta = 0;
 }
 MUNDO.puertas(dt, 1.7, p => { if (MUNDO.vanos(mio.id).some(v => v.p === p)) SONIDO.portazo('madera', .6) });
}
function mover(dt) {
 const O = MUNDO.oficina; mio.t += dt; O.t = mio.t; mio.cd -= dt; mio.sprint -= dt; mio.ciega -= dt; mio.at = Math.max(0, (mio.at || 0) - dt); mio.tAviso -= dt; mio.golpe -= dt; mio.nieve = Math.max(0, (mio.nieve || 0) - dt);
 for (const l of ['I', 'D']) { O['p' + l] += ((estado?.[l] ? 1 : 0) - O['p' + l]) * Math.min(1, dt * (estado?.[l] ? 9 : 6)); if (Math.abs(O['p' + l] - (estado?.[l] ? 1 : 0)) < .02) O['p' + l] = estado?.[l] ? 1 : 0; O.golpea[l] = Math.max(0, O.golpea[l] - dt * 3) }
 O.mira = (O.mira || 0) + ((O.destino || 0) - (O.mira || 0)) * Math.min(1, dt * 6); O.susto += ((jugando && alGuardia(mio) < 3 || mio.fin?.gana === 'monstruos' ? 1 : 0) - O.susto) * Math.min(1, dt * 7);
 for (const j of otros.values()) sigue(j, dt); MUNDO.parpadeo = Math.max(0, MUNDO.parpadeo - dt);
 puertasMonstruo(dt);
 if (mio.fin) return ultimo(dt);
 mio.yaw += ((teclas.arrowleft || teclas.q ? 1 : 0) - (teclas.arrowright ? 1 : 0)) * dt * 2.6;
 let av = (teclas.w || teclas.arrowup ? 1 : 0) - (teclas.s || teclas.arrowdown ? 1 : 0), la = (teclas.d ? 1 : 0) - (teclas.a ? 1 : 0), v = VEL * (mio.sprint > 0 ? 1.9 : 1) * (estado && estado.cam === mio.id ? .45 : 1);
 const b = boca(mio);
 if (mio.at > 0) { av = la = 0; mio.v = 0 } else if (mio.ciega > 0) { // ciego: recula pasillo atrás
  av = la = 0; if (b && b[2] > -8.8) { const L = MUNDO.LADOS[b[0]]; av = 1; v = 3; mio.dx = -Math.sin(L.a); mio.dz = -Math.cos(L.a) }
 } else if (av || la) { const n = Math.hypot(av, la), s = Math.sin(mio.yaw), c = Math.cos(mio.yaw); mio.dx = (-s * av + c * la) / n; mio.dz = (-c * av - s * la) / n }
 mio.v += ((av || la ? v : 0) - mio.v) * Math.min(1, dt * 10);
 const largo = mio.v * dt, trozos = Math.ceil(largo / .08) || 1, id0 = mio.id; let hecho = 0;
 for (let i = 0; i < trozos; i++) {
  const x = mio.x, z = mio.z, id = mio.id, g = MUNDO.paso(mio, mio.dx * largo / trozos, mio.dz * largo / trozos);
  if (id !== mio.id && elegido === 0 && estado?.humo) { Object.assign(mio, { id, x, z, yaw: mio.yaw - g }); mio.aviso = 'No puedes salir mientras haya humo.'; mio.tAviso = 2; break }
  if (g) { const c = Math.cos(g), s = Math.sin(g), ex = mio.dx, ez = mio.dz; mio.dx = ex * c + ez * s; mio.dz = -ex * s + ez * c }
  hecho += id === mio.id ? Math.hypot(mio.x - x, mio.z - z) : largo / trozos;
 }
 if (b) { const q = boca(mio); if (q && q[2] > -.45 && O['p' + q[0]] > .95) { const L = MUNDO.LADOS[q[0]], w = q[2] < -.08 ? -.5 : .35, c = Math.cos(L.a), s = Math.sin(L.a); mio.x = L.x + q[1] * c + w * s; mio.z = L.z - q[1] * s + w * c } } // la compuerta baja: a un lado o al otro
 mio.alto += (MUNDO.piso(mio.id, mio.x, mio.z) - mio.alto) * Math.min(1, dt * 11);
 const antes = Math.floor(mio.paso); mio.paso += hecho / .95; if (Math.floor(mio.paso) !== antes) { SONIDO.paso(MUNDO.pisada(mio.id, mio.x, mio.z), 1, antes % 2 ? .15 : -.15); son('sine', 62, 34, .11, .14, 0) } SONIDO.prepara();
 if ((mio.env -= dt) <= 0 || id0 !== mio.id) { mio.env = .06; enviarme() }
}
function ultimo(dt) { // el final: si lo has cogido tú, te lanzas sobre él
 mio.fin.t += dt; mio.v = 0; if (mio.fin.de !== yo || mio.id !== 'O') return;
 const k = Math.min(1, dt * 7), d = alGuardia(mio), a = Math.atan2(mio.x - SILLA[0], mio.z - SILLA[1]); mio.yaw += Math.atan2(Math.sin(a - mio.yaw), Math.cos(a - mio.yaw)) * k; mio.alza += (-.28 - mio.alza) * k; if (d > .62) { mio.x += (SILLA[0] - mio.x) * k * .5; mio.z += (SILLA[1] - mio.z) * k * .5 }
}
function dibujar() {
 const bote = calma ? 0 : Math.abs(Math.sin(mio.paso * Math.PI)) * .045 * Math.min(1, mio.v), tiembla = !calma && (mio.golpe > .35 || mio.ciega > 0 || mio.at > 0 || mio.fin?.t < .7 && mio.fin.de === yo) ? .02 : 0, q = () => (Math.random() - .5) * tiembla;
 g.save(); g.setTransform($('c').width / 640, 0, 0, $('c').height / 360, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
 O3D.salaViva([], mio.id, mio.t, O3D.hazSala(mio.id).color || LUZ[mio.id], g, { x: mio.x, y: 1.66 + bote + mio.alto + q(), z: mio.z, yaw: mio.yaw + q(), alza: mio.alza + q(), mundo: MUNDO, nocturna: true, quienes: id => [...otros.values()].filter(j => j.vid === id && j.id === id).map(cuerpo) });
 AMBIENTE.paso(1 / 60, MUNDO.PASILLOS.find(P => P.id === mio.id)?.tema || mio.id, jugando ? Math.max(0, 1 - alGuardia(mio) / 8) : 0); grano(.05); vineta(.55); marcador_(); g.restore();
}
function marcador_() {
 const l = (s, x, y, tam = 13, color = '#e8d8b0', al = 'left', f = "'Special Elite',monospace") => { g.font = tam + 'px ' + f; g.textAlign = al; g.fillStyle = '#000c'; g.fillText(s, x + 1, y + 1); g.fillStyle = color; g.fillText(s, x, y) }, b = boca(mio);
 const quema = mio.ciega > 0 ? Math.min(.9, mio.ciega / 2) : Math.min(.55, (mio.luz || 0) / 1.8 * .55); if (quema > .01) { g.fillStyle = 'rgba(255,248,226,' + quema + ')'; g.fillRect(0, 0, 640, 360) } // la linterna del guardia, cada vez más fuerte
 if (mio.nieve > 0 && !calma) { g.globalAlpha = mio.nieve; g.drawImage(azar(RUIDO), 0, 0, 640, 360); g.globalAlpha = 1 }
 const h = estado ? estado.hora : 0; l((Math.floor(h) || 12) + ' AM', 626, 24, 18, '#e8d8b0', 'right'); l(PANAS[elegido].nombre, 14, 24, 16);
 const p = PODER[elegido], listo = mio.cd <= 0; l((MOVIL ? '' : 'ESPACIO · ') + p.n + (listo ? '  LISTO' : '  ' + Math.ceil(mio.cd) + ' s'), 14, 346, 13, listo ? '#ffd27a' : '#8a8270');
 if (!mio.fin) {
  if (estado && estado.cam === mio.id) { if (mio.t % .8 < .5 || calma) l('● TE ESTÁN MIRANDO', 320, 48, 17, '#ff5a48', 'center') }
  else if (mio.luz > .15 && mio.ciega <= 0) l('LA LINTERNA TE DA: ATRÁS', 320, 48, 17, '#8a1206', 'center');
  const cerca = alGuardia(mio) < ALCANCE + .3, tapa = b && b[2] > -1.4 && estado?.[b[0]], [tecla, pie] = cerca ? ['CLIC', 'Atacar'] : mio.tAviso > 0 ? ['', mio.aviso] : tapa ? ['CLIC', 'Golpear la compuerta'] : mio.t < 14 ? ['', 'WASD andar · ratón mirar · clic atacar'] : ['', ''];
  MOCHILA.aviso(g, 'monstruo', tecla, pie, 226, 322, 1 / 60, tecla ? 14 : 11, cerca);
  if (!MOVIL && !document.pointerLockElement && mio.t > 1) l('Haz clic para mirar con el ratón', 320, 190, 13, '#e8d8b0', 'center');
 }
 PLANO.dibuja(g, mio, { t: mio.t, cam: estado?.cam, I: estado?.I, D: estado?.D, otros: [...otros.values()] }, ...(MOVIL ? [14, 34, 130] : [458, 205, 172]));
 if (mio.fin) {
  const f = mio.fin, gane = f.gana === 'monstruos', k = Math.min(1, Math.max(0, f.t - (f.de === yo ? 1.1 : .1)) * 1.6); g.fillStyle = f.de === yo ? 'rgba(' + Math.round(70 * (1 - k)) + ',0,0,' + k * .92 + ')' : 'rgba(0,0,0,' + k * .88 + ')'; g.fillRect(0, 0, 640, 360);
  g.globalAlpha = k; l(gane ? '¡' + f.quien + ' atrapó al guardia!' : 'El guardia llegó a las 6', 320, 172, 24, gane ? '#ff5a48' : '#e8d8b0', 'center'); l(MOVIL ? 'Sal desde el menú de la derecha' : 'Pulsa Esc para volver al archivo', 320, 202, 13, '#a89c80', 'center'); g.globalAlpha = 1;
 }
}
function vista(si) {
 if (!si) { MUNDO.oficina.guardia = false; return }
 for (const id of ['ov', 'guia', 'aviso', 'conf', 'sis', 'map', 'salir', 'pila', 'tut', 'quedar']) $(id).hidden = true; S = null; pantalla();
}

/* ---------- enganches con el juego ---------- */
function ciclo(dt) { // true: este fotograma es del monstruo y el juego normal no dibuja
 if (rol !== 'monstruo' || !mio) return false;
 mover(dt); dibujar();
 return true;
}
addEventListener('keydown', e => {
 if (rol !== 'monstruo' || !mio) return;
 e.stopImmediatePropagation(); const k = e.key.toLowerCase(); teclas[k] = true;
 if (k.startsWith('arrow')) e.preventDefault();
 if (k === ' ') { e.preventDefault(); if (!e.repeat) poder() }
 if (k === 'f' && !e.repeat) ataque();
 if (k === 'n' && !e.repeat) { teclas.n = false; return window.VOZ?.panel() } // la sensibilidad de la cámara
 if (k === 'escape' && (mio.fin || confirm('¿Salir de la partida?'))) { salir(); menu() }
}, true);
addEventListener('keyup', e => { teclas[e.key.toLowerCase()] = false }, true);
addEventListener('blur', () => { for (const k in teclas) teclas[k] = false });
addEventListener('mousemove', e => { if (rol === 'monstruo' && mio && !mio.fin && (document.pointerLockElement || e.tactil)) { const v = .0026 * (window.VOZ?.AJ.sens ?? 1); const [x, y] = RATON(e); mio.yaw -= x * v; mio.alza = Math.max(-1.2, Math.min(1.2, mio.alza - y * v)) } });
addEventListener('mousedown', e => {
 if (rol !== 'monstruo' || !mio || mio.fin || !$('red').hidden) return;
 try { audio = audio || new AudioContext(); audio.resume() } catch {}
 if (document.pointerLockElement) ataque(); else { const p = $('c').requestPointerLock?.(); p?.catch?.(() => {}); if (alGuardia(mio) < ALCANCE + .3 || boca(mio)) ataque() }
});
return {
 conectar, abrir, salir, crear, unirse, empezarPartida, anfitrion, posar, enPasillos, fin, ciclo, poder, ataque, PODER, teclas,
 cerrarMenu: () => { salir() }, get rol() { return rol }, get mio() { return mio }, get estado() { return estado }, get jugadores() { return jugadores }, get codigo() { return codigo },
};
})();
