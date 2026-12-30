/* Animaciones de Nikelu. Mismas articulaciones y ejes que en poses.js; la capa son tres paños de tres huesos: tela0 a tela2 (centro), telaI y telaD (lados).
 `espera` se repite cada 3 s y `andar` cada zancada (1 s a 1 m/s), las dos sin salto: todo sale de la misma fase. */
(() => {
const { andar, quieto, suave, garras } = MARCHA, { sin, cos, PI } = Math, CICLO = 3, ZANCADA = 1;

/* la capa va detrás del cuerpo: cada hueso repite el movimiento del anterior más tarde y con más holgura, y cada paño va a su aire.
 `vuelo` la levanta hacia atrás, `cae` la dobla hacia abajo por la punta, y `patada(lado)` es lo que la empuja la pierna de ese lado.
 Solo se usan múltiplos enteros de la fase: así el bucle no salta. */
function tela(p, f, { vuelo = .04, onda = .06, lado = .05, cae = .3, aletea = .4, patada } = {}) {
 for (const [n, s, d] of [['', 0, 0], ['I', -1, .9], ['D', 1, 2.1]]) {
  const q = patada ? patada(s) : 0;
  for (let i = 0; i < 3; i++) {
   const w = f - d - i * .95, h = 1 + i * .55;
   p['tela' + n + i] = [
    (i ? -vuelo * cae : vuelo) + (sin(w) + aletea * sin(2 * w + d)) * onda * h + q * [1, -.35, -.3][i],
    sin(w - .5) * lado * .5 * h,
    s * vuelo * .12 * (i ? .4 : 1) + (sin(w - .8) + aletea * .6 * sin(2 * w + 1 + d)) * lado * h];
  }
 }
 return p;
}
/* la postura del dibujo: piernas abiertas, puños cerrados y separados del cuerpo, la barbilla baja */
function planta(t) {
 const f = t / CICLO * 2 * PI, aire = sin(f), peso = sin(f - 1.1);
 return tela({
  puno: 1, sube: -.05 + aire * .004, lado: peso * .014,
  lumbar: [.05 + aire * .014, .1, -peso * .022], torax: [-.02 + aire * .03, .06, peso * .014], cuello: [.06, 0, 0],
  craneo: [.1 - aire * .025, -.12 + sin(f + .5) * .03, .05 + peso * .02],
  brazoI: [.02, .1, -.3 - aire * .03], antebrazoI: [-.3 - aire * .025, 0, .04], manoI: [.05, 1.25, .06], dedosI: [1.3 + .06 * aire, 0, 0], // los puños cerrados, el dorso hacia fuera
  brazoD: [.06, -.1, .3 + aire * .03], antebrazoD: [-.36 - aire * .025, 0, -.04], manoD: [.05, -1.25, -.06], dedosD: [1.3 + .06 * aire, 0, 0],
  pies: quieto(.1, .13, -.07, .3, .22),
 }, f, { vuelo: .05, onda: .05, lado: .045, cae: .2 });
}
POSES.Nikelu = {
 espera: planta,
 andar(t, v = 1) { // pesado y sin prisa, el pecho por delante; si corre, se echa encima
  const corre = v > 1.6, dur = ZANCADA / Math.sqrt(Math.max(.25, v)), f = t / dur * 2 * PI;
  const p = planta(0);
  p.sube = -.012; p.lado = 0; p.lumbar = [corre ? .3 : .13, 0, 0]; p.torax = [corre ? .12 : .05, 0, 0]; p.cuello = [.02, 0, 0]; p.craneo = [corre ? -.26 : -.04, 0, 0];
  p.brazoI = [.02, 0, -.27]; p.brazoD = [.02, 0, .27]; p.antebrazoI = [corre ? -1.15 : -.38, 0, .05]; p.antebrazoD = [corre ? -1.15 : -.38, 0, -.05];
  andar(p, t, v, { T: ZANCADA, apoyo: corre ? .5 : .62, alza: corre ? .12 : .06, planta: .245, brazo: corre ? .8 : .42, codo: .28, balanceo: .03, bote: .02, giro: .13, abre: .045, afuera: .14 });
  const atras = s => Math.max(0, cos(f - (s < 0 ? .6 : 1.1) * 2 * PI)), patada = s => s ? atras(s) * (corre ? .3 : .24) : Math.max(atras(-1), atras(1)) * (corre ? .2 : .16); // la pierna que se queda atrás la levanta
  return tela(p, f, { vuelo: corre ? .72 : .16, onda: corre ? .15 : .085, lado: corre ? .09 : .07, cae: corre ? .22 : .35, aletea: corre ? .7 : .4, patada });
 },
 cansado(t, queda = 9) { // tras atacar: doblado, las manos en las rodillas y los hombros subiendo con cada bocanada. En el último segundo se endereza
  const f = t / 1.5 * 2 * PI, aire = sin(f), h = .5 + .5 * aire, peso = sin(f / 4), p = planta(t);
  const q = {
   sube: -.13 + aire * .012, lado: peso * .02,
   lumbar: [.62 - h * .07, 0, -peso * .03], torax: [.3 - h * .13, 0, peso * .03], cuello: [.12, 0, 0], craneo: [.16 - h * .2, peso * .08, peso * .05],
   brazoI: [-.84 + h * .1, 0, -.3], antebrazoI: [-.22 - h * .08, 0, .22], manoI: [.2, 0, 0], brazoD: [-.84 + h * .1, 0, .3], antebrazoD: [-.22 - h * .08, 0, -.22], manoD: [.2, 0, 0],
   pies: quieto(.12, .06, -.04, .3, .3),
  };
  tela(q, f / 2, { vuelo: -.02, onda: .035, lado: .04, cae: .1 });
  return queda < 1 ? mezPose(p, q, suave(queda)) : q;
 },
 puerta(t) { // llena el hueco: el puño contra el marco y la cabeza dentro
  const p = planta(t), f = t / CICLO * 2 * PI;
  p.lumbar = [.2, -.08, 0]; p.torax = [.1 + sin(f) * .03, 0, 0]; p.craneo = [-.14, sin(f) * .1, .12];
  p.brazoI = [-.55, 0, -1.15]; p.antebrazoI = [-.9, 0, -.5]; p.pies = quieto(.09, .16, -.12, .25);
  return p;
 },
 ataque(t, k = 1) {
  const p = planta(t), s = suave(k * 1.3), tiembla = sin(t * 37) * .05 * s;
  p.sube = (p.sube || 0) + .1 * s; p.lumbar = [.05 + s * .15, .1 * (1 - s) + tiembla, 0]; p.torax = [s * .1, 0, tiembla]; p.craneo = [.1 - s * .55, sin(t * 23) * .06 * s, tiembla];
  garras(p, s, [[-1.13, -.35, 1.2], [-.94, -.99, 1.9], [0, 0, 0]], tiembla); p.pies = quieto(.08, .2 * s, -.2 * s, .2);
  return p;
 },
};
})();
