/* Animaciones de Ethan, Claudenso y Lenningo. Mismas articulaciones y ejes que en poses.js. */
(() => {
const { andar, quieto, suave, pulso, garras } = MARCHA, sin = Math.sin, max = Math.max;

/* ---- Ethan: manos en los bolsillos, cabeza gacha, humo que no para ---- */
const ethan = t => { // se ahoga: cada bocanada le levanta el pecho y le echa la cabeza atrás (a compás de caraBestia), y a ratos tose doblado
 const aire = max(0, sin(t * 1.9)) ** 2, tos = pulso(t, 7.3, .5) * (.6 + .4 * sin(t * 26)), peso = sin(t * .37), p = {
  sube: -.02 + aire * .012 - tos * .02, lado: peso * .022, lumbar: [.07 - aire * .035 + tos * .13, sin(t * .5) * .05, -peso * .035], torax: [.09 - aire * .1 + tos * .12, 0, peso * .03], cuello: [.13 - aire * .13, 0, 0],
  craneo: [.06 + sin(t * .37) * .04 - aire * .08 + tos * .14, sin(t * .23) * .2, sin(t * .41) * .05],
  brazoI: [-.05, -.95, -.26], antebrazoI: [.16, 0, 1.37], manoI: [.1, 0, .1], dedosI: [.3, 0, 0],
  brazoD: [-.05, .95, .26], antebrazoD: [.16, 0, -1.37], manoD: [.1, 0, -.1], dedosD: [.3, 0, 0],
  pies: quieto(.05, .04, -.03, .28), oculta: ['manoI', 'manoD'], // las manos, dentro de los bolsillos
 };
 for (let i = 0; i < 3; i++) p['humo' + i] = [sin(t * .9 + i * 2) * .16, sin(t * .6 + i * 1.3) * .5, sin(t * 1.4 + i) * .16];
 return p;
};
POSES.Ethan = {
 espera: ethan,
 andar(t, v = 1) { // pesado, sin sacar las manos de los bolsillos
  const p = ethan(t); p.sube = -.005; p.lumbar = [.08, 0, 0];
  return andar(p, t, v, { T: 1.25, brazo: .05, codo: 0, giro: .1, balanceo: .034, alza: .055, planta: .15 });
 },
 aura(t) { // nonchalant: la espalda en la pared, un pie contra ella y las manos en los bolsillos; de vez en cuando ladea la cabeza
  const p = ethan(t * .6), mira = suave(sin(t * .55) * 2.2 - .6);
  p.sube = -.045; p.lado = -.02; p.lumbar = [-.19, 0, .03]; p.torax = [-.05 + sin(t * .8) * .012, 0, .02]; p.cuello = [.12, 0, 0]; p.craneo = [.2 - mira * .12, .3 - mira * .5, .1 - mira * .16];
  p.pies = { I: { x: -.08, z: .2, y: 0, yaw: -.2, cabeceo: 0 }, D: { x: .1, z: -.13, y: .36, yaw: .12, cabeceo: 1.15 } };
  return p;
 },
 puerta(t) { // se inclina hacia dentro y ladea la capucha; el humo entra con él
  const p = ethan(t), tose = pulso(t, 3.8, .35);
  p.lumbar = [.24 + tose * .12, -.06, 0]; p.torax = [.14 + tose * .1, 0, 0]; p.craneo = [-.26, sin(t * .6) * .1, .22];
  p.brazoI = [-.2, 0, -1.25]; p.antebrazoI = [-.3, 0, -1.3]; p.dedosI = [.3, 0, 0]; p.oculta = ['manoD'];
  p.pies = quieto(.04, .12, -.12, .2);
  return p;
 },
 ataque(t, k = 1) {
  const p = ethan(t), s = suave(k * 1.3), v = sin(t * 37) * .05 * s;
  p.lumbar = [.04 + s * .28, v, 0]; p.torax = [s * .16, 0, v]; p.craneo = [-s * .5, sin(t * 23) * .08 * s, v * 2];
  garras(p, s, [[-1.13, -.35, 1.57], [-.94, -.99, 2.25], [-.03, .14, -.34]], v); p.oculta = s < .15 ? ['manoI', 'manoD'] : null;
  p.pies = quieto(.05, .2 * s, -.2 * s, .2);
  return p;
 },
};

/* ---- Claudenso: agazapado, las manos en garra, se mueve a tirones ---- */
const clau = t => {
 const tic = pulso(t + 1, 3.1, .18), aire = sin(t * 2.3), peso = sin(t * .9);
 return {
  sube: -.13 + aire * .008, lado: peso * .03, lumbar: [.26 + aire * .02, sin(t * .8) * .09, -peso * .05], torax: [.1, 0, tic * .1], cuello: [-.1, 0, 0],
  craneo: [-.24 + tic * .14, sin(t * .7) * .22, sin(t * .53) * .12 - tic * .3], mandibula: [pulso(t, 4.3, .5) * .14, 0, 0],
  brazoI: [-.3, 0, -1.0], antebrazoI: [-.75, 0, -.35],
  brazoD: [-.65 - tic * .3, 0, .6], antebrazoD: [-.7, 0, .4], manoD: [-.35, 0, 0], dedosD: [.5 + .16 * sin(t * 3.4 + 2), 0, 0],
  pies: quieto(.13, .1, -.08, .4, .5),
 };
};
POSES.Claudenso = {
 espera: clau,
 dormido(t) { // sentado en el suelo, vencido hacia delante, con algún calambre
  const p = clau(t), aire = sin(t * .9), tic = pulso(t, 7.3, .14);
  p.sube = -.6; p.lado = 0; p.lumbar = [.3 + aire * .02, 0, .1]; p.torax = [.32 + aire * .025, 0, .06]; p.cuello = [.3, 0, 0]; p.craneo = [.42 + aire * .03 - tic * .2, 0, .3]; p.mandibula = [.12, 0, 0];
  p.brazoI = [.05, 0, -.3]; p.antebrazoI = [-.25, 0, 0]; p.brazoD = [.02 - tic * .2, 0, .34]; p.antebrazoD = [-.25, 0, 0]; p.manoD = [-.1, 0, 0]; p.dedosD = [.2, 0, 0];
  p.pies = null; p.musloI = [-1.5, .22, 0]; p.espinillaI = [.12, 0, 0]; p.pieI = [.1, -.3, 0]; p.musloD = [-1.72, -.3, 0]; p.espinillaD = [.72, 0, 0]; p.pieD = [-.3, .3, 0];
  return p;
 },
 andar(t, v = 1) { // corre echado hacia delante, cojeando de los hierros
  const p = clau(t), corre = v > 1.4; p.sube = -.05; p.lumbar = [corre ? .5 : .24, 0, 0]; p.craneo = [corre ? -.5 : -.24, 0, sin(t * 7) * .08];
  p.brazoI = [-.2, 0, -.55]; p.antebrazoI = [-.8, 0, -.2]; p.brazoD = [-.35, 0, .3]; p.antebrazoD = [-.9, 0, .1];
  return andar(p, t, v, { T: corre ? .72 : 1.0, apoyo: corre ? .45 : .6, alza: corre ? .15 : .07, planta: .16, brazo: corre ? .95 : .4, codo: .4, bote: corre ? .035 : .014, giro: .16, cojea: corre ? .1 : .3, abre: .02 });
 },
 puerta(t) {
  const p = clau(t), f = pulso(t, 2.4, .5);
  p.lumbar = [.3 + f * .15, -.1, -.08]; p.craneo = [-.42, .12, .34 + f * .2]; p.mandibula = [.05 + f * .15, 0, 0];
  p.brazoI = [-.4, 0, -1.3]; p.antebrazoI = [-.5, 0, -1.1];
  p.brazoD = [-1.2 - f * .2, 0, .25]; p.antebrazoD = [-.8, 0, .3]; p.dedosD = [f * .8, 0, 0];
  return p;
 },
 ataque(t, k = 1) {
  const p = clau(t), s = suave(k * 1.3), v = sin(t * 47) * .07 * s;
  p.sube = -.13 + s * .07; p.lumbar = [.3, v, 0]; p.craneo = [-.24 - s * .45, v * 2, v * 3]; p.mandibula = [s * .3 + v, 0, 0];
  garras(p, s, [[-.97, -.11, 1.51], [-.63, .07, 1.01], [.15, -.88, .06]], v);
  return p;
 },
};

/* la bufanda de Lenningo: dos cabos largos de cuatro huesos que cuelgan por la espalda (los hace caer cuelgaCinta, en index.html) y ondean un poco. Cada hueso repite el movimiento del anterior más tarde y con más holgura.
 `atras` los lleva hacia la espalda (al andar, y en las puertas, para que no rocen) y `cae` los descuelga. */
const CABO = ['', 'b', 'c', 'd'];
function bufanda(p, f, { onda = .1, lado = .08, atras = 0, cae = 0 } = {}) {
 for (const i of [0, 1]) CABO.forEach((n, k) => {
  const w = f - k * .95 - i * 1.9, h = .45 + k * .4;
  p['cinta' + i + n] = [sin(w * .7 + i) * .12 * h, (k ? atras * .12 : atras) + (sin(w * .8 + 1) + .3 * sin(1.9 * w)) * lado * h, (k ? 0 : -cae) + (sin(w) + .35 * sin(1.7 * w + i)) * onda * h * (i ? -1 : 1)];
 });
 return p;
}
/* ---- Lenningo: agazapado, con las rodillas abiertas y las garras enmarcando la cara. Mueve la cabeza como un pájaro, a golpes ---- */
const lenn = t => {
 const n = t * .9 | 0, G = [0, .42, -.3, .15, -.45, .25], q = suave((t * .9 % 1) * 6), giro = G[(n + 5) % 6] * (1 - q) + G[n % 6] * q, aire = sin(t * 1.9), v = sin(t * 1.3) * .03;
 return bufanda({
  sube: -.2 + aire * .006, lado: sin(t * .6) * .02, lumbar: [.3 + aire * .02, 0, 0], torax: [.24 - aire * .015, 0, 0], cuello: [.16, 0, 0],
  craneo: [-.6, giro, giro * .4], mandibula: [pulso(t, 5.3, .6) * .4, 0, 0],
  brazoI: [-.42 + v, 0, -.5], antebrazoI: [-1.62 + v, 0, .06], manoI: [-.62 + v * 2, 2.75, 0], dedosI: [.62 + .16 * sin(t * 2.7), 0, 0], // las garras le cuelgan de las muñecas, como a un ave de presa
  brazoD: [-.62 - v, 0, .42], antebrazoD: [-1.42 - v, 0, -.06], manoD: [-.5 - v * 2, -2.75, 0], dedosD: [.62 + .16 * sin(t * 2.2 + 1), 0, 0],
  cola: [-.12 + sin(t * 1.1) * .08, -.62 + sin(t * .8) * .12, 0],
  pies: quieto(.27, .05, -.07, .6, .6),
 }, t * 2.1);
};
POSES.Lenningo = {
 espera: lenn,
 andar(t, v = 1) { // zancadas de ave: agachado, levanta mucho la pata y la cabeza se queda atrás
  const p = lenn(t); p.sube = -.12; p.lumbar[0] = .36; p.craneo[0] = -.68; p.brazoI = [-.5, 0, -.42]; p.antebrazoI = [-1.3, 0, .04]; p.manoI = [-.5, 2.8, 0]; p.brazoD = [-.5, 0, .42]; p.antebrazoD = [-1.3, 0, -.04]; p.manoD = [-.5, -2.8, 0];
  const r = andar(p, t, v, { T: 1.2, alza: .15, planta: .12, brazo: .22, codo: .2, giro: .12, balanceo: .035, abre: .09, afuera: .3 }), deprisa = Math.min(1, v / 2.4);
  for (const l of ['I', 'D']) r.pies[l].abre = .35;
  return bufanda(r, t / 1.2 * Math.sqrt(max(.25, v)) * 2 * Math.PI, { atras: .85 + deprisa * .5, onda: .1 + deprisa * .06, lado: .08 + deprisa * .05 }); // al andar se le van a la espalda
 },
 puerta(t) { // abre los brazos como alas y ladea la cabeza
  const p = lenn(t), a = sin(t * 1.1) * .12;
  p.lumbar = [.34, 0, 0]; p.craneo = [-.66, sin(t * .5) * .2, .4];
  p.brazoI = [-1, 0, -1.2 - a]; p.antebrazoI = [-.6, 0, -.75]; p.manoI = [-.2, 0, -.1]; p.brazoD = [-1, 0, 1.2 + a]; p.antebrazoD = [-.6, 0, .75]; p.manoD = [-.2, 0, .1]; // las garras, hacia ti
  return bufanda(p, t * 2.1);
 },
 acecha(t) { // cuando ha roto la puerta: agazapado y quieto. La cabeza la dirige el juego hacia ti
  const p = lenn(t), aire = sin(t * 1.3); p.lado = 0; p.sube = -.19 + aire * .004; p.craneo = [-.6, 0, 0]; p.mandibula = [0, 0, 0];
  return bufanda(p, t * 1.4, { onda: .07, lado: .05, atras: .5 });
 },
 ataque(t, k = 1) {
  const p = lenn(t), s = suave(k * 1.3), v = sin(t * 43) * .06 * s;
  p.sube = -.2 + s * .05; p.lumbar = [.3, v, 0]; p.torax = [.24 - s * .06, 0, v]; p.craneo = [-.6 - s * .02, v * 3, v * 2]; p.mandibula = [s * .85 + v, 0, 0];
  garras(p, s, [[-.96, -.39, 1.64], [-.51, -1.02, 1.76], [-.8, Math.PI, 0]], v); // la muñeca gira para enseñar las palmas
  return bufanda(p, t * 2.1 + s * 5, { atras: .5 * s, onda: .1 + .08 * s, lado: .08 + .06 * s });
 },
};

/* ---- El guardia: sentado a la mesa, con la linterna en la mano. k = {mira, luz: 'I' | 'D' | null, cam, susto} ---- */
POSES.Guardia = {
 espera(t, k = {}) {
  const s = k.susto || 0, m = k.mira || 0, aire = sin(t * 1.6), v = sin(t * 37) * .05 * s, alza = k.luz ? 1 : .35;
  return {
   sube: -.34, lumbar: [.1 - s * .32 + aire * .012, m * .1, 0], torax: [.08 - s * .1 + aire * .016, m * .22, v], cuello: [.04, m * .25, 0], craneo: [(k.cam ? .2 : -.02) - s * .12, m * .55 + sin(t * .31) * .06, v * 2],
   musloI: [-1.5, 0, -.12], musloD: [-1.5, 0, .12], espinillaI: [1.42, 0, 0], espinillaD: [1.42, 0, 0], pieI: [.08, 0, 0], pieD: [.08, 0, 0],
   brazoI: [-.75 - s * 1.0, 0, -.1 - s * .3], antebrazoI: [-1.0 - s * .7, .35, .25], manoI: [-.2 - s * .6, 0, 0], dedosI: [.35 - s * .5, 0, 0],
   brazoD: [-.55 - alza * .5 - s * .3, m * .5, .1], antebrazoD: [-1.0 + alza * .3 - v, 0, -.12], manoD: [.15, 0, 0], dedosD: [1.35, 0, 0],
  };
 },
};
/* ---- El guardia a pie, para que lo vean los demás en el modo En antena: la linterna siempre en la derecha ---- */
const depie = t => { const aire = sin(t * 1.5), peso = sin(t * .5); return {
 sube: -.012 + aire * .003, lado: peso * .016, lumbar: [.03 + aire * .008, 0, -peso * .025], torax: [.03 + aire * .014, 0, peso * .018], cuello: [.02, 0, 0], craneo: [-.02, sin(t * .37) * .22, 0],
 brazoI: [.02, 0, -.12], antebrazoI: [-.28, 0, .04], manoI: [0, 0, 0], dedosI: [.35, 0, 0], brazoD: [-.42, 0, .12], antebrazoD: [-1.02, 0, -.16], manoD: [.02 + aire * .01, 0, 0], dedosD: [1.35, 0, 0], pies: quieto(.035, .05, -.04, .16) } };
const luzFija = (p, t, x = -.42, y = -1.02) => { p.brazoD = [x + sin(t * 2.2) * .015, 0, .12]; p.antebrazoD = [y, 0, -.16]; p.manoD = [.02, 0, 0]; return p };
const echado = t => ({ sube: 0, lumbar: [-.06, 0, 0], torax: [-.1, 0, 0], cuello: [-.2, 0, 0], craneo: [-.35, sin(t * .8) * .2, 0], pies: null, musloI: [0, 0, -.06], musloD: [0, 0, .06], espinillaI: [.05, 0, 0], espinillaD: [.05, 0, 0], pieI: [.5, 0, 0], pieD: [.5, 0, 0], dedosI: [.3, 0, 0], dedosD: [.5, 0, 0] });
Object.assign(POSES.Guardia, {
 quieto: depie,
 andar(t, v = 1.7) { return luzFija(andar(depie(t), t, v, { T: 1.12, brazo: .45, codo: .3, giro: .08 }), t) },
 correr(t, v = 3.1) { // echado hacia delante, braceando; la linterna sube y baja con él
  const p = depie(t); p.lumbar = [.2, 0, 0]; p.torax = [.1, 0, 0]; p.craneo = [-.2, 0, 0]; p.brazoI = [-.05, 0, -.16]; p.antebrazoI = [-1.35, 0, .14]; p.brazoD = [-.1, 0, .16]; p.antebrazoD = [-1.4, 0, -.14];
  return andar(p, t, v, { T: .98, apoyo: .42, alza: .17, planta: .15, brazo: .8, codo: .25, bote: .034, giro: .15, hunde: .03 }) },
 agachado(t, v = 0) { const p = depie(t); p.sube = -.34; p.lumbar = [.52, 0, 0]; p.torax = [.24, 0, 0]; p.cuello = [-.25, 0, 0]; p.craneo = [-.45, sin(t * .6) * .3, 0]; p.brazoI = [-.5, 0, -.2]; p.antebrazoI = [-.9, 0, .1]; if (v > .1) andar(p, t, v, { T: 1.0, alza: .09, brazo: .2, codo: .1, giro: .05, hunde: 0 }); else p.pies = quieto(.07, .16, -.18, .2, .15); return luzFija(p, t, -.75, -.85) },
 herido(t, v = 0) { // doblado, la mano apretada contra el costado y la pierna que no apoya
  const p = depie(t), j = Math.abs(sin(t * 2.6)); p.sube = -.05; p.lumbar = [.24 + j * .03, 0, -.1]; p.torax = [.16, 0, -.08]; p.craneo = [-.18, sin(t * .7) * .15, .1]; if (v > .1) andar(p, t, v, { T: v > 2.2 ? .95 : 1.05, apoyo: v > 2.2 ? .46 : .6, alza: v > 2.2 ? .13 : .05, brazo: .2, cojea: .36, bote: .02, giro: .12, hunde: .03 });
  p.brazoI = [.02, .55, -.16]; p.antebrazoI = [-1.62, 0, .62]; p.manoI = [-.1, 0, .2]; return luzFija(p, t, -.3, -.95) },
 repara(t) { const p = depie(t), a = sin(t * 5.3), b = sin(t * 3.7 + 1); p.sube = -.06; p.lumbar = [.2, sin(t * .7) * .06, 0]; p.torax = [.12, 0, 0]; p.craneo = [.02, sin(t * .5) * .15, 0]; p.brazoI = [-.95 + a * .05, 0, -.05]; p.antebrazoI = [-.75 - b * .09, 0, .2 + a * .08]; p.manoI = [-.2 + a * .2, 0, 0]; p.dedosI = [.6 + b * .3, 0, 0]; p.brazoD = [-.8 + b * .05, 0, .1]; p.antebrazoD = [-.95 + a * .08, 0, -.2]; p.pies = quieto(.05, .1, -.12, .2); return p },
 socorre(t) { const p = POSES.Guardia.agachado(t), a = sin(t * 4.2); p.sube = -.42; p.craneo = [-.1, 0, 0]; p.brazoI = [-.85 + a * .06, 0, -.05]; p.antebrazoI = [-.55, 0, .15]; p.brazoD = [-.85 - a * .06, 0, .05]; p.antebrazoD = [-.55, 0, -.15]; return p },
 repta(t, v = 0) { const p = echado(t), w = t * 3.1 * (v > .1 ? 1 : 0), a = sin(w), b = -a; p.lumbar = [-.06, 0, a * .1]; p.brazoI = [-2.55 + a * .32, 0, -.25]; p.antebrazoI = [-.5 - max(0, -a) * .8, 0, .2]; p.brazoD = [-2.55 + b * .32, 0, .25]; p.antebrazoD = [-.5 - max(0, -b) * .8, 0, -.2]; p.musloI = [-max(0, a) * .35, 0, -.14 - max(0, a) * .3]; p.espinillaI = [max(0, a) * .7, 0, 0]; p.musloD = [-max(0, b) * .35, 0, .14 + max(0, b) * .3]; p.espinillaD = [max(0, b) * .7, 0, 0]; return p },
 rastras(t) { // boca arriba, tirado de los brazos, pataleando
  const p = echado(t), a = sin(t * 7.3), b = sin(t * 5.9 + 1); p.lumbar = [.08, 0, b * .08]; p.craneo = [.3, a * .25, 0]; p.brazoI = [-2.95, 0, -.12]; p.antebrazoI = [-.12, 0, 0]; p.brazoD = [-2.95, 0, .12]; p.antebrazoD = [-.12, 0, 0]; p.musloI = [-.35 - max(0, a) * .6, 0, -.1]; p.espinillaI = [.4 + max(0, a) * .7, 0, 0]; p.musloD = [-.35 - max(0, b) * .6, 0, .1]; p.espinillaD = [.4 + max(0, b) * .7, 0, 0]; return p },
 enjaulado(t) { // de pie en la jaula, con las muñecas en los grilletes, tirando de las cadenas
  const s = pulso(t, 3.7, .9), v = sin(t * 21) * .035 * s, a = sin(t * 1.1); return { sube: -.02 - s * .03, lado: a * .02, lumbar: [.05 + s * .1, v, a * .03], torax: [.06 + s * .06, v, 0], cuello: [.1, 0, 0], craneo: [.3 - s * .5, sin(t * .7) * .3, a * .08], brazoI: [-2.75 + s * .16, 0, -.42], antebrazoI: [-.5 - s * .2, 0, .5], manoI: [.3, 0, 0], dedosI: [.7, 0, 0], brazoD: [-2.75 + s * .16 + v, 0, .42], antebrazoD: [-.5 - s * .2, 0, -.5], manoD: [.3, 0, 0], dedosD: [.7, 0, 0], pies: quieto(.05, .06 - s * .02, -.08, .2, .12) } },
 echado(t) { const p = echado(t), a = sin(t * 8), b = sin(t * 6.3 + 1); p.craneo = [.12, a * .3, 0]; p.brazoI = [-1.2 + a * .3, 0, -.1]; p.antebrazoI = [-1.1, 0, .2]; p.brazoD = [-1.2 + b * .3, 0, .1]; p.antebrazoD = [-1.1, 0, -.2]; p.espinillaI = [.15 + max(0, a) * .3, 0, 0]; p.espinillaD = [.15 + max(0, b) * .3, 0, 0]; return p }, // tumbado en el ataúd o en el cajón, empujando la tapa
 preso(t) { // en el sillón, con las muñecas atadas, tirando
  const s = pulso(t, 3.3, .7), v = sin(t * 23) * .04 * s; return { sube: -.42, lumbar: [-.1 + s * .16, v, 0], torax: [-.06 + s * .12, v * 2, 0], cuello: [0, 0, 0], craneo: [-.05 - s * .2, sin(t * .9) * .3, v * 2], musloI: [-1.45, 0, -.1], musloD: [-1.45, 0, .1], espinillaI: [1.4, 0, 0], espinillaD: [1.4, 0, 0], pieI: [.05, 0, 0], pieD: [.05, 0, 0], brazoI: [-.3 + s * .05, 0, -.36], antebrazoI: [-1.2, 0, .3], manoI: [0, 0, 0], dedosI: [.2 + s * .8, 0, 0], brazoD: [-.3 + s * .05, 0, .36], antebrazoD: [-1.2, 0, -.3], manoD: [0, 0, 0], dedosD: [.2 + s * .8, 0, 0] } }
});
/* los Panas llevando a alguien a rastras: su propio andar, con un brazo hacia atrás */
for (const n of ['Nikolas', 'Ethan', 'Claudenso', 'Lenningo', 'Nikelu']) POSES[n].arrastrar = (t, v = 1.6) => { const p = POSES[n].andar(t, v); p.lumbar = [(p.lumbar?.[0] || 0) + .16, -.16, 0]; p.torax = [(p.torax?.[0] || 0) + .1, .34, 0]; p.craneo = [(p.craneo?.[0] || 0) - .1, -.3, 0]; p.brazoD = [.82, 0, .16]; p.antebrazoD = [-.12, 0, 0]; p.manoD = [.1, 0, 0]; p.dedosD = [.9, 0, 0]; if (p.oculta) p.oculta = ['manoI']; return p };
/* agarrar a quien ha caído: k de 0 a 1. Se agacha con los dos brazos por delante, cierra las manos, y se levanta tirando mientras se da la vuelta */
const mezPose = (a, b, s) => { if (s <= 0) return a; if (s >= 1) return b; const r = {}, m = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * s; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[n], q = b[n]; if (n === 'oculta') r[n] = s < .5 ? p : q; else if (n === 'pies') { if (p && q) { r.pies = {}; for (const l of ['I', 'D']) { r.pies[l] = {}; for (const c of new Set([...Object.keys(p[l]), ...Object.keys(q[l])])) r.pies[l][c] = m(p[l][c], q[l][c]) } } else r.pies = s < .5 ? p : q } else if (Array.isArray(p) || Array.isArray(q)) r[n] = [0, 1, 2].map(i => m(p?.[i], q?.[i])); else r[n] = m(p, q) } return r };
for (const n of ['Nikolas', 'Ethan', 'Claudenso', 'Lenningo', 'Nikelu']) {
 const abajo = (t, garra) => { const p = POSES[n].espera(t), v = sin(t * 31) * .03 * garra; return { ...p, oculta: null, sube: -.4, lado: 0, lumbar: [.86, v, 0], torax: [.42, 0, v], cuello: [-.3, 0, 0], craneo: [-.62, sin(t * 2.1) * .1, .16 + v * 2], mandibula: [.42 + v * 2, 0, 0], brazoI: [-1.02, 0, .06], antebrazoI: [-.34, 0, .16], manoI: [-.1, 0, 0], dedosI: [.15 + garra * 1.0, 0, 0], brazoD: [-1.02, 0, -.06], antebrazoD: [-.34, 0, -.16], manoD: [-.1, 0, 0], dedosD: [.15 + garra * 1.0, 0, 0], pies: quieto(.11, .3, -.26, .25, .3) } };
 POSES[n].agarrar = (t, k = 0) => { const g = suave((k - .3) / .1), p = mezPose(POSES[n].espera(t), abajo(t, g), suave(k / .3)); return mezPose(p, POSES[n].arrastrar(t, .3), suave((k - .52) / .4)) };
 POSES[n].agarrarYo = (t, k) => { const p = POSES[n].agarrar(t, k), w = suave(k / .3) * (1 - suave((k - .52) / .4)); for (const [l, s] of [['I', -1], ['D', 1]]) { p['brazo' + l] = [0, 1, 2].map(i => (p['brazo' + l]?.[i] || 0) * (1 - w) + [-2.5, 0, -.1 * s][i] * w); p['antebrazo' + l] = [0, 1, 2].map(i => (p['antebrazo' + l]?.[i] || 0) * (1 - w) + [-.25, 0, -.08 * s][i] * w) } return { ...p, oculta: ['craneo', 'cuello', 'cola', 'cinta0', 'cinta1'] } }; // con los brazos por delante de los ojos: // visto por él mismo: sin la cabeza delante de los ojos
}
/* y el guardia en ese momento: levanta los brazos para apartarlo, se los cogen, y acaba boca arriba y a rastras */
POSES.Guardia.agarrado = (t, k = 0) => { const p = echado(t), a = sin(t * 17) * (1 - k); p.craneo = [-.7, a * .2, 0]; p.torax = [-.32, a * .06, 0]; p.lumbar = [-.2, 0, a * .08]; p.brazoI = [-2.3 + a * .2, 0, -.3]; p.antebrazoI = [-.5, 0, .1]; p.brazoD = [-2.3 - a * .2, 0, .3]; p.antebrazoD = [-.5, 0, -.1]; p.dedosI = [0, 0, 0]; p.dedosD = [.2, 0, 0]; p.espinillaI = [.3 + a * .3, 0, 0]; p.espinillaD = [.3 - a * .3, 0, 0]; return mezPose(p, POSES.Guardia.rastras(t), suave((k - .4) / .3)) };
/* ===== GOLPES, PATADAS Y CAÍDAS =====
 k va de 0 a 1. Cada movimiento se carga, sale de golpe y se recoge: nada empieza ni acaba en seco. */
const PAR = { I: 'D', D: 'I' }, espejo = p => { // la misma postura con el otro lado
 const r = {}; for (const n in p) { const f = n.at(-1), m = PAR[f] && /^(brazo|antebrazo|mano|dedos|muslo|espinilla|pie)[ID]$/.test(n) ? n.slice(0, -1) + PAR[f] : n, v = p[n]; r[m] = n === 'pies' && v ? { I: { ...v.D, x: -(v.D.x || 0), yaw: -(v.D.yaw || 0) }, D: { ...v.I, x: -(v.I.x || 0), yaw: -(v.I.yaw || 0) } } : n === 'lado' ? -v : n === 'oculta' && v ? v.map(q => /[ID]$/.test(q) ? q.slice(0, -1) + PAR[q.at(-1)] : q) : Array.isArray(v) && n !== 'oculta' ? [v[0], -v[1], -v[2]] : v } return r };
const tramo = (k, a, b) => suave((k - a) / (b - a)), pisa = (iz, dz, iy = 0, dy = 0, cab = 0) => { const q = quieto(.09, iz, dz, .25, .2); q.I.y = (q.I.y || 0) + iy; q.D.y = (q.D.y || 0) + dy; if (cab) q.D.cabeceo = cab; return q };
/* cómo pega cada uno. hunde: lo que se agacha; giro: lo que gira el cuerpo. Del brazo que pega, tres momentos: atras (lo carga, con el codo atrás o abierto a un lado), da (llega, a la altura del pecho)
 y pasa (sigue por su inercia). Cada uno es [brazo, antebrazo, mano]: x sube el brazo hacia delante, y lo abre (+) o lo cruza (-), z del antebrazo dobla el codo hacia dentro. ojo, para verlo en primera persona: cuánto sube el cuerpo, cuánto más levanta el brazo y cuánto lo abre al pasar. En la mano, y gira la muñeca: 0 es la palma al techo, -1.6 hacia dentro y -2.8 al suelo */
const GENIO = {
 Nikolas: { hunde: -.08, giro: .6, muerde: .5, cara: -.12, dedos: .15, ojo: [0, 0, .5], // zarpazo de lado a lado, con todo el brazo
  atras: [[-1.05, 1.25, 0], [-.35, 0, -.55], [.1, -1.7, 0]], da: [[-1.35, .1, 0], [-.12, 0, -.2], [.15, -1.8, 0]], pasa: [[-.95, -.85, 0], [-.2, 0, -.6], [.3, -2.1, 0]] },
 Lenningo: { hunde: -.19, giro: .42, muerde: .85, cara: -.42, dedos: .6, palma: -2.8, ojo: [.13, -.12, .45], // garra que sale de abajo y desgarra hacia dentro
  atras: [[.35, .5, .25], [-1.5, 0, -.1], [-.2, -2.8, 0]], da: [[-1.2, .15, 0], [-.3, 0, -.15], [-.3, -2.8, 0]], pasa: [[-.75, -.6, 0], [-.45, 0, -.6], [-.45, -2.8, 0]] },
 Claudenso: { hunde: -.17, giro: .75, muerde: .35, cara: -.3, dedos: .8, ojo: [.03, -.04, .45], // gancho de oso, corto y con el cuerpo entero
  atras: [[-.55, 1.2, 0], [-.6, 0, -.75], [.05, -1.7, 0]], da: [[-1.2, .3, 0], [-.2, 0, -.95], [.1, -1.8, 0]], pasa: [[-.78, -.55, 0], [-.1, 0, -1.0], [.2, -2.1, 0]] },
 Ethan: { hunde: -.04, giro: .5, muerde: 0, cara: -.05, dedos: .35, ojo: [0, -.05, -.3], // estocada con los dedos por delante y la palma hacia abajo
  atras: [[.55, .2, .12], [-1.7, 0, -.1], [.1, -1.9, 0]], da: [[-1.36, -.12, 0], [-.06, 0, -.05], [.12, -2.6, 0]], pasa: [[-1.2, .1, 0], [-.15, 0, -.1], [.3, -2.6, 0]] },
 Nikelu: { hunde: -.07, giro: .7, muerde: .4, cara: -.05, dedos: 1.25, ojo: [.05, -.1, -.3], // puñetazo recto, desde la cadera
  atras: [[.75, .15, .15], [-1.95, 0, -.1], [.05, -1.5, 0]], da: [[-1.38, -.12, 0], [-.04, 0, -.05], [.08, -2.3, 0]], pasa: [[-1.22, .05, 0], [-.12, 0, -.1], [.12, -2.3, 0]] } };
for (const n in GENIO) { const G = GENIO[n], P = POSES[n];
 const brazo = (q, n, y = 0, x = 0) => ({ brazoD: [q[0][0] + x, q[0][1] + y, q[0][2]], /* y, x: lo que hay que corregir para que la mano vaya a la víctima aunque el cuerpo gire y se incline */ antebrazoD: q[1], manoD: q[2], dedosD: [n ? G.dedos : G.dedos * .6, 0, 0] });
 const carga = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .04, lado: .04, lumbar: [.05, G.giro * .5, .05], torax: [.02, G.giro * .55, .05], cuello: [.05, -G.giro * .4, 0], craneo: [G.cara, -G.giro * .6, -.06], mandibula: [G.muerde * .4, 0, 0], ...brazo(G.atras, 0), brazoI: [-.3, 0, -.3], antebrazoI: [-.95, 0, .15], manoI: [G.palma ? -.1 : .1, -(G.palma || -1.7), 0], dedosI: [.3, 0, 0], pies: pisa(.08, -.26) });
 const da = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .08, lado: -.03, lumbar: [.2, -G.giro * .45, -.04], torax: [.1, -G.giro * .5, -.05], cuello: [-.1, G.giro * .4, 0], craneo: [G.cara - .16, G.giro * .5, .05], mandibula: [G.muerde, 0, 0], ...brazo(G.da, 1, G.giro * .95, -.34), brazoI: [.4, 0, -.35], antebrazoI: [-1.35, 0, .1], manoI: [G.palma ? -.1 : .1, -(G.palma || -1.7), 0], dedosI: [.4, 0, 0], pies: pisa(.38, -.3) });
 const pasa = t => ({ ...da(t), sube: G.hunde - .1, lado: -.05, lumbar: [.27, -G.giro * .7, -.07], torax: [.15, -G.giro * .75, -.09], craneo: [G.cara - .22, G.giro * .75, .09], ...brazo(G.pasa, 1, G.giro * .7, -.38) });
 /* carga hasta .15, llega en .25 (cuando el juego hace el daño), se pasa de largo y vuelve */
 P.golpe = (t, k = 0) => { const v = sin(t * 61) * .03 * pulsoDe(k, .27, .1), p = mezPose(mezPose(mezPose(mezPose(P.espera(t), carga(t), tramo(k, 0, .15)), da(t), tramo(k, .14, .25)), pasa(t), tramo(k, .25, .42)), P.espera(t), tramo(k, .5, 1)); p.torax = [p.torax[0], p.torax[1], p.torax[2] + v]; return p };
 P.golpeIz = (t, k) => { const p = espejo(P.golpe(t, k)), e = P.espera(t); for (const c in e) if (/^(cola|cinta|humo|tela)/.test(c)) p[c] = e[c]; return p };
 /* patada a la puerta: recoge la rodilla, la suelta con todo el cuerpo detrás (llega en k = .55) y planta el pie dentro */
 const rodilla = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .02, lado: -.05, lumbar: [-.1, .12, -.05], torax: [.12, .18, 0], craneo: [G.cara, -.2, 0], mandibula: [G.muerde * .3, 0, 0], brazoI: [-.55, 0, -.6], antebrazoI: [-1.3, 0, .1], brazoD: [.2, 0, .7], antebrazoD: [-1.2, 0, 0], pies: pisa(-.05, .2, 0, .58, -.35) });
 const suelta_ = t => ({ ...P.espera(t), oculta: null, sube: G.hunde, lado: -.04, lumbar: [-.42, -.16, -.05], torax: [-.12, -.22, 0], craneo: [G.cara + .35, .25, 0], mandibula: [G.muerde * .8, 0, 0], brazoI: [.25, 0, -.95], antebrazoI: [-.6, 0, 0], brazoD: [-.75, 0, .9], antebrazoD: [-.5, 0, 0], pies: pisa(-.1, .82, 0, .7, -.75) });
 const planta = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .1, lumbar: [.34, 0, 0], torax: [.16, 0, 0], pies: pisa(-.16, .34) });
 P.patada = (t, k = 0) => mezPose(mezPose(mezPose(mezPose(P.espera(t), rodilla(t), tramo(k, 0, .38)), suelta_(t), tramo(k, .4, .55)), planta(t), tramo(k, .64, .84)), P.espera(t), tramo(k, .86, 1));
 /* aturdido: las manos a la cabeza, dando tumbos */
 P.aturdido = t => { const a = sin(t * 3.1), b = sin(t * 2.3 + 1); return { ...P.espera(t), oculta: null, sube: G.hunde - .05 + sin(t * 6.2) * .012, lado: a * .07, lumbar: [.26 + b * .08, a * .12, -a * .12], torax: [.2, 0, -a * .1], cuello: [.12, 0, 0], craneo: [.18 + b * .12, a * .3, a * .3], mandibula: [.25, 0, 0], brazoI: [-1.95 + b * .06, .35, -.65], antebrazoI: [-2.5, 0, .15], manoI: [.1, 2.2, 0], dedosI: [.3, 0, 0], brazoD: [-1.95 - b * .06, -.35, .65], antebrazoD: [-2.5, 0, -.15], manoD: [.1, -2.2, 0], dedosD: [.3, 0, 0], /* las palmas, contra las sienes */ pies: pisa(.12 + a * .04, -.12) } };
 /* el cepo: el tirón, cae de rodilla con las manos en los hierros, ruge echando la cabeza atrás, los abre a la fuerza y se levanta. k de 0 a 1 */
 { const abajo = (t, f) => { const v = sin(t * 47) * .03 * f; return { ...P.espera(t), oculta: null, sube: G.hunde - .44, lado: .05, lumbar: [.74, v, .06], torax: [.34, v, 0], cuello: [.1, 0, 0], craneo: [.2, .12, v * 3], mandibula: [.2, 0, 0], brazoI: [-1.2 + v, 0, .05], antebrazoI: [-.3, 0, .1], dedosI: [.9, 0, 0], brazoD: [-1.2 - v, 0, -.05], antebrazoD: [-.3, 0, -.1], dedosD: [.9, 0, 0], pies: pisa(-.28, .3) } };
  P.cepo = (t, k = 0) => { const tiron = { ...P.espera(t), oculta: null, sube: G.hunde - .08, lado: -.06, lumbar: [-.2, .2, .1], torax: [-.22, .15, .1], craneo: [-.35, .2, 0], mandibula: [.7, 0, 0], brazoI: [-.5, 0, -1.1], antebrazoI: [-.8, 0, 0], brazoD: [-.3, 0, 1.0], antebrazoD: [-.9, 0, 0], pies: pisa(-.2, .3, 0, .06) }, ruge = { ...abajo(t, 1), torax: [.02, 0, 0], cuello: [-.25, 0, 0], craneo: [-.75, sin(t * 31) * .06, 0], mandibula: [max(.75, G.muerde), 0, 0] }, abre = { ...abajo(t, 1), brazoI: [-1.0, 0, -.5], antebrazoI: [-.7, 0, -.2], brazoD: [-1.0, 0, .5], antebrazoD: [-.7, 0, .2], torax: [.12, 0, 0], mandibula: [.5, 0, 0] };
   return mezPose(mezPose(mezPose(mezPose(mezPose(P.espera(t), tiron, tramo(k, 0, .1)), abajo(t, 1), tramo(k, .12, .3)), ruge, tramo(k, .34, .46)), abre, tramo(k, .6, .74)), P.espera(t), tramo(k, .82, 1)) } }
 /* destrozar algo que está en la pared: k son los pasos de AVERIAS. Las manos las lleva el juego a su sitio; aquí va el cuerpo, que tira con todo */
 P.destroza = (t, k = 0) => { const q = AVERIAS.tiron(k), n = Math.floor(k), g = n === 5 ? -1 : n === 6 ? 1 : 0, f = k % 1, w = g * (tramo(f, 0, .3) * -.35 + tramo(f, .34, .6) * .85) * (1 - tramo(f, .7, 1)), v = sin(t * 47) * .012 * (k % 1 > .02 ? 1 : .3); return { ...P.espera(t), oculta: null, sube: G.hunde - .05 - q * .03, lado: w * .05, lumbar: [.26 - q * .34, w * .5 + v, 0], torax: [.16 - q * .16, w * .5, v], cuello: [.05, -w * .3, 0], craneo: [G.cara - .02 + q * .1, -w * .4 + v * 4, sin(t * 5.1) * .08], mandibula: [.12 + max(0, q) * G.muerde, 0, 0], brazoI: [-1.05, 0, -.3], antebrazoI: [-.7, 0, .1], brazoD: [-1.05, 0, .3], antebrazoD: [-.7, 0, -.1], pies: pisa(.2, -.26) } };
 P.destrozaYo = (t, k) => ({ ...P.destroza(t, k), oculta: ['craneo', 'cuello', 'cola', 'cinta0', 'cinta1', 'humo0', 'humo1', 'humo2'] });
 const sinCara = ['craneo', 'cuello', 'cola', 'cinta0', 'cinta1', 'humo0', 'humo1', 'humo2'];
 /* lo mismo visto por él: en el golpe solo se ve el brazo que pega, y en la patada solo la pierna */
 P.golpeYo = (t, k) => { const a = tramo(k, 0, .15), b = tramo(k, .14, .25), d = tramo(k, .25, .42), c = tramo(k, .5, 1), baja = [[.1, 0, .1], [-.5, 0, 0], [0, G.palma || -1.7, 0]], m = i => [0, 1, 2].map(j => { let v = baja[i][j]; v += (G.atras[i][j] - v) * a; v += (G.da[i][j] + (!i ? j === 1 ? .08 + G.giro * .35 : j === 0 ? G.ojo[1] : 0 : 0) - v) * b; v += (G.pasa[i][j] + (!i ? j === 1 ? G.ojo[2] : j === 0 ? G.ojo[1] - .15 : 0 : 0) - v) * d; return v + (baja[i][j] - v) * c }), w = (b * 1.4 - a * .7 - d * .2) * (1 - c);
  return { ...P.golpe(t, k), sube: G.ojo[0], lado: 0, lumbar: [0, -w * .12, 0], torax: [0, -w * G.giro * .5, 0], brazoD: m(0), antebrazoD: m(1), manoD: m(2), dedosD: [G.dedos * (.6 + .4 * b), 0, 0], oculta: [...sinCara, 'brazoI'] } };
 P.golpeIzYo = (t, k) => { const p = espejo(P.golpeYo(t, k)); for (const c of sinCara) delete p[c]; return p };
 P.patadaYo = (t, k) => ({ ...P.patada(t, k), oculta: ['lumbar', 'musloI', 'cola'] });
}
function pulsoDe(k, c, w) { const q = Math.abs(k - c) / w; return q > 1 ? 0 : 1 - q * q }
const GU = POSES.Guardia;
window.POSTURAS_ = { mezPose, pisa, espejo, echado, tramo, GENIO }; // para modelos/poses_agarre.js
/* el golpe lo tuerce y lo echa hacia atrás; se lleva la mano a donde le ha dado */
GU.recibe = (t, k = 0) => { const b = GU.herido(t, 0), g = { ...GU.quieto(t), sube: -.1, lado: .06, lumbar: [-.3, .35, .12], torax: [-.28, .5, .12], cuello: [-.1, .2, 0], craneo: [-.3, .55, .28], brazoI: [-1.5, 0, -.85], antebrazoI: [-1.1, 0, .2], dedosI: [-.1, 0, 0], brazoD: [-.2, 0, 1.0], antebrazoD: [-.9, 0, 0], pies: pisa(.2, -.34) }; return mezPose(mezPose(GU.quieto(t), g, tramo(k, 0, .2)), b, tramo(k, .32, 1)) };
/* caer: las rodillas ceden, y el cuerpo va detrás con las manos por delante. La inclinación la pone quien lo dibuja (tumba) */
GU.cae = (t, k = 0) => { const r = { ...GU.herido(t, 0), sube: -.4, pies: null, lumbar: [.3, 0, -.1], torax: [.2, 0, 0], craneo: [.25, 0, .15], brazoI: [-.5, 0, -.3], antebrazoI: [-.7, 0, .1], brazoD: [-.6, 0, .3], antebrazoD: [-.7, 0, -.1], musloI: [-.55, 0, -.08], espinillaI: [1.75, 0, 0], musloD: [-.4, 0, .1], espinillaD: [1.6, 0, 0], pieI: [.5, 0, 0], pieD: [.5, 0, 0] }; return mezPose(mezPose(GU.herido(t, 0), r, tramo(k, 0, .45)), GU.repta(t, 0), tramo(k, .45, 1)) };
GU.reparaYo = t => ({ ...GU.repara(t), oculta: ['craneo', 'cuello'] }); // sus propias manos
/* quien ya tiene manos de verdad las lleva como las lleva la gente: la palma hacia el muslo, y la linterna cruzada en el puño con el pulgar arriba */
const suelto = p => ({ ...p, manoI: [p.manoI?.[0] || 0, (p.manoI?.[1] || 0) + 1.25, p.manoI?.[2] || 0] }), conLuz = (p, y = -1.3) => ({ ...p, manoD: [(p.manoD?.[0] || 0) - .12, y, p.manoD?.[2] || 0] });
const NATURAL = { ...POSES.Guardia };
for (const n of ['quieto', 'andar', 'correr', 'agachado', 'herido', 'recibe']) NATURAL[n] = (t, k) => { const p = conLuz(suelto(GU[n](t, k))); if (n !== 'correr' && n !== 'recibe') { p.brazoD = [p.brazoD[0] + .2, p.brazoD[1], p.brazoD[2]]; p.antebrazoD = [p.antebrazoD[0] + .36, 0, -.2] } if (n === 'correr') p.antebrazoD = [p.antebrazoD[0] + .92, 0, -.2]; if (n === 'herido') { p.manoI = [-.25, 2.5, 0]; p.dedosI = [.25, 0, 0] } return p };
NATURAL.espera = (t, k) => conLuz(GU.espera(t, k));
for (const n of ['quieto', 'andar']) NATURAL[n + 'Yo'] = (t, k) => ({ ...NATURAL[n](t, k), lumbar: [0, 0, 0], torax: [-.02, 0, 0], lado: 0, oculta: ['craneo', 'cuello'] }); // visto por él mismo: las manos las lleva el juego a su sitio
for (const n of ['', 2, 3, 4]) POSES['Guardia' + n] = NATURAL; // los cuatro se mueven igual
/* ===== LO QUE LOS DEMÁS VEN HACER A UN GUARDIA =====
 k = { ut: segundos desde que empezó, v: a cuánto anda }. Las piernas siguen a lo suyo; lo de arriba cuenta lo que hace */
