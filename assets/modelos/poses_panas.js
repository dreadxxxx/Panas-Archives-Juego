/* Animaciones de Ethan, Claudenso y Lenningo. Mismas articulaciones y ejes que en poses.js. */
(() => {
const { andar, quieto, suave, pulso, garras } = MARCHA, sin = Math.sin, max = Math.max;

/* ---- Ethan: manos en los bolsillos, cabeza gacha, humo que no para ---- */
const ethan = t => {
 const aire = sin(t * 1.3), peso = sin(t * .37), p = {
  sube: -.018 + aire * .003, lado: peso * .022, lumbar: [.03 + aire * .012, sin(t * .5) * .05, -peso * .035], torax: [.03 + aire * .02, 0, peso * .03], cuello: [.1, 0, 0],
  craneo: [.04 + sin(t * .37) * .05, sin(t * .23) * .2, sin(t * .41) * .04],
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
  brazoD: [-.65 - tic * .3, 0, .6], antebrazoD: [-.7, 0, .4], manoD: [-.35, 0, 0], dedosD: [-.1 + .25 * sin(t * 3.4 + 2), 0, 0],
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

/* ---- Lenningo: encorvado, mueve la cabeza como un pájaro, a golpes ---- */
const lenn = t => {
 const n = t * .9 | 0, G = [0, .5, -.35, .15, -.55, .3], q = suave((t * .9 % 1) * 6), giro = G[(n + 5) % 6] * (1 - q) + G[n % 6] * q, aire = sin(t * 1.9);
 return {
  sube: -.12 + aire * .006, lado: sin(t * .6) * .02, lumbar: [.36 + aire * .025, 0, 0], torax: [.16, 0, 0], cuello: [-.2, 0, 0],
  craneo: [-.26, giro, giro * .45], mandibula: [pulso(t, 5.3, .6) * .45, 0, 0],
  brazoI: [-.75, 0, -.5], antebrazoI: [-1.75, 0, .42], manoI: [-.15, 0, .2], dedosI: [.05 + .2 * sin(t * 2.7), 0, 0],
  brazoD: [-.75, 0, .5], antebrazoD: [-1.75, 0, -.42], manoD: [-.15, 0, -.2], dedosD: [.05 + .2 * sin(t * 2.2 + 1), 0, 0],
  cola: [sin(t * 1.1) * .08, sin(t * .8) * .12, 0], cinta0: [sin(t * 1.7) * .1, sin(t * 1.2) * .16, sin(t * 2.1) * .1], cinta1: [sin(t * 1.5 + 1) * .1, sin(t * 1.1 + 2) * .16, sin(t * 1.9 + 1) * .12],
  pies: quieto(.16, .1, -.1, .45, .5),
 };
};
POSES.Lenningo = {
 espera: lenn,
 andar(t, v = 1) { // zancadas de ave: levanta mucho la pata y la cabeza se queda atrás
  const p = lenn(t); p.sube = -.05; p.brazoI = [-.35, 0, -.4]; p.antebrazoI = [-1.35, 0, .1]; p.brazoD = [-.35, 0, .4]; p.antebrazoD = [-1.35, 0, -.1];
  const r = andar(p, t, v, { T: 1.2, alza: .15, planta: .12, brazo: .22, codo: .2, giro: .12, balanceo: .035, abre: .03, afuera: .2 });
  r.cinta0[1] -= .35; r.cinta1[1] -= .35; return r;
 },
 puerta(t) { // abre los brazos como alas y ladea la cabeza
  const p = lenn(t), a = sin(t * 1.1) * .12;
  p.lumbar = [.32, 0, 0]; p.craneo = [-.26, sin(t * .5) * .2, .5];
  p.brazoI = [-.3, 0, -1.3 - a]; p.antebrazoI = [-.4, 0, -.9]; p.brazoD = [-.3, 0, 1.3 + a]; p.antebrazoD = [-.4, 0, .9];
  return p;
 },
 ataque(t, k = 1) {
  const p = lenn(t), s = suave(k * 1.3), v = sin(t * 43) * .06 * s;
  p.lumbar = [.36 - s * .08, v, 0]; p.torax = [.16, 0, v]; p.craneo = [-.26 - s * .3, v * 3, v * 2]; p.mandibula = [s * .85 + v, 0, 0];
  garras(p, s, [[-.96, -.39, 1.64], [-.51, -1.02, 1.76], [.23, .11, .08]], v);
  return p;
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
 preso(t) { // en el sillón, con las muñecas atadas, tirando
  const s = pulso(t, 3.3, .7), v = sin(t * 23) * .04 * s; return { sube: -.42, lumbar: [-.1 + s * .16, v, 0], torax: [-.06 + s * .12, v * 2, 0], cuello: [0, 0, 0], craneo: [-.05 - s * .2, sin(t * .9) * .3, v * 2], musloI: [-1.45, 0, -.1], musloD: [-1.45, 0, .1], espinillaI: [1.4, 0, 0], espinillaD: [1.4, 0, 0], pieI: [.05, 0, 0], pieD: [.05, 0, 0], brazoI: [-.3 + s * .05, 0, -.36], antebrazoI: [-1.2, 0, .3], manoI: [0, 0, 0], dedosI: [.2 + s * .8, 0, 0], brazoD: [-.3 + s * .05, 0, .36], antebrazoD: [-1.2, 0, -.3], manoD: [0, 0, 0], dedosD: [.2 + s * .8, 0, 0] } }
});
/* los Panas llevando a alguien a rastras: su propio andar, con un brazo hacia atrás */
for (const n of ['Nikolas', 'Ethan', 'Claudenso', 'Lenningo']) POSES[n].arrastrar = (t, v = 1.6) => { const p = POSES[n].andar(t, v); p.lumbar = [(p.lumbar?.[0] || 0) + .16, -.16, 0]; p.torax = [(p.torax?.[0] || 0) + .06, -.22, 0]; p.brazoD = [.82, 0, .16]; p.antebrazoD = [-.12, 0, 0]; p.manoD = [.1, 0, 0]; p.dedosD = [.9, 0, 0]; if (p.oculta) p.oculta = ['manoI']; return p };
/* agarrar a quien ha caído: k de 0 a 1. Se agacha con los dos brazos por delante, cierra las manos, y se levanta tirando mientras se da la vuelta */
const mezPose = (a, b, s) => { if (s <= 0) return a; if (s >= 1) return b; const r = {}, m = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * s; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[n], q = b[n]; if (n === 'oculta') r[n] = s < .5 ? p : q; else if (n === 'pies') { if (p && q) { r.pies = {}; for (const l of ['I', 'D']) { r.pies[l] = {}; for (const c of new Set([...Object.keys(p[l]), ...Object.keys(q[l])])) r.pies[l][c] = m(p[l][c], q[l][c]) } } else r.pies = s < .5 ? p : q } else if (Array.isArray(p) || Array.isArray(q)) r[n] = [0, 1, 2].map(i => m(p?.[i], q?.[i])); else r[n] = m(p, q) } return r };
for (const n of ['Nikolas', 'Ethan', 'Claudenso', 'Lenningo']) {
 const abajo = (t, garra) => { const p = POSES[n].espera(t), v = sin(t * 31) * .03 * garra; return { ...p, oculta: null, sube: -.4, lado: 0, lumbar: [.86, v, 0], torax: [.42, 0, v], cuello: [-.3, 0, 0], craneo: [-.62, sin(t * 2.1) * .1, .16 + v * 2], mandibula: [.42 + v * 2, 0, 0], brazoI: [-1.02, 0, .06], antebrazoI: [-.34, 0, .16], manoI: [-.1, 0, 0], dedosI: [.15 + garra * 1.0, 0, 0], brazoD: [-1.02, 0, -.06], antebrazoD: [-.34, 0, -.16], manoD: [-.1, 0, 0], dedosD: [.15 + garra * 1.0, 0, 0], pies: quieto(.11, .3, -.26, .25, .3) } };
 POSES[n].agarrar = (t, k = 0) => { const g = suave((k - .3) / .1), p = mezPose(POSES[n].espera(t), abajo(t, g), suave(k / .3)); return mezPose(p, POSES[n].arrastrar(t, .3), suave((k - .52) / .4)) };
 POSES[n].agarrarYo = (t, k) => ({ ...POSES[n].agarrar(t, k), oculta: ['craneo', 'cuello', 'cola', 'cinta0', 'cinta1'] }); // visto por él mismo: sin la cabeza delante de los ojos
}
/* y el guardia en ese momento: levanta los brazos para apartarlo, se los cogen, y acaba boca arriba y a rastras */
POSES.Guardia.agarrado = (t, k = 0) => { const p = echado(t), a = sin(t * 17) * (1 - k); p.craneo = [-.7, a * .2, 0]; p.torax = [-.32, a * .06, 0]; p.lumbar = [-.2, 0, a * .08]; p.brazoI = [-2.3 + a * .2, 0, -.3]; p.antebrazoI = [-.5, 0, .1]; p.brazoD = [-2.3 - a * .2, 0, .3]; p.antebrazoD = [-.5, 0, -.1]; p.dedosI = [0, 0, 0]; p.dedosD = [.2, 0, 0]; p.espinillaI = [.3 + a * .3, 0, 0]; p.espinillaD = [.3 - a * .3, 0, 0]; return mezPose(p, POSES.Guardia.rastras(t), suave((k - .4) / .3)) };
/* ===== GOLPES, PATADAS Y CAÍDAS =====
 k va de 0 a 1. Cada movimiento se carga, sale de golpe y se recoge: nada empieza ni acaba en seco. */
const PAR = { I: 'D', D: 'I' }, espejo = p => { // la misma postura con el otro lado
 const r = {}; for (const n in p) { const f = n.at(-1), m = PAR[f] && /^(brazo|antebrazo|mano|dedos|muslo|espinilla|pie)[ID]$/.test(n) ? n.slice(0, -1) + PAR[f] : n, v = p[n]; r[m] = n === 'pies' && v ? { I: { ...v.D, x: -(v.D.x || 0), yaw: -(v.D.yaw || 0) }, D: { ...v.I, x: -(v.I.x || 0), yaw: -(v.I.yaw || 0) } } : n === 'lado' ? -v : n === 'oculta' && v ? v.map(q => /[ID]$/.test(q) ? q.slice(0, -1) + PAR[q.at(-1)] : q) : Array.isArray(v) && n !== 'oculta' ? [v[0], -v[1], -v[2]] : v } return r };
const tramo = (k, a, b) => suave((k - a) / (b - a)), pisa = (iz, dz, iy = 0, dy = 0, cab = 0) => { const q = quieto(.09, iz, dz, .25, .2); q.I.y = (q.I.y || 0) + iy; q.D.y = (q.D.y || 0) + dy; if (cab) q.D.cabeceo = cab; return q };
const GENIO = { // cómo pega cada uno: hunde, cuánto gira y por dónde baja el brazo
 Nikolas: { hunde: -.06, giro: .62, alto: -2.5, codo: -1.05, cruza: -.55, muerde: .5, cara: -.15 },
 Lenningo: { hunde: -.14, giro: .5, alto: -2.1, codo: -1.7, cruza: -.8, muerde: .85, cara: -.3 },
 Claudenso: { hunde: -.16, giro: .75, alto: -1.35, codo: -1.5, cruza: -1.0, muerde: .35, cara: -.35 },
 Ethan: { hunde: -.04, giro: .85, alto: -1.6, codo: -.7, cruza: -1.15, muerde: 0, cara: -.1 } };
for (const n in GENIO) { const G = GENIO[n], P = POSES[n];
 const carga = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .03, lado: .03, lumbar: [-.04, -G.giro * .55, .06], torax: [-.1, -G.giro * .6, .08], cuello: [.05, G.giro * .4, 0], craneo: [G.cara, G.giro * .7, -.08], mandibula: [G.muerde * .4, 0, 0], brazoD: [G.alto, 0, .62], antebrazoD: [G.codo, 0, -.1], manoD: [-.35, 0, 0], dedosD: [-.15, 0, 0], brazoI: [-.75, 0, -.35], antebrazoI: [-1.15, 0, .1], dedosI: [.1, 0, 0], pies: pisa(.1, -.24) });
 const da = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .07, lado: -.04, lumbar: [.27, G.giro * .7, -.06], torax: [.15, G.giro * .75, -.1], cuello: [-.15, -G.giro * .45, 0], craneo: [G.cara - .25, -G.giro * .7, .1], mandibula: [G.muerde, 0, 0], brazoD: [-1.32, 0, G.cruza * .75], antebrazoD: [-.2, 0, -.25], manoD: [.3, 0, 0], dedosD: [.1, 0, 0], brazoI: [.45, 0, -.55], antebrazoI: [-.75, 0, .1], dedosI: [.3, 0, 0], pies: pisa(.36, -.3) });
 P.golpe = (t, k = 0) => { const v = sin(t * 61) * .03 * pulsoDe(k, .3, .12), p = mezPose(mezPose(mezPose(P.espera(t), carga(t), tramo(k, 0, .22)), da(t), tramo(k, .22, .36)), P.espera(t), tramo(k, .46, 1)); p.torax = [p.torax[0], p.torax[1], p.torax[2] + v]; return p };
 P.golpeIz = (t, k) => { const p = espejo(P.golpe(t, k)), e = P.espera(t); for (const c of ['cola', 'cinta0', 'cinta1', 'humo0', 'humo1', 'humo2']) if (e[c]) p[c] = e[c]; return p };
 /* patada a la puerta: recoge la rodilla, la suelta con todo el cuerpo detrás (llega en k = .55) y planta el pie dentro */
 const rodilla = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .02, lado: -.05, lumbar: [-.1, .12, -.05], torax: [.12, .18, 0], craneo: [G.cara, -.2, 0], mandibula: [G.muerde * .3, 0, 0], brazoI: [-.55, 0, -.6], antebrazoI: [-1.3, 0, .1], brazoD: [.2, 0, .7], antebrazoD: [-1.2, 0, 0], pies: pisa(-.05, .2, 0, .58, -.35) });
 const suelta_ = t => ({ ...P.espera(t), oculta: null, sube: G.hunde, lado: -.04, lumbar: [-.42, -.16, -.05], torax: [-.12, -.22, 0], craneo: [G.cara + .35, .25, 0], mandibula: [G.muerde * .8, 0, 0], brazoI: [.25, 0, -.95], antebrazoI: [-.6, 0, 0], brazoD: [-.75, 0, .9], antebrazoD: [-.5, 0, 0], pies: pisa(-.1, .82, 0, .7, -.75) });
 const planta = t => ({ ...P.espera(t), oculta: null, sube: G.hunde - .1, lumbar: [.34, 0, 0], torax: [.16, 0, 0], pies: pisa(-.16, .34) });
 P.patada = (t, k = 0) => mezPose(mezPose(mezPose(mezPose(P.espera(t), rodilla(t), tramo(k, 0, .38)), suelta_(t), tramo(k, .4, .55)), planta(t), tramo(k, .64, .84)), P.espera(t), tramo(k, .86, 1));
 /* aturdido: las manos a la cabeza, dando tumbos */
 P.aturdido = t => { const a = sin(t * 3.1), b = sin(t * 2.3 + 1); return { ...P.espera(t), oculta: null, sube: G.hunde - .05 + sin(t * 6.2) * .012, lado: a * .07, lumbar: [.26 + b * .08, a * .12, -a * .12], torax: [.2, 0, -a * .1], cuello: [.12, 0, 0], craneo: [.18 + b * .12, a * .3, a * .3], mandibula: [.25, 0, 0], brazoI: [-1.75 + b * .08, 0, -.35], antebrazoI: [-2.0, 0, .55], dedosI: [.3, 0, 0], brazoD: [-1.7 - b * .08, 0, .35], antebrazoD: [-2.0, 0, -.55], dedosD: [.3, 0, 0], pies: pisa(.12 + a * .04, -.12) } };
 const sinCara = ['craneo', 'cuello', 'cola', 'cinta0', 'cinta1', 'humo0', 'humo1', 'humo2'];
 /* lo mismo visto por él: en el golpe solo se ve el brazo que pega, y en la patada solo la pierna */
 P.golpeYo = (t, k) => { const a = tramo(k, 0, .22), b = tramo(k, .22, .38), c = tramo(k, .46, 1), m = (x, y, z) => (x + (y - x) * b) * a * (1 - c) + z * (1 - a * (1 - c)); return { ...P.golpe(t, k), sube: 0, lado: 0, lumbar: [0, -.1 + b * .2, 0], torax: [0, m(-.3, .55, 0), 0], brazoD: [m(-2.35, -1.5, -.4), 0, m(.7, -.45, .3)], antebrazoD: [m(-1.15, -.3, -.6), 0, m(.1, -.35, 0)], manoD: [m(-.4, .3, 0), 0, 0], dedosD: [m(-.1, .25, .2), 0, 0], oculta: [...sinCara, 'brazoI'] } };
 P.golpeIzYo = (t, k) => { const p = espejo(P.golpeYo(t, k)); for (const c of sinCara) delete p[c]; return p };
 P.patadaYo = (t, k) => ({ ...P.patada(t, k), oculta: ['lumbar', 'musloI', 'cola'] });
}
function pulsoDe(k, c, w) { const q = Math.abs(k - c) / w; return q > 1 ? 0 : 1 - q * q }
const GU = POSES.Guardia;
/* el golpe lo tuerce y lo echa hacia atrás; se lleva la mano a donde le ha dado */
GU.recibe = (t, k = 0) => { const b = GU.herido(t, 0), g = { ...GU.quieto(t), sube: -.1, lado: .06, lumbar: [-.3, .35, .12], torax: [-.28, .5, .12], cuello: [-.1, .2, 0], craneo: [-.3, .55, .28], brazoI: [-1.5, 0, -.85], antebrazoI: [-1.1, 0, .2], dedosI: [-.1, 0, 0], brazoD: [-.2, 0, 1.0], antebrazoD: [-.9, 0, 0], pies: pisa(.2, -.34) }; return mezPose(mezPose(GU.quieto(t), g, tramo(k, 0, .2)), b, tramo(k, .32, 1)) };
/* caer: las rodillas ceden, y el cuerpo va detrás con las manos por delante. La inclinación la pone quien lo dibuja (tumba) */
GU.cae = (t, k = 0) => { const r = { ...GU.herido(t, 0), sube: -.4, pies: null, lumbar: [.3, 0, -.1], torax: [.2, 0, 0], craneo: [.25, 0, .15], brazoI: [-.5, 0, -.3], antebrazoI: [-.7, 0, .1], brazoD: [-.6, 0, .3], antebrazoD: [-.7, 0, -.1], musloI: [-.55, 0, -.08], espinillaI: [1.75, 0, 0], musloD: [-.4, 0, .1], espinillaD: [1.6, 0, 0], pieI: [.5, 0, 0], pieD: [.5, 0, 0] }; return mezPose(mezPose(GU.herido(t, 0), r, tramo(k, 0, .45)), GU.repta(t, 0), tramo(k, .45, 1)) };
window.mezPose = mezPose;
})();

