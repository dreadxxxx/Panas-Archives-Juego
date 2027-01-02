/* ===== LA CABEZA =====
 La cámara en primera persona pesa: baja con cada pisada (la misma que suena), se va hacia el pie que apoya, se inclina al ir de lado y tarda en pararse.
 Después de correr se le nota el aliento, y herida va torcida, respira mal y se le nublan los bordes hasta que la curan. Nunca mueve hacia dónde apuntas: solo la vista.
 Cada uno decide cuánto (Ajustes): balanceo al andar y temblor de los golpes, de 0 a 100. Con el modo tranquilo, nada.
 CAMARA.mira(dt, {...}) -> { x, y, yaw, alza, giro } · CAMARA.golpe(fuerza, lado) · CAMARA.pinta(g, dt) */
window.CAMARA = (() => {
const AJ = { bob: 1, temblor: 1 }; try { Object.assign(AJ, JSON.parse(localStorage.getItem('panas-camara') || '{}')) } catch {}
const guarda = () => { try { localStorage.setItem('panas-camara', JSON.stringify(AJ)) } catch {} };
const muelle = (k, c) => { const m = { x: 0, v: 0, da(dt, a = 0) { for (let r = Math.min(dt, .1); r > 0; r -= .008) { const q = Math.min(r, .008); m.v += ((a - m.x) * k - m.v * c) * q; m.x += m.v * q } return m.x } }; return m };
const hunde = muelle(150, 15), ladea = muelle(46, 9), cabecea = muelle(95, 11), tuerce = muelle(80, 9), vira = muelle(80, 11), avanza = muelle(40, 9);
let t = 0, anda = 0, corre_ = 0, cansa = 0, dano = 0, pie = 0, yawA = null, giraV = 0, aliento = 0, late = 0, borde = null;
const suave = k => k * k * (3 - 2 * k), lim = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;

function mira(dt, { paso = 0, v = 0, corre = false, bajo = false, yaw = 0, lado = 0, frente = 0, herido = false, aire = 1, quieto = false, peso = 1 } = {}) {
 t += dt; const B = calma ? 0 : AJ.bob, T = calma ? 0 : AJ.temblor, li = Math.min(1, dt * 7);
 anda += ((quieto ? 0 : lim(v / 1.7, 0, 1.25)) - anda) * li; corre_ += ((corre && !quieto ? 1 : 0) - corre_) * Math.min(1, dt * 4); dano += ((herido ? 1 : 0) - dano) * Math.min(1, dt * (herido ? 5 : .55));
 cansa = lim(cansa + (corre ? dt / 5.5 : -dt / 7.5), 0, 1); const jadeo = Math.max(cansa, (1 - aire) * .9);
 /* la pisada: un golpe seco hacia abajo que el cuerpo recoge */
 const n = Math.floor(paso); if (n !== pie) { if (Math.abs(n - pie) < 3 && !quieto) { const f = (bajo ? .05 : .11 + .15 * corre_) * peso, l = n % 2 ? -1 : 1, cojo = dano * (n % 2 ? 1 : 0); hunde.v -= f + .2 * cojo; ladea.v += l * (.05 + .07 * corre_) + cojo * .22; cabecea.v -= .05 * corre_ + .1 * cojo } pie = n }
 const f = paso * PI, sube = Math.abs(Math.sin(f)), va = Math.sin(f), A = anda * (bajo ? .6 : 1) * peso;
 const gira = yawA == null || !dt ? 0 : Math.atan2(Math.sin(yaw - yawA), Math.cos(yaw - yawA)) / dt; yawA = yaw; giraV += (lim(gira, -3, 3) - giraV) * Math.min(1, dt * 6);
 const r = 1.5 + 2.9 * jadeo + 1.1 * dano, ph = aliento += dt * r, so = Math.sin(ph) + .25 * Math.sin(ph * 2 + .7), pecho = (.0022 + .0105 * jadeo + .0045 * dano) * (1 - .55 * anda * (1 - jadeo));
 const lean = ladea.da(dt, -lado * .021 * anda - giraV * .0055), prisa = avanza.da(dt, frente * (.006 + .012 * corre_) * anda);
 const y = B * (A * (.02 + .016 * corre_) * sube + hunde.da(dt) * .16) + B * pecho * so, x = B * A * (.012 + .011 * corre_) * va + B * dano * .006 * Math.sin(t * .9);
 const tiembla = T * dano * .0016;
 return { x, y: y - B * dano * .02, yaw: B * A * .0022 * va + T * vira.da(dt) + tiembla * Math.sin(t * 7.3), alza: -B * prisa + B * cabecea.da(dt) * .05 + B * pecho * .55 * Math.cos(ph) + T * tuerceA.da(dt) + tiembla * Math.sin(t * 6.1 + 1),
  giro: B * (lean + A * (.0045 + .006 * corre_) * va) + T * tuerce.da(dt) + B * dano * (.016 + .008 * Math.sin(t * .8)) };
}
const tuerceA = muelle(120, 12);
/* un golpe: la cabeza salta hacia un lado, y el cuerpo la vuelve a poner en su sitio */
const golpe = (f = 1, l = Math.random() < .5 ? -1 : 1) => { tuerce.v += l * 1.5 * f; tuerceA.v += -1.25 * f; vira.v += l * .9 * f; hunde.v -= .5 * f };

/* lo que se ve al estar herido: los bordes se nublan y se oscurecen al ritmo del corazón. El centro, siempre limpio */
let sello = null;
function pinta(g, dt) {
 if (dano < .02) return; const f = 1.15 + .9 * cansa; late = (late + dt * f) % 1; const pu = calma ? .5 : Math.max(0, 1 - late * 5) + .6 * Math.max(0, 1 - Math.abs(late - .24) * 9), k = suave(lim(dano, 0, 1));
 if (!MOVIL && !baja) { const W = 320, H = 180; borde ??= Object.assign(document.createElement('canvas'), { width: W, height: H }); sello ??= (() => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); x.scale(1, H / W); const d = x.createRadialGradient(W / 2, W / 2, W * .3, W / 2, W / 2, W * .66); d.addColorStop(0, '#0000'); d.addColorStop(.55, '#000a'); d.addColorStop(1, '#000'); x.fillStyle = d; x.fillRect(0, 0, W, W); return c })();
  const x = borde.getContext('2d'); x.globalCompositeOperation = 'copy'; x.filter = 'blur(2.4px)'; x.drawImage($('c'), 0, 0, W, H); x.filter = 'none'; x.globalCompositeOperation = 'destination-in'; x.drawImage(sello, 0, 0); x.globalCompositeOperation = 'source-over'; g.save(); g.globalAlpha = k * (.75 + .25 * pu); g.drawImage(borde, 0, 0, 640, 360); g.restore() }
 g.save(); g.globalAlpha = k * (.5 + .22 * pu); const d = g.createRadialGradient(320, 180, 175, 320, 180, 385); d.addColorStop(0, 'rgba(20,0,0,0)'); d.addColorStop(.6, 'rgba(34,2,1,.55)'); d.addColorStop(1, 'rgba(16,0,0,1)'); g.fillStyle = d; g.fillRect(0, 0, 640, 360); g.restore();
}
/* y lo que se oye: aire que entra a trompicones y sale con un quejido. Solo lo oye quien lo sufre */
let sopla = 0; const respira = dt => { if (dano < .3 || (sopla -= dt) > 0) return; const p = 2.5 - 1.1 * cansa, v = .055 + .05 * cansa; sopla = p * (.92 + Math.random() * .16); soplo(.5, 480, 980, v, 0); setTimeout(() => soplo(.22, 820, 640, v * .5, 0), 470); setTimeout(() => soplo(.75, 760, 280, v * 1.15, 0), p * 430) };
return { AJ, guarda, mira, golpe, pinta, respira, get dano() { return dano }, get cansa() { return cansa }, limpia() { dano = cansa = anda = corre_ = 0; yawA = null } };
})();