const piernas_ = (t, v) => v > .3 ? NATURAL.andar(t, v) : NATURAL.quieto(t);
NATURAL.bebe = (t, { ut = 0, v = 0 } = {}) => { const p = piernas_(t, v), s = suave(ut / .4) * (1 - suave((ut - 1.55) / .35)), g = suave((ut - .35) / .4) * s, tr = sin(t * 11) * .03 * g; return { ...p, craneo: [(p.craneo?.[0] || 0) - .42 * g, 0, 0], torax: [(p.torax?.[0] || 0) - .1 * g, 0, 0], brazoI: [-.1 - 1.0 * s, .35 * s, -.1 - .12 * s], antebrazoI: [-.35 - 1.75 * s + tr, 0, .1 + .28 * s], manoI: [-.25 * s - .5 * g, 1.1, .2 * s], dedosI: [.75, 0, 0] } };
NATURAL.cura = (t, { ut = 0, v = 0 } = {}) => { const p = piernas_(t, v), s = suave(ut / .3) * (1 - suave((ut - 1.9) / .3)), a = sin(t * 7.5), b = Math.cos(t * 7.5); return { ...p, lumbar: [.16 * s, 0, 0], craneo: [.42 * s, .12 * s, 0], brazoI: [-.75 * s + a * .12 * s, .5 * s, -.05], antebrazoI: [-.3 - 1.25 * s + b * .14 * s, 0, .55 * s], manoI: [.1, 1.2, 0], dedosI: [.6, 0, 0], brazoD: [-.42 - .2 * s, -.3 * s, .1], antebrazoD: [-1.0 - .35 * s, 0, -.45 * s], manoD: [0, -1.3, 0] } }; // la venda, dando vueltas al brazo
NATURAL.pilas = (t, { ut = 0, v = 0 } = {}) => { const p = piernas_(t, v), s = suave(ut / .25) * (1 - suave((ut - 1.3) / .3)), a = sin(t * 9) * .06; return { ...p, craneo: [.45 * s, 0, 0], brazoD: [-.5 * s - .2, -.25 * s, .1], antebrazoD: [-1.45 * s - .3, 0, -.42 * s], manoD: [.1 + a, -1.1, 0], brazoI: [-.55 * s, .3 * s, -.08], antebrazoI: [-.3 - 1.25 * s, 0, .5 * s + a], manoI: [0, 1.2 + a * 3, 0], dedosI: [.8, 0, 0] } };
NATURAL.tira = (t, { ut = 0, v = 0 } = {}) => { const p = piernas_(t, v), k = ut / .55, c = suave(k / .34) * (1 - suave((k - .34) / .18)), d = suave((k - .34) / .18) * (1 - suave((k - .6) / .4)); return { ...p, torax: [-.18 * c + .3 * d, -.55 * c + .5 * d, 0], lumbar: [-.06 * c + .16 * d, -.2 * c + .2 * d, 0], craneo: [0, .5 * c - .4 * d, 0], brazoI: [-.1 - 2.2 * c - 1.35 * d, 0, -.3 * c - .1], antebrazoI: [-.35 - 1.3 * c - .1 * d, 0, 0], manoI: [-.4 * c + .4 * d, 1, 0], dedosI: [.8 * (1 - d), 0, 0], pies: quieto(.06, .22 * d - .06, -.2 * (c + d), .2, .1) } };
NATURAL.rastrasYo = t => ({ ...GU.rastras(t), oculta: ['craneo', 'cuello', 'musloI', 'musloD'], tapa: ['torax', 'lumbar', 'pelvis'] }); // solo los brazos: el cuerpo le tapaba la vista
/* derribado: se arrastra con los codos. f: la fase del tirón (una vuelta, los dos brazos) · m: cuánto se mueve (0 a 1). Las manos las clava en el suelo el juego; una pierna empuja y la otra va muerta */
NATURAL.tirado = (t, { f = 0, m = 0 } = {}) => { const p = GU.repta(t, 0), a = sin(f * 6.2832), e = max(0, sin(f * 6.2832 + .9)) * m, r = sin(t * 2.3) * (1 - m), v = sin(t * 19) * .012;
 return { ...p, lumbar: [-.1 - .03 * r, a * .1 * m, a * .13 * m], torax: [-.2 - .05 * r + .05 * m, a * .2 * m + v, a * .1 * m], cuello: [-.16 + .14 * (1 - m), -a * .1 * m, 0], craneo: [-.36 + .34 * (1 - m) + .06 * r, -a * .16 * m + sin(t * .7) * .12 * (1 - m), a * .1 * m + v], brazoI: [-2.1, 0, -.35], antebrazoI: [-1.1, 0, .2], brazoD: [-2.1, 0, .35], antebrazoD: [-1.1, 0, -.2], dedosI: [.35, 0, 0], dedosD: [.35, 0, 0],
  musloD: [-.04 - e * .12, e * .75, .15 + e * .62], espinillaD: [.08 + e * .8, 0, -e * .25], pieD: [.6 - e * .3, 0, 0], musloI: [.03, 0, -.13 - a * .05 * m], espinillaI: [.05 + .04 * r, 0, 0], pieI: [.75, .3, 0] } };
