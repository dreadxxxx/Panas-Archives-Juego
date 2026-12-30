/* Animaciones de los modelos 3D: cuánto gira cada articulación [x,y,z] en radianes según el momento.
 x positivo inclina hacia delante (en los brazos, hacia atrás); z positivo lleva lo que cuelga hacia la derecha de la imagen.
 Las piernas no se giran a mano: cada pose dice dónde pisa cada pie (`pies`) y el juego dobla cadera y rodilla para llegar.
 Así los pies se quedan clavados en el suelo. `sube` y `lado` mueven la cadera. En `andar`, k es la velocidad en m/s. */
window.POSES = window.POSES || {};
window.MARCHA = (() => {
const R = { ritmo: null }; // ritmo: por dónde va el paso de quien se está dibujando { w, t }. Así, al cambiar de velocidad, el pie no salta
const sin = Math.sin, cos = Math.cos, PI = Math.PI, mez = (a, b, t) => a + (b - a) * t;
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) };
const pulso = (t, cada, dura) => { const f = ((t % cada) + cada) % cada; return f < dura ? sin(f / dura * PI) : 0 };
/* un pie a lo largo del paso, u de 0 a 1: talón, planta, punta y al aire */
function pie(u, s, apoyo, alza, planta) {
 if (u < apoyo) {
  const q = u / apoyo, talon = 1 - suave(q / .16), punta = suave((q - .68) / .32), cab = punta * .55 - talon * .3;
  return { z: s * (1 - 2 * q), y: sin(Math.max(0, cab)) * planta + talon * .012, cabeceo: cab };
 }
 const q = (u - apoyo) / (1 - apoyo), e = suave(q) * .55 + q * .45;
 return { z: mez(-s, s, e), y: sin(.55 * (1 - q)) * planta * (1 - q) + sin(q * PI) * alza + q * .012, cabeceo: mez(.7, -.3, suave(q * 1.15)) };
}
/* andar entero a partir de una postura: T = segundos por zancada a 1 m/s */
function andar(p, t, v, { T = 1.15, apoyo = .62, alza = .07, planta = .13, brazo = .4, codo = .25, balanceo = .022, bote = .018, giro = .09, abre = 0, afuera = .08, cojea = 0, hunde = .02 } = {}) {
 let dur = T / Math.sqrt(Math.max(.25, v)); const s0 = v * dur * apoyo / 2, s = Math.min(.46, s0); if (s0 > s) dur *= s / s0; // si la zancada no da más, el paso se acelera: el pie no patina
 let w = (t / dur) % 1; if (R.ritmo) { const r = R.ritmo, q = t - (r.t ?? t); if (r.w == null) r.w = w; else if (q > 0 && q < .7) r.w += q / dur; r.t = t; w = ((r.w % 1) + 1) % 1 } const a = cos(w * 2 * PI);
 const I = pie(w, s, apoyo, alza, planta), D = pie((w + .5) % 1, s * (1 - cojea), apoyo * (1 - cojea), alza * (1 - cojea * .8), planta);
 p.pies = { I: { ...I, x: -abre, yaw: -afuera }, D: { ...D, x: abre, yaw: afuera } };
 p.sube = (p.sube || 0) - hunde - s * s * .42 - cos(w * 4 * PI) * bote - (cojea ? Math.max(0, sin((w - .05) * 2 * PI)) * cojea * .05 : 0);
 p.lado = -sin((w - .02) * 2 * PI) * balanceo;                                  // el peso, sobre el pie que apoya
 const l = p.lumbar || [0, 0, 0], h = p.torax || [0, 0, 0];
 p.lumbar = [l[0] + cos(w * 4 * PI) * .015, l[1] + a * giro, l[2] + sin(w * 2 * PI) * .03]; p.torax = [h[0], h[1] + a * giro * .6, h[2] - sin(w * 2 * PI) * .025];
 const c = p.craneo || [0, 0, 0]; p.craneo = [c[0], c[1] - a * giro * 1.3, c[2]];
 const m = (n, q) => { const b = p['brazo' + n], e = p['antebrazo' + n]; p['brazo' + n] = [b[0] + q * brazo, b[1], b[2]]; p['antebrazo' + n] = [e[0] - Math.max(0, -q) * codo, e[1], e[2]] };
 m('I', cos((w - .04) * 2 * PI)); m('D', -cos((w - .04) * 2 * PI));
 return p;
}
const quieto = (x = 0, zI = 0, zD = 0, fuera = .15, abre = 0) => ({ I: { x: -x, z: zI, y: 0, yaw: -fuera, cabeceo: 0, abre }, D: { x, z: zD, y: 0, yaw: fuera, cabeceo: 0, abre } });
/* lleva los dos brazos hacia delante, a los lados de tu cara; A = ángulos del brazo derecho [brazo, antebrazo, mano] */
const garras = (p, s, A, v = 0) => {
 ['brazo', 'antebrazo', 'mano'].forEach((n, i) => { for (const [l, g] of [['I', -1], ['D', 1]]) { const a = p[n + l] || [0, 0, 0], b = [A[i][0], A[i][1] * g, A[i][2] * g]; p[n + l] = a.map((x, j) => mez(x, b[j], s) + (j ? v * (i + 1) * .5 : 0)) } });
 const cierra = sin(v * 60) * .15 * s; p.dedosI = [mez((p.dedosI || [0])[0], -.1 + cierra, s), 0, 0]; p.dedosD = [mez((p.dedosD || [0])[0], -.1 - cierra, s), 0, 0];
};
return { andar, quieto, suave, pulso, garras, R };
})();
(() => {
const { andar, quieto, suave, pulso, garras } = MARCHA, sin = Math.sin, max = Math.max;
// la postura de su dibujo: manos en alto y abiertas como garras, piernas separadas y algo dobladas
function base(t) {
 const aire = sin(t * 1.7), peso = sin(t * .55);
 return {
  sube: -.045 + aire * .004, lado: peso * .018,
  lumbar: [.03 + aire * .012, 0, -peso * .03], torax: [aire * .016, 0, peso * .02], cuello: [.04, 0, 0],
  brazoI: [-.12, 0, -.5 - aire * .025], antebrazoI: [-.35, 0, -2.3], manoI: [0, -.3, .15], dedosI: [.1 * sin(t * 3.1), 0, 0],
  brazoD: [-.12, 0, .5 + aire * .025], antebrazoD: [-.35, 0, 2.3], manoD: [0, .3, -.15], dedosD: [.1 * sin(t * 2.6 + 2), 0, 0],
  pies: quieto(.085, .05, -.03, .3, .25),
 };
}
POSES.Nikolas = {
 // esperando: respira, mira de lado, de pronto ladea la cabeza y le castañetea la mandíbula
 espera(t) {
  const p = base(t), tiron = pulso(t + 2, 6.7, .5), castanea = pulso(t, 4.9, .7);
  p.craneo = [sin(t * .43) * .05, sin(t * .31) * .22, sin(t * .5) * .1 + tiron * .38];
  p.mandibula = [.07 + castanea * Math.abs(sin(t * 23)) * .2, 0, 0];
  p.gorra = [0, 0, -tiron * .05];
  return p;
 },
 // andando: suelto, los brazos cuelgan y los huesos rebotan
 andar(t, v = 1) {
  const p = base(t); p.sube = -.01; p.lumbar = [.1, 0, 0];
  p.brazoI = [.02, 0, -.14]; p.antebrazoI = [-.3, 0, -.06]; p.manoI = [.05, -1.15, 0]; p.dedosI = [.28, 0, 0]; p.brazoD = [.02, 0, .14]; p.antebrazoD = [-.3, 0, .06]; p.manoD = [.05, 1.15, 0]; p.dedosD = [.28, 0, 0]; // las palmas, hacia dentro
  p.craneo = [-.06, 0, sin(t * 2.4) * .09]; p.mandibula = [.1 + Math.abs(sin(t * 5)) * .06, 0, 0];
  return andar(p, t, v, { T: 1.05, brazo: .55, codo: .5, giro: .13, bote: .022, abre: .01 });
 },
 // en la puerta: se asoma, ladea la cabeza, se agarra al marco y llama dos veces y dos veces
 puerta(t) {
  const p = base(t), f = t % 4.6, toc = max(pulso(f, 99, .16), pulso(f - .28, 99, .16), f > 1.02 ? pulso(f - 1.02, 99, .16) : 0, f > 1.3 ? pulso(f - 1.3, 99, .16) : 0);
  p.lumbar = [.2, -.08, -.05]; p.torax = [.1, -.06, 0]; p.cuello = [.02, 0, .08];
  p.craneo = [-.26, sin(t * .7) * .12, .3 + sin(t * .9) * .06];
  p.mandibula = [.12 + max(0, sin(t * .8)) * .22, 0, 0];
  p.brazoI = [-.25, 0, -1.35]; p.antebrazoI = [-.3, 0, -1.25]; p.manoI = [0, -.2, -.3]; p.dedosI = [.45, 0, 0];
  p.brazoD = [-1.05 + toc * .06, 0, .28]; p.antebrazoD = [-1.35 - toc * .5, 0, .15]; p.manoD = [-.2 - toc * .3, 0, 0]; p.dedosD = [1.1, 0, 0];
  p.pies = quieto(.03, .1, -.12, .2);
  return p;
 },
 // con su gorra en la mano: baila a dos pasos por segundo, la agita en alto y castañetea al compás
 baila(t) {
  const p = base(t), w = t * Math.PI * 2, paso = sin(w / 2), bote = Math.abs(sin(w)), alza = max(0, sin(w / 4)), I = max(0, sin(w / 2)), D = max(0, -sin(w / 2));
  p.oculta = ['gorra', 'rotulo'];
  p.sube = -.075 + bote * .035; p.lado = paso * .07;
  p.lumbar = [.04, paso * .16, -paso * .13]; p.torax = [0, -paso * .2, paso * .16]; p.cuello = [.04 + bote * .06, 0, 0];
  p.craneo = [-.04 + bote * .1, paso * .22, paso * .16]; p.mandibula = [.05 + bote * .24, 0, 0];
  p.brazoD = [-.3, 0, 1.9 + alza * .45 + paso * .16]; p.antebrazoD = [-.25, 0, .55 + paso * .35]; p.manoD = [0, 0, paso * .3]; p.dedosD = [.9, 0, 0];
  p.brazoI = [.25, 0, -.75 - paso * .1]; p.antebrazoI = [-.55, 0, 1.35]; p.manoI = [0, 0, .3]; p.dedosI = [.4, 0, 0];
  p.pies = quieto(.07, 0, 0, .35, .22); p.pies.I.y = I * .13; p.pies.I.cabeceo = I * .5; p.pies.D.y = D * .13; p.pies.D.cabeceo = D * .5;
  return p;
 },
 // atacando: k de 0 a 1, se abalanza con las dos garras y la boca de par en par
 ataque(t, k = 1) {
  const p = base(t), s = suave(k * 1.3), temblor = sin(t * 41) * .05 * s;
  p.lumbar = [.06 + s * .3, temblor, 0]; p.torax = [s * .16, 0, temblor]; p.cuello = [s * .12, 0, 0];
  p.gorra = [-s * .28, 0, 0];
  p.craneo = [-s * .68, sin(t * 29) * .09 * s, sin(t * 37) * .14 * s];
  p.mandibula = [.1 + s * .6 + sin(t * 30) * .05 * s, 0, 0];
  garras(p, s, [[-1.41, .34, .17], [-1.81, -.49, 1.23], [.36, -.42, -.16]], temblor);
  p.pies = quieto(.05, .2 * s, -.2 * s, .2);
  return p;
 },
};
})();
