/* ===== EL MONITOR CENTRAL =====
 Pínchalo para sentarte delante: estado de la cabina, repetir la emisión y las fichas de quién anda suelto.
 El tiempo sigue corriendo, y mientras lo miras no alumbras. */
window.PANEL = (() => {
let caja, hoja = 'estado', ultimo = '';
const HOJAS = { estado: 'ESTADO', emision: 'EMISIÓN', fichas: 'FICHAS' };
function montar() {
 caja = document.createElement('div'); caja.id = 'panel'; caja.hidden = true;
 caja.innerHTML = '<div class="tubo" role="dialog" aria-label="Monitor central"><header><b>ARCHIVO-90</b><span id="pn-hora"></span></header><nav>' +
  Object.entries(HOJAS).map(([k, n]) => `<button data-hoja="${k}">${n}</button>`).join('') + '<button data-cerrar>SALIR</button></nav><section id="pn-cuerpo"></section></div>';
 $('stage').append(caja);
 caja.addEventListener('click', e => {
  const b = e.target.closest('button'); if (e.target === caja) return cerrar(); if (!b) return;
  if (audio) tocar('boton', .5, 0, 0, .15);
  if (b.dataset.hoja) { hoja = b.dataset.hoja; ultimo = '' } else if ('cerrar' in b.dataset) return cerrar();
  else if (b.dataset.hacer === 'audio') reiniciar('audio');
  else if (b.dataset.hacer === 'emision' && !llamando) llamar(S.noche);
  pintar();
 });
}
const barra = (v, mal) => `<i class="barra${mal ? ' mal' : ''}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></i>`;
const puerta = l => S.rota[l] ? '<em>ROTA</em>' : S.atasco[l] ? '<em>OCUPADA</em>' : (S[l] ? 'CERRADA' : 'ABIERTA') + (S.atrancado[l] ? ' · ATRANCADA' : '');
function cuerpo() {
 if (hoja === 'estado') return `<dl><dt>ENERGÍA</dt><dd>${barra(S.e, S.e <= 20)}${Math.ceil(S.e)}%</dd><dt>CONSUMO</dt><dd>${'▮'.repeat(uso())}${'▯'.repeat(Math.max(0, 5 - uso()))}</dd>
  <dt>DIFERENCIAL</dt><dd>${S.noche < 2 ? 'ESTABLE' : barra(S.calor, S.calor >= 65) + (S.calor >= 65 ? 'CALIENTE' : 'normal')}</dd>
  <dt>PUERTA IZQ.</dt><dd>${puerta('I')}</dd><dt>PUERTA DER.</dt><dd>${puerta('D')}</dd>
  <dt>AUDIO</dt><dd>${S.fallo.audio ? (S.reinicio ? 'REINICIANDO...' : '<em>AVERIADO</em> <button data-hacer="audio">REINICIAR</button>') : 'OK'}</dd>
  <dt>AIRE</dt><dd>${S.tox > 0 ? barra(S.tox, true) + Math.round(S.tox) + '% tóxico' : 'limpio'}</dd></dl>`;
 if (hoja === 'emision') return `<p>PROGRAMA ${Math.min(5, S.noche)} · La Hora de los Panas</p><p>${llamando ? 'Sonando ahora mismo.' : 'La grabación de esta noche está en la cinta.'}</p><button data-hacer="emision"${llamando ? ' disabled' : ''}>REPETIR LA EMISIÓN</button>
  <p class="pie">${S.aire?.t > 0 ? 'EN EL AIRE: se mueven más deprisa.' : ''}</p>`;
 return S.panas.filter(activo).map(a => `<article><h4>${a.nombre}</h4><p>${CONSEJOS[a.tipo].replace('Te asfixiaste. ', '')}</p></article>`).join('') || '<p>Nadie en la lista.</p>';
}
function pintar() {
 const h = S.t / HORA | 0;
 $('pn-hora').textContent = (h || 12) + ':' + String((S.t % HORA) | 0).padStart(2, '0') + ' AM · NOCHE ' + (S.noche > 5 ? 'ESPECIAL' : S.noche);
 for (const b of caja.querySelectorAll('[data-hoja]')) b.classList.toggle('on', b.dataset.hoja === hoja);
 const t = cuerpo(); if (t !== ultimo) { ultimo = t; $('pn-cuerpo').innerHTML = t }
}
function abrir() {
 if (!S || S.fin || S.pausa || S.cam || S.escondido || S.e <= 0 || S.bajon) return;
 S.panel = true; S.lI = S.lD = false; caja.hidden = false; hoja = 'estado'; ultimo = ''; pintar(); if (audio) tocar('rele', .6);
}
function cerrar() { if (S) S.panel = false; if (caja) caja.hidden = true }
function paso() { // cada fotograma
 if (!caja) return;
 if (!S || !S.panel) { caja.hidden = true; return }
 if (S.fin || S.cam || S.escondido || S.e <= 0 || S.bajon) return cerrar();
 S.lI = S.lD = false; pintar();
}
montar();
return { abrir, cerrar, paso };
})();