/* tose: se dobla, el puño a la boca y tres sacudidas. k de 0 a 1; las piernas siguen a lo suyo */
NATURAL.tose = (t, { k = 0, v = 0, bajo = 0 } = {}) => { const p = bajo ? NATURAL.agachado(t, v) : piernas_(t, v), s = suave(k / .12) * (1 - suave((k - .8) / .2)), g = max(0, sin(k * 6.2832 * 3.2)) ** 1.5 * s, q = (a, b) => [0, 1, 2].map(i => (a?.[i] || 0) + b[i]); return { ...p, sube: (p.sube || 0) - .03 * s - .02 * g, lumbar: q(p.lumbar, [.16 * s + .1 * g, 0, 0]), torax: q(p.torax, [.2 * s + .16 * g, .1 * s, 0]), cuello: q(p.cuello, [.08 * s + .08 * g, 0, 0]), craneo: q(p.craneo, [.14 * s + .2 * g, -.1 * s, 0]), brazoI: q([(p.brazoI?.[0] || 0) * (1 - s), 0, (p.brazoI?.[2] || 0) * (1 - s)], [-1.0 * s, .5 * s, -.05 * s]), antebrazoI: [(p.antebrazoI?.[0] || 0) * (1 - s) - 2.15 * s, 0, .62 * s], manoI: [-.1 * s, 1.1, 0], dedosI: [1.1 * s, 0, 0] } };
/* deja algo en el suelo: rodilla a tierra, lo posa y lo arma con las dos manos */
NATURAL.planta = (t, { ut = 0 } = {}) => { const s = suave(ut / .3) * (1 - suave((ut - .85) / .35)), a = sin(t * 9) * .06 * s, p = NATURAL.quieto(t), b = { ...NATURAL.agachado(t, 0), sube: -.46, lumbar: [.62, 0, 0], torax: [.3, 0, 0], craneo: [-.05, 0, 0], brazoI: [-1.05 + a, 0, -.02], antebrazoI: [-.35, 0, .12], manoI: [-.3, 1.2, 0], dedosI: [.5 + a * 3, 0, 0], brazoD: [-1.05 - a, 0, .02], antebrazoD: [-.35, 0, -.12], manoD: [-.3, -1.2, 0] }; return mezPose(p, b, s) };
/* ante la caldera: el brazo de la cinta estirado hacia el fuego y el otro tapándose la cara */
NATURAL.quema = t => { const a = sin(t * 5.3) * .04, c = sin(t * 1.7) * .05; return { ...NATURAL.quieto(t), sube: -.05, lumbar: [.1, -.2, .04], torax: [.02, -.3 + c, .05], cuello: [0, .2, 0], craneo: [.1, .45, .12], brazoI: [-1.35 + a, .1, -.1], antebrazoI: [-.25 - a, 0, .05], manoI: [-.1, 1.2, 0], dedosI: [.8, 0, 0], brazoD: [-1.55, -.35, .1], antebrazoD: [-1.75, 0, -.55], manoD: [-.2, -.4, 0], dedosD: [.15, 0, 0], pies: quieto(.08, .2, -.18, .2, .3) } };
/* sentado delante de los monitores de la oficina: la espalda encorvada, una mano en el mando y la cabeza que salta de pantalla en pantalla */
NATURAL.camaras = t => { const q = t * .45 | 0, s = suave((t * .45 % 1) * 7), L_ = [.22, -.3, .05, -.16, .34], g = L_[(q + 4) % 5] * (1 - s) + L_[q % 5] * s, k = max(0, sin(t * 2.1)) ** 9; return { sube: -.42, lumbar: [.2 + sin(t * 1.2) * .015, 0, 0], torax: [.16, g * .2, 0], cuello: [.02, 0, 0], craneo: [-.12, g, g * .15], musloI: [-1.45, 0, -.12], musloD: [-1.45, 0, .12], espinillaI: [1.4, 0, 0], espinillaD: [1.35, 0, 0], pieI: [.05, 0, 0], pieD: [.05, 0, 0], brazoI: [-.72, .1, -.12], antebrazoI: [-.98 + k * .08, 0, .25], manoI: [-.1 + k * .2, 1.3, 0], dedosI: [.45 + k * .3, 0, 0], brazoD: [-.5, 0, .1], antebrazoD: [-1.15, 0, -.35], manoD: [0, -1.3, 0], dedosD: [.4, 0, 0] } };
/* ===== EL GESTO DE CADA PODER =====
 k de 0 a 1. Cada uno, el suyo: se ve venir, se hace y se recoge */
