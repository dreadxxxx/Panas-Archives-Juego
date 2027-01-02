/* ===== LOS TRAJES =====
 Se ganan jugando en línea y solo cambian el color: la ropa y el pelo de cada uno, o el hueso de Nikolas, y los ojos de los Panas. No dan ninguna ventaja.
 Lo que se ha hecho se guarda en este equipo (localStorage). La elección viaja con cada jugador a la sala y a la partida (assets/antena_vista.js). */
window.TRAJES = (() => {
const LISTA = [ // de: g guardias, p Panas. pide: [qué, cuántas]
 { id: 'g0', de: 'g', n: 'Uniforme' },
 { id: 'obra', de: 'g', n: 'De obra', ropa: [1.35, .88, .5], pide: ['partidas', 1], txt: 'juega una partida' },
 { id: 'ceniza', de: 'g', n: 'Ceniza', ropa: [1.5, 1.46, 1.38], pide: ['cintas', 1], txt: 'quema una cinta' },
 { id: 'hospital', de: 'g', n: 'Hospital', ropa: [.78, 1.18, 1], pide: ['ayudas', 3], txt: 'levanta o suelta a 3' },
 { id: 'luto', de: 'g', n: 'De luto', ropa: [.34, .34, .38], pide: ['salvado', 3], txt: 'sálvate 3 veces' },
 { id: 'granate', de: 'g', n: 'Botones', ropa: [1.12, .42, .4], pide: ['fantasma', 1], txt: 'acaba de fantasma' },
 { id: 'oyente', de: 'g', n: 'Oyente fijo', ropa: [.58, .78, 1.2], pide: ['sincintas', 1], txt: 'gana quemando todas las cintas' },
 { id: 'p0', de: 'p', n: 'El de siempre' },
 { id: 'hollin', de: 'p', n: 'Ceniza', ropa: [2.1, 1.75, 1.5], pelo: [1.25, 1.15, 1.1], todo: [.62, .58, .56], ojo: [1, .45, .06], pide: ['golpes', 3], txt: 'da 3 golpes' },
 { id: 'moho', de: 'p', n: 'Moho', ropa: [1.5, 2.5, 1.15], pelo: [.7, 1.1, .6], todo: [.72, .98, .6], ojo: [.35, 1, .3], pide: ['presos', 2], txt: 'encierra a 2' },
 { id: 'helado', de: 'p', n: 'Cámara fría', ropa: [2, 2.7, 3.4], pelo: [1.1, 1.25, 1.5], todo: [.82, .98, 1.16], ojo: [.35, .75, 1], pide: ['ganapana', 1], txt: 'gana como Pana' },
 { id: 'directo', de: 'p', n: 'En directo', ropa: [3.6, .7, .6], pelo: [1.4, .45, .42], todo: [1.12, .62, .56], ojo: [1, .95, .85], pide: ['ganapana', 5], txt: 'gana 5 veces como Pana' }
];
const POR = new Map(LISTA.map(t => [t.id, t])), lee = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') } } catch { return d } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const hecho = lee('panas-logros', {}), puesto = lee('panas-trajes', { g: 'g0', p: 'p0' });
const tiene = t => !t.pide || (hecho[t.pide[0]] || 0) >= t.pide[1], vale = v => ({ g: POR.get(v?.g)?.de === 'g' ? v.g : 'g0', p: POR.get(v?.p)?.de === 'p' ? v.p : 'p0' });
for (const k of ['g', 'p']) if (!POR.has(puesto[k]) || !tiene(POR.get(puesto[k]))) puesto[k] = k + '0';
let mira = null; // el que se está mirando en la sala, aunque aún no se tenga
return { LISTA, vale, get puesto() { return { ...puesto } }, get hecho() { return { ...hecho } },
 suma(que, n = 1) { const antes = LISTA.filter(tiene).length; hecho[que] = (hecho[que] || 0) + n; guarda('panas-logros', hecho); return LISTA.filter(tiene).length > antes ? LISTA.filter(t => t.pide?.[0] === que && t.pide[1] <= hecho[que] && t.pide[1] > hecho[que] - n) : [] }, // devuelve los que se acaban de ganar
 de: (v, rol) => { const t = POR.get(v?.[rol === 'pana' ? 'p' : 'g']); return t && t.pide ? t : undefined },
 ve(de) { const t = mira && POR.get(mira)?.de === de ? POR.get(mira) : POR.get(puesto[de]); return { ...t, tiene: tiene(t), van: t.pide ? Math.min(t.pide[1], hecho[t.pide[0]] || 0) : 0 } },
 pasa(de, n) { const l = LISTA.filter(t => t.de === de), i = l.findIndex(t => t.id === this.ve(de).id), t = l[(i + n + l.length) % l.length]; mira = t.id; if (tiene(t)) { puesto[de] = t.id; guarda('panas-trajes', puesto) } return tiene(t) } };
})();