const gesto_ = (n, pasos) => { POSES[n].poder = (t, k = 0) => { const b = POSES[n].espera(t); let p = b; for (const [a, z, f] of pasos) p = mezPose(p, f ? { ...b, oculta: null, ...f(t, k) } : b, tramo(k, a, z)); return p } };
gesto_('Ethan', [ // traga aire echándose atrás, con los brazos abiertos, y lo suelta todo doblado hacia delante, girando la cabeza por la sala
 [0, .3, t => ({ sube: .01, lumbar: [-.3, 0, 0], torax: [-.42, 0, 0], cuello: [-.2, 0, 0], craneo: [-.55, 0, 0], mandibula: [.2, 0, 0], brazoI: [.35, 0, -1.15], antebrazoI: [-.5, 0, -.2], dedosI: [-.2, 0, 0], brazoD: [.35, 0, 1.15], antebrazoD: [-.5, 0, .2], dedosD: [-.2, 0, 0], pies: quieto(.12, .06, -.1, .3, .2) })],
 [.34, .52, (t, k) => ({ sube: -.1, lumbar: [.42, sin(k * 9) * .22, 0], torax: [.34, sin(k * 9) * .2, 0], cuello: [.1, 0, 0], craneo: [-.3, sin(k * 9) * .35, 0], mandibula: [.8, 0, 0], brazoI: [.5, 0, -.7], antebrazoI: [-.3, 0, 0], dedosI: [.6, 0, 0], brazoD: [.5, 0, .7], antebrazoD: [-.3, 0, 0], dedosD: [.6, 0, 0], pies: quieto(.12, .22, -.2, .3, .2) })], [.82, 1]]);
gesto_('Claudenso', [ // se da cuerda: agarra la manivela del pecho, le da vueltas a tirones y sale disparado
 [0, .16, t => ({ sube: -.16, lumbar: [.3, .1, 0], torax: [.16, .2, 0], craneo: [.25, .1, .1], brazoD: [-.7, -.5, .1], antebrazoD: [-1.9, 0, -.5], dedosD: [1, 0, 0], brazoI: [-.3, 0, -.6], antebrazoI: [-.9, 0, 0] })],
 [.16, .2, (t, k) => { const g = k * 34; return { sube: -.16 + sin(g) * .02, lumbar: [.3 + sin(g) * .05, .1, 0], torax: [.16, .2 + sin(g) * .1, sin(g) * .06], craneo: [.2, .1, sin(g) * .2], mandibula: [max(0, sin(g * .5)) * .3, 0, 0], brazoD: [-.72 + sin(g) * .22, -.5, .1 + Math.cos(g) * .2], antebrazoD: [-1.8 + Math.cos(g) * .3, 0, -.5 + sin(g) * .25], dedosD: [1, 0, 0], brazoI: [-.3, 0, -.6], antebrazoI: [-.9, 0, 0] } }],
 [.68, .82, () => ({ sube: -.26, lumbar: [.72, 0, 0], torax: [.3, 0, 0], craneo: [-.75, 0, 0], mandibula: [.4, 0, 0], brazoI: [.9, 0, -.3], antebrazoI: [-1.2, 0, 0], brazoD: [-1.1, 0, .3], antebrazoD: [-1.3, 0, 0], pies: quieto(.12, .34, -.4, .25, .3) })], [.9, 1]]);
gesto_('Nikelu', [ // cruza los brazos, revienta hacia fuera con el pecho, y baja la cabeza como un toro escarbando con el pie
 [0, .22, () => ({ sube: -.08, lumbar: [.2, 0, 0], torax: [.2, 0, 0], craneo: [.3, 0, 0], brazoI: [-.9, .4, .25], antebrazoI: [-1.7, 0, .7], dedosI: [1, 0, 0], brazoD: [-.9, -.4, -.25], antebrazoD: [-1.7, 0, -.7], dedosD: [1, 0, 0], pies: quieto(.2, 0, 0, .35, .4) })],
 [.26, .38, t => ({ sube: .02, lumbar: [-.2, 0, 0], torax: [-.36, 0, sin(t * 60) * .02], craneo: [-.5, 0, 0], mandibula: [.6, 0, 0], brazoI: [.3, 0, -.85], antebrazoI: [-1.1, 0, -.3], dedosI: [1, 0, 0], brazoD: [.3, 0, .85], antebrazoD: [-1.1, 0, .3], dedosD: [1, 0, 0], pies: quieto(.24, 0, 0, .4, .4) })],
 [.56, .72, (t, k) => ({ sube: -.2, lumbar: [.62, 0, 0], torax: [.3, 0, 0], craneo: [-.35, 0, 0], brazoI: [.5, 0, -.45], antebrazoI: [-1.0, 0, 0], dedosI: [1, 0, 0], brazoD: [.5, 0, .45], antebrazoD: [-1.0, 0, 0], dedosD: [1, 0, 0], pies: quieto(.14, .26, -.3 - .16 * max(0, sin(k * 40)), .2, .25) })], [.92, 1]]);
gesto_('Nikolas', [ // se golpea las costillas con los nudillos, toc, toc, toc, y se lleva un dedo a los dientes: que no se entere nadie
 [0, .16, () => ({ lumbar: [.12, -.2, 0], torax: [.08, -.25, 0], craneo: [.12, .3, .25], brazoD: [-.55, -.45, .15], antebrazoD: [-1.9, 0, -.75], dedosD: [1.1, 0, 0], brazoI: [-.1, 0, -.3], antebrazoI: [-.5, 0, 0] })],
 [.16, .2, (t, k) => { const g = max(0, sin((k - .16) / .4 * Math.PI * 6)); return { lumbar: [.12, -.2, 0], torax: [.08 - g * .05, -.25, 0], craneo: [.12, .3, .25 + g * .08], brazoD: [-.55 - g * .28, -.45, .15], antebrazoD: [-1.9 + g * .55, 0, -.75], dedosD: [1.1, 0, 0], brazoI: [-.1, 0, -.3], antebrazoI: [-.5, 0, 0] } }],
 [.58, .72, () => ({ sube: -.05, lumbar: [.2, 0, 0], torax: [.12, 0, 0], craneo: [-.05, -.2, -.22], mandibula: [.12, 0, 0], brazoI: [-1.15, .3, -.15], antebrazoI: [-2.1, 0, .5], dedosI: [.5, 0, 0], brazoD: [.1, 0, .35], antebrazoD: [-.6, 0, 0] })], [.9, 1]]);
gesto_('Lenningo', [ // despliega los brazos como alas, grazna hacia el techo y clava las garras en el suelo
 [0, .28, t => ({ sube: .0, lumbar: [-.1, 0, 0], torax: [-.25, 0, 0], cuello: [-.2, 0, 0], craneo: [-.75, sin(t * 40) * .05, 0], mandibula: [.95, 0, 0], brazoI: [-.35, 0, -1.75], antebrazoI: [-.25, 0, -.4], manoI: [0, 0, 0], dedosI: [-.3, 0, 0], brazoD: [-.35, 0, 1.75], antebrazoD: [-.25, 0, .4], manoD: [0, 0, 0], dedosD: [-.3, 0, 0], cola: [-.5, 0, 0], pies: quieto(.24, .05, -.05, .6, .5) })],
 [.42, .54, t => ({ sube: -.34, lumbar: [.85, 0, 0], torax: [.45, 0, 0], cuello: [-.2, 0, 0], craneo: [-.95, 0, 0], mandibula: [.5, 0, 0], brazoI: [-1.05, 0, -.3], antebrazoI: [-.3, 0, .05], manoI: [-.4, 0, 0], dedosI: [.1, 0, 0], brazoD: [-1.05, 0, .3], antebrazoD: [-.3, 0, -.05], manoD: [-.4, 0, 0], dedosD: [.1, 0, 0], pies: quieto(.28, .14, -.14, .6, .8) })], [.8, 1]]);
/* los dos trucos que comparten: dejar algo falso y hablar con la voz de otro. k de 0 a 1 */
const truco_ = (n, que, pasos) => { POSES[n][que] = (t, k = 0) => { const b = POSES[n].espera(t); let p = b; for (const [a, z, f] of pasos) p = mezPose(p, f ? { ...b, oculta: null, ...f(t, k) } : b, tramo(k, a, z)); return p } };
for (const n of ['Nikolas', 'Ethan', 'Claudenso', 'Lenningo', 'Nikelu']) {
 truco_(n, 'deja', [ // se inclina, lo posa con dos dedos, y mira a los lados por si lo han visto
  [0, .3, () => ({ lumbar: [.4, .18, 0], torax: [.22, .16, 0], craneo: [.1, -.1, .12], brazoD: [-1.05, -.15, .08], antebrazoD: [-.45, 0, 0], manoD: [-.2, 0, 0], dedosD: [.75, 0, 0], brazoI: [.25, 0, -.4], antebrazoI: [-.9, 0, 0] })],
  [.36, .48, () => ({ lumbar: [.42, .18, 0], torax: [.24, .16, 0], craneo: [.05, -.1, .12], brazoD: [-1.1, -.15, .1], antebrazoD: [-.4, 0, 0], manoD: [-.35, 0, 0], dedosD: [-.15, 0, 0], brazoI: [.25, 0, -.4], antebrazoI: [-.9, 0, 0] })],
  [.52, .66, (t, k) => ({ lumbar: [.16, 0, 0], torax: [.1, 0, 0], craneo: [-.05, sin((k - .55) * 15) * .8, .1], brazoD: [-.5, 0, .15], antebrazoD: [-1.6, 0, -.3], dedosD: [.4, 0, 0] })], [.9, 1]]);
 truco_(n, 'imita', [ // la mano a la garganta, la cabeza ladeada como quien escucha, y la boca se mueve con una voz que no es la suya
  [0, .16, t => ({ lumbar: [.1, 0, -.06], torax: [.05, 0, -.05], cuello: [-.12, 0, .16], craneo: [-.12, .15, .42], mandibula: [.05, 0, 0], brazoI: [-.66, .35, .2], antebrazoI: [-2.1, 0, .8], manoI: [-.2, 0, 0], dedosI: [.8, 0, 0], brazoD: [-.35, 0, .55], antebrazoD: [-.9, 0, .3], dedosD: [.1, 0, 0] })],
  [.16, .22, t => ({ lumbar: [.1, 0, -.06], torax: [.05 + sin(t * 9) * .02, 0, -.05], cuello: [-.12, 0, .16 + sin(t * 31) * .03], craneo: [-.12 + sin(t * 23) * .04, .15, .42 + sin(t * 7) * .06], mandibula: [max(0, sin(t * 17) * .6 + sin(t * 29) * .4) * .55, 0, 0], brazoI: [-.66, .35, .2], antebrazoI: [-2.1, 0, .8], manoI: [-.2, 0, 0], dedosI: [.8 + sin(t * 17) * .2, 0, 0], brazoD: [-.35 + sin(t * 3) * .1, 0, .55], antebrazoD: [-.9, 0, .3], dedosD: [.1 + sin(t * 5) * .3, 0, 0] })], [.84, 1]]);
}
for (const n of ['Nikolas', 'Ethan', 'Claudenso', 'Lenningo', 'Nikelu']) POSES[n].repta = (t, v) => { const e = POSES[n].espera(t), p = GU.repta(t, v); for (const c in e) if (/^(cola|cinta|tela|humo)/.test(c)) p[c] = [e[c][0] * .3, 0, e[c][2] * .3]; const h = sin(t * 1.3) * .07; p.torax = [(p.torax?.[0] || 0) - .22, p.torax?.[1] || 0, p.torax?.[2] || 0]; p.cuello = [-.55, 0, 0]; p.craneo = [n === 'Lenningo' ? -.55 : -.8, h, sin(t * .7) * .14]; p.mandibula = [.12 + .1 * sin(t * 2.2), 0, 0]; for (const l of ['I', 'D']) { const b = p['brazo' + l], a = p['antebrazo' + l], s = l === 'I' ? -1 : 1; p['brazo' + l] = [b[0] + .78, b[1], b[2] + s * .1]; p['antebrazo' + l] = [a[0] * .55 + .1, 0, a[2]]; p['mano' + l] = [-.55, 0, 0] } if (n === 'Lenningo') p.oculta = ['cinta0b', 'cinta1b']; return p }; // por los conductos: la cabeza alta, mirando al frente; las cintas, recogidas
/* ===== DORMIDOS =====
 Los que esta noche no juegan (y, en la secreta, los que aún no se han activado): sentados en el suelo, con la cabeza caída.
 Claudenso ya tenía la suya, más arriba. */
const duerme = (n, sube, cambia) => { POSES[n].dormido = t => {
 const p = POSES[n].espera(t * .15), aire = sin(t * .9);
 Object.assign(p, { sube, lado: 0, pies: null, lumbar: [-.04 + aire * .015, 0, .05], torax: [.1 + aire * .02, 0, .04], cuello: [.14, 0, 0], craneo: [.26 + aire * .025, 0, .24] });
 cambia(p, aire); return p } };
duerme('Nikolas', -.76, (p, a) => { // una pierna estirada y la otra encogida
 p.mandibula = [.1, 0, 0]; p.gorra = [0, 0, 0];
 p.musloI = [-1.5, .2, 0]; p.espinillaI = [.1, 0, 0]; p.pieI = [.05, -.3, 0]; p.musloD = [-2.3, -.18, 0]; p.espinillaD = [1.82, 0, 0]; p.pieD = [.42, .1, 0];
 p.brazoI = [.08, 0, -.32]; p.antebrazoI = [-.3, 0, .1]; p.brazoD = [-.62, 0, .16]; p.antebrazoD = [-.5, 0, -.1]; p.manoD = [.3, 0, 0];
});
duerme('Ethan', -.76, p => { // encogido, sin sacar las manos de los bolsillos
 p.craneo[2] = -.2; p.lumbar[0] = .06;
 p.musloI = [-2.3, .16, 0]; p.espinillaI = [1.82, 0, 0]; p.pieI = [.42, -.1, 0]; p.musloD = [-2.2, -.2, 0]; p.espinillaD = [1.62, 0, 0]; p.pieD = [.5, .1, 0];
});
duerme('Lenningo', -.57, (p, a) => { // hecho un ovillo, con la cola a un lado
 p.lumbar[0] = .1; p.craneo = [.2 + a * .03, .1, -.24]; p.mandibula = [.06, 0, 0];
 p.musloI = [-1.7, .42, 0]; p.espinillaI = [.62, 0, 0]; p.pieI = [-.1, -.3, 0]; p.musloD = [-1.55, -.34, 0]; p.espinillaD = [.2, 0, 0]; p.pieD = [.05, .3, 0];
 p.brazoI = [-.3, 0, -.24]; p.antebrazoI = [-.7, 0, .3]; p.manoI = [.1, 0, 0]; p.brazoD = [-.25, 0, .26]; p.antebrazoD = [-.6, 0, -.3]; p.manoD = [.1, 0, 0]; p.dedosI = p.dedosD = [.25, 0, 0];
 p.cola = [.5, .5, 0]; bufanda(p, 0, { onda: .02, lado: .02, atras: .5, cae: 2.1 });
});
window.mezPose = mezPose;
})();

