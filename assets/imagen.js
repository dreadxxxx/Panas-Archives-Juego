/* ===== LA IMAGEN =====
 Lo que convierte la escena 3D en lo que se ve. La escena se pinta con luz de verdad (sin recortar) en una textura y luego:
 oclusión ambiental, luz volumétrica con niebla de ruido, resplandor, desenfoque de movimiento y etalonaje.
 También salen de aquí el mapa de normales, el de rugosidad, la luz de entorno (HDRI hecha por código), el espejo del
 suelo y las partículas. En calidad baja solo queda el etalonaje. Lo usa O3D (index.html). */
window.IMAGEN = {
/* mapa de detalle que se repite: rg = normal, b = rugosidad, a = hueco (oclusión). Todo sale de ruido */
detalle(N = 256) {
 const alto = new Float32Array(N * N), rug = new Float32Array(N * N), semilla = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v) };
 const ruido = (x, y, p, s) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i, j) => semilla((xi + i + p) % p, (yi + j + p) % p, s); return (h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b };
 const fbm = (x, y, p, s, o) => { let v = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { v += ruido(x * p, y * p, p, s + i) * a; t += a; a *= .5; p *= 2 } return v / t };
 for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = i / N, y = j / N, dx = (fbm(x, y, 4, 9, 3) - .5) * .09, dy = (fbm(x, y, 4, 19, 3) - .5) * .09, X = (x + dx + 1) % 1, Y = (y + dy + 1) % 1;
  const donde = Math.max(0, Math.min(1, (fbm(x, y, 3, 61, 2) - .56) * 9)), grieta = Math.abs(fbm(X, Y, 3, 41, 3) - .5) + 1 - donde, fina = Math.abs(fbm(X, Y, 7, 51, 2) - .5) + 1 - donde, poro = Math.max(0, ruido(x * 64, y * 64, 64, 5) - .8) * 5, bulto = fbm(x, y, 6, 1, 4), grano = ruido(x * 100, y * 100, 100, 3);
  alto[j * N + i] = bulto * .9 + grano * .09 - poro * .28 - Math.max(0, 1 - grieta * 70) * .3 - Math.max(0, 1 - fina * 80) * .12;
  rug[j * N + i] = .5 + (fbm(x, y, 5, 71, 4) - .5) * 1.5 + poro * .2;
 }
 const d = new Uint8Array(N * N * 4), en = (a, i, j) => a[((j + N) % N) * N + (i + N) % N];
 for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const nx = (en(alto, i - 1, j) - en(alto, i + 1, j)) * 3, ny = (en(alto, i, j - 1) - en(alto, i, j + 1)) * 3, l = Math.hypot(nx, ny, 1), o = (j * N + i) * 4, c = en(alto, i, j);
  const hueco = Math.max(0, (en(alto, i - 5, j) + en(alto, i + 5, j) + en(alto, i, j - 5) + en(alto, i, j + 5)) / 4 - c);
  d[o] = (nx / l * .5 + .5) * 255; d[o + 1] = (ny / l * .5 + .5) * 255; d[o + 2] = Math.max(0, Math.min(1, en(rug, i, j))) * 255; d[o + 3] = Math.max(0, 1 - hueco * 3.2) * 255;
 }
 return { N, d };
},
/* luz de entorno en todo el rango (HDRI), con sus niveles borrosos: un sótano a oscuras, una bombilla cálida, una rendija fría y un piloto rojo */
entorno(W = 128, H = 64) {
 const niveles = [], foco = (d, az, el, ancho) => { const v = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)], c = d[0] * v[0] + d[1] * v[1] + d[2] * v[2]; return Math.exp((c - 1) / ancho) };
 const luz = d => { const s = Math.max(0, d[1]), b = Math.max(0, -d[1]), a = Math.atan2(d[0], d[2]), v = .8 + .4 * Math.sin(a * 3 + 1) * Math.sin(d[1] * 5), c = foco(d, .5, 1.15, .004) * 26 + foco(d, .5, 1.1, .05) * 1.1, f = foco(d, -2.2, .25, .006) * 5 + foco(d, -2.2, .25, .06) * .32, r = foco(d, 2.7, .3, .003) * 2.2; return [.026 * v + s * .02 + b * .016 + c + f * .45 + r, .027 * v + s * .017 + b * .012 + c * .8 + f * .75 + r * .08, .03 * v + s * .014 + b * .009 + c * .5 + f + r * .05] };
 let a = new Float32Array(W * H * 4); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const el = (.5 - (j + .5) / H) * Math.PI, az = ((i + .5) / W * 2 - 1) * Math.PI, c = luz([Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)]); a.set([...c, 1], (j * W + i) * 4) }
 let w = W, h = H; for (;;) { niveles.push([w, h, a]); if (w === 1 && h === 1) break; const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), b = new Float32Array(w2 * h2 * 4);
  for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) for (let c = 0; c < 4; c++) { let v = 0, n = 0; for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) { const q = Math.min(h - 1, Math.max(0, j * 2 + y)) * w + (i * 2 + x + w) % w, p = x < 0 || x > 1 ? y < 0 || y > 1 ? .35 : .6 : 1; v += a[q * 4 + c] * p; n += p } b[(j * w2 + i) * 4 + c] = v / n }
  a = b; w = w2; h = h2 }
 return niveles;
},

crear(gl, lienzo, malla0) {
 let ligero = !!gl.getExtension('EXT_color_buffer_float'); if (!ligero && !gl.getExtension('EXT_color_buffer_half_float')) return null; // algunos iPhone solo tienen el segundo. Sin esto no hay luz sin recortar: el juego se queda como estaba
 gl.getExtension('OES_texture_float_linear');
 const VERT = `#version 300 es
precision highp float; out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
 const COMUN = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o;
uniform sampler2D color, hondo, medio; uniform mat4 INV, VPA, VP; uniform vec3 ojo; uniform vec2 px; uniform float t;
vec3 sitio(vec2 q){ vec4 p=INV*vec4(q*2.-1.,texture(hondo,q).r*2.-1.,1.); return p.xyz/p.w; }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ruido(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
 /* media resolución: rgb = luz que se queda en el aire, a = oclusión */
 const AIRE = COMUN + `
uniform highp sampler2DShadow sm; uniform mat4 VPL; uniform vec4 lz[5]; uniform vec3 lc[5]; uniform vec4 eje; uniform vec4 bruma; uniform vec3 fDir; uniform vec2 cono; uniform float torcha, radio; uniform highp sampler2DShadow sm2; uniform mat4 VPT; uniform vec4 mano; uniform vec3 manoD;
void main(){
 vec3 P=sitio(uv), V=P-ojo; float L=length(V); V/=L; float g=ign(gl_FragCoord.xy+fract(t*7.)*61.);
 // oclusión ambiental: cuánto tapan los rincones de alrededor
 vec3 N=normalize(cross(dFdx(P),dFdy(P))); if(dot(N,V)>0.) N=-N; float tapado=0.; float R=radio*min(1.,L*.6);
 for(int i=0;i<9;i++){ float a=(float(i)+g)*2.39996, z=1.-(float(i)+.5)/9.*.92; vec3 d=vec3(cos(a)*sqrt(1.-z*z),sin(a)*sqrt(1.-z*z),z); vec3 u=normalize(abs(N.y)<.9?cross(N,vec3(0.,1.,0.)):cross(N,vec3(1.,0.,0.))), w=cross(N,u);
  vec3 q=P+N*.015*(1.+L*.3)+(u*d.x+w*d.y+N*d.z)*R*(.25+.75*fract(g+float(i)*.618)); vec4 c=VP*vec4(q,1.); if(c.w<.02) continue; vec2 s=c.xy/c.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) continue;
  float real=length(sitio(s)-ojo), mio=length(q-ojo); tapado+=step(real+.012+L*.002,mio)*smoothstep(R*2.2,R*.4,mio-real); }
 float roce=0.; for(int i=0;i<5;i++){ float a=(float(i)+g)*2.39996; vec3 u=normalize(abs(N.y)<.9?cross(N,vec3(0.,1.,0.)):cross(N,vec3(1.,0.,0.))), w=cross(N,u), q=P+N*(.012+L*.002)+(u*cos(a)+w*sin(a))*.055*(.4+.6*fract(g+float(i)*.618))+N*.02; vec4 c=VP*vec4(q,1.); if(c.w<.02) continue; vec2 s=c.xy/c.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) continue; float real=length(sitio(s)-ojo), mio=length(q-ojo); roce+=step(real+.006+L*.0015,mio)*smoothstep(.22,.03,mio-real); } // y lo que se toca de verdad: una sombra corta y prieta
 float ao=pow(clamp(1.-tapado/9.*1.25,0.,1.),1.35)*(1.-.62*roce/5.*smoothstep(7.,2.,L));
 // luz volumétrica: se anda por el rayo sumando la niebla que está iluminada
 vec3 luz=vec3(0.); float tope=min(L,13.); const int PASOS=15; float dp=tope/float(PASOS);
 for(int i=0;i<PASOS;i++){ vec3 q=ojo+V*dp*(float(i)+g);
  float n=ruido(q*vec3(1.1,1.7,1.1)+vec3(t*.13,-t*.06,t*.09))*.65+ruido(q*2.9+vec3(-t*.21,t*.05,t*.17))*.35; float den=bruma.x*(.18+1.75*n*n)*(.55+bruma.y*exp(-max(q.y,0.)*1.7));
  vec3 a=vec3(0.); for(int k=0;k<5;k++){ vec3 l=lz[k].xyz-q; float d2=dot(l,l), f=lz[k].w/(1.+d2*.9);
   if(k==0&&eje.w>.5){ f*=smoothstep(0.,.34,dot(-l/sqrt(d2),eje.xyz)); vec4 s=VPL*vec4(q,1.); if(s.w>0.){ vec3 c=s.xyz/s.w*.5+.5; if(c.x>.002&&c.x<.998&&c.y>.002&&c.y<.998&&c.z<1.) f*=texture(sm,vec3(c.xy,c.z-.0006)); } f*=1.7; }
   a+=lc[k]*f; }
  if(mano.w>.5&&torcha>0.){ vec3 l=q-mano.xyz; float s=length(l), f=smoothstep(cono.x-.04,cono.y,dot(l/s,manoD)); if(f>0.){ vec4 k=VPT*vec4(q,1.); if(k.w>.1){ vec3 c=k.xyz/k.w*.5+.5; if(c.x>.002&&c.x<.998&&c.y>.002&&c.y<.998&&c.z<1.) f*=texture(sm2,vec3(c.xy,c.z-.0008)); } a+=vec3(1.,.93,.78)*torcha*2.5*f*smoothstep(.15,2.2,s)/(1.+s*s*.3); } } // el haz sale de la mano, y los muebles lo cortan
  else if(torcha>0.){ float s=dp*(float(i)+g); a+=vec3(1.,.93,.78)*torcha*2.6*smoothstep(cono.x-.04,cono.y,dot(V,fDir))/(1.+s*s*.35); }
  luz+=a*den*dp; }
 o=vec4(luz*bruma.z,ao); }`;
 /* a pantalla */
 const FINAL = COMUN + `
uniform float nivel, mueve, expo, sat, resplandor; uniform vec3 sombras, luces; uniform float suma, cctv, pelicula; uniform sampler2D adap;
vec3 agx(vec3 v){ // la curva de AgX: los tonos fuertes se aclaran sin quemarse de color
 v=mat3(.842479062,.0423282423,.0423756950,.0784335955,.878468636,.0784336050,.0792237451,.0791661274,.879142974)*v; v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);
 vec3 x2=v*v, x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
 v=mat3(1.19687901,-.0528968518,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297,-.0989611769,1.15107367)*v; float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.18)); v=l+(v-l)*1.12; return pow(max(v,0.),vec3(2.2)); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
 vec2 c=uv-.5; float r2=dot(c,c); vec3 col;
 if(nivel>.5){
  vec2 v=vec2(0.); if(mueve>0.){ vec3 P=sitio(uv); vec4 a=VPA*vec4(P,1.); if(a.w>.05){ v=(uv-(a.xy/a.w*.5+.5))*mueve; float l=length(v); v*=min(1.,.045/max(l,1e-5)); } }
  float g=ign(gl_FragCoord.xy)-.5; vec2 ab=c*r2*.007; col=vec3(0.);
  for(int i=0;i<7;i++){ vec2 q=clamp(uv+v*((float(i)+g)/6.-.5),.001,.999); col+=vec3(textureLod(color,q+ab,0.).r,textureLod(color,q,0.).g,textureLod(color,q-ab,0.).b); } col/=7.;
  // el aire y la oclusión vienen a media resolución: se alisan sin pasarse de los bordes
  float d0=length(sitio(uv)-ojo), tw=0.; vec4 m=vec4(0.); for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ vec2 q=uv+(vec2(x,y)-.5)*px*2.; float d=length(sitio(q)-ojo), w=1./(.02+abs(d-d0)*3./(1.+d0*.2)); m+=texture(medio,q)*w; tw+=w; } m/=tw;
  float lum=dot(col,vec3(.3,.6,.1)); col=col*mix(m.a,1.,smoothstep(.6,3.,lum)*.7)+m.rgb;
  vec3 b=textureLod(color,uv,2.5).rgb*.35+textureLod(color,uv,4.).rgb*.35+textureLod(color,uv,5.6).rgb*.3; col+=max(b-.12,0.)*resplandor;
 } else col=textureLod(color,uv,0.).rgb;
 // etalonaje: sombras frías, luces cálidas, poco color y negros de verdad
 if(nivel>.5&&pelicula>.5) col*=texture(adap,vec2(.5)).r; col=pelicula>.5?agx(col*expo*1.5):aces(col*expo); float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,sat); col*=mix(sombras,luces,smoothstep(.0,.55,l)); col=mix(col,col*col*(3.-2.*col),.28);
 col=pow(max(col,0.),vec3(1./2.2)); col*=1.-r2*.55; col+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*suma;
 if(cctv>.5){ col=mix(col,vec3(.11,.227,.165),.133); col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.15)*vec3(.824,.957,.855); col=1.-(1.-col)*vec3(.969,.929,.953); } // el verde de las cámaras, en el móvil
 o=vec4(col,1.); }`;
 /* partículas: ceniza y polvo que caen alrededor de quien mira, encendidos por las luces que tengan cerca */
 const PV = `#version 300 es
precision highp float; uniform mat4 VP; uniform vec3 ojo, der, arr, fDir; uniform vec4 lz[5]; uniform vec3 lc[5]; uniform vec2 cono; uniform float t, alto, torcha, ceniza; out vec3 c; out vec2 q; flat out float giro;
float h(float n){ return fract(sin(n*91.3458)*47453.5453); }
void main(){ float s=float(gl_InstanceID)+1.; vec3 b=vec3(h(s),h(s+.37),h(s+.71)); float g=h(s+.13); bool co=g<ceniza; float cae=co?.09+.1*h(s+.5):.012+.02*h(s+.5);
 vec3 p; float R=9.; p.x=b.x*R+sin(t*(.25+g*.5)+s)*.22+t*.05; p.z=b.z*R+cos(t*(.2+g*.4)+s*1.7)*.22+t*.03; p.xz=mod(p.xz-ojo.xz+R*.5,R)-R*.5+ojo.xz; p.y=fract(b.y-t*cae/alto)*alto;
 float d=length(p-ojo), m=co?.0045+.0075*h(s+.9):.0018+.0022*h(s+.9); vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q=e; giro=co?t*(1.+g*3.)+s:0.;
 vec3 luz=vec3(.0); for(int i=0;i<5;i++){ vec3 l=lz[i].xyz-p; luz+=lc[i]*lz[i].w/(1.+dot(l,l)*1.3); } luz+=vec3(1.,.93,.78)*torcha*7.*smoothstep(cono.x-.02,cono.y,dot((p-ojo)/d,fDir))/(1.+d*d*.2);
 c=luz*(co?.5:.75)*smoothstep(.25,.7,d)*smoothstep(4.5,3.,d); gl_Position=VP*vec4(p+(der*e.x+arr*e.y)*m,1.); }`;
 const PF = `#version 300 es
precision highp float; in vec3 c; in vec2 q; flat in float giro; out vec4 o; void main(){ vec2 p=q; if(giro!=0.){ float a=giro; p=mat2(cos(a),-sin(a),sin(a),cos(a))*q; p.y*=1.+1.4*abs(sin(giro*.7)); } float k=smoothstep(1.,.35,length(p)); o=vec4(c*k,0.); }`;
 const programa = (v, f, nombres) => { const h = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); return q }, p = gl.createProgram(); gl.attachShader(p, h(gl.VERTEX_SHADER, v)); gl.attachShader(p, h(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (const n of nombres) u[n] = gl.getUniformLocation(p, /^(lz|lc)$/.test(n) ? n + '[0]' : n); return { p, u } };
 const comunes = ['color', 'hondo', 'medio', 'INV', 'VPA', 'VP', 'ojo', 'px', 't'], luces5 = ['lz', 'lc', 'fDir', 'cono', 'torcha'];
 const aire = programa(VERT, AIRE, [...comunes, ...luces5, 'sm', 'VPL', 'eje', 'bruma', 'radio', 'sm2', 'VPT', 'mano', 'manoD']), final = programa(VERT, FINAL, [...comunes, 'nivel', 'mueve', 'expo', 'sat', 'resplandor', 'sombras', 'luces', 'suma', 'cctv', 'pelicula', 'adap']), polvo = programa(PV, PF, ['VP', 'ojo', 'der', 'arr', ...luces5, 't', 'alto', 'ceniza']);
 /* la pupila: cuánta luz hay en el centro de lo que se mira, y se tarda un par de segundos en hacerse a ella. Poco: lo oscuro sigue oscuro */
 const mide = programa(VERT, `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D color; void main(){ float s=0., n=0.; for(int y=0;y<5;y++) for(int x=0;x<5;x++){ vec2 p=(vec2(x,y)+.5)/5., c=p-.5; float w=exp(-dot(c,c)*7.); s+=w*dot(min(textureLod(color,p,5.).rgb,vec3(3.)),vec3(.3,.6,.1)); n+=w; } o=vec4(clamp(pow(.085/(s/n+.012),.34),.72,1.42)); }`, ['color']);
 let ADAP = null, tAdap = -1; const pupila = t => { const nueva = !ADAP; if (nueva) { const x = tex(10, 0, 0, gl.RGBA16F, 1, 1, gl.NEAREST), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); ADAP = { x, f } } const dt = t - tAdap, a = nueva || dt < 0 || dt > 1 ? 1 : 1 - Math.exp(-dt * 1.5); tAdap = t;
  gl.bindFramebuffer(gl.FRAMEBUFFER, ADAP.f); gl.viewport(0, 0, 1, 1); gl.useProgram(mide.p); gl.uniform1i(mide.u.color, U.color); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, a); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); ata(10, malla0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); ata(10, ADAP.x) };
 const vacio = gl.createVertexArray(), U = { color: 6, hondo: 7, medio: 8, espejo: 5 };
 const tex = (unidad, fmt, tipo, dentro, w, h, filtro, niveles) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, niveles || 1, dentro, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, niveles > 1 ? gl.LINEAR_MIPMAP_LINEAR : filtro], [gl.TEXTURE_MAG_FILTER, filtro], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.activeTexture(gl.TEXTURE0); return x };
 let T = null; const mips = (w, h) => Math.floor(Math.log2(Math.max(w, h))) + 1;
 const montar = (...a) => { try { return monta(...a) } catch (e) { if (!ligero) throw e; ligero = false; T = null; return monta(...a) } }; // si no admite el formato pequeño, el de siempre
 function monta(w, h, nivel, justo) {
  if (T && T.w === w && T.h === h && T.nivel === nivel && T.justo === justo) return T;
  if (T) { for (const x of T.tx) gl.deleteTexture(x); for (const x of T.fb) gl.deleteFramebuffer(x); for (const x of T.rb) gl.deleteRenderbuffer(x) }
  T = { w, h, nivel, justo, tx: [], fb: [], rb: [], antes: null }; const fb = (c, d) => { const f = gl.createFramebuffer(); T.fb.push(f); gl.bindFramebuffer(gl.FRAMEBUFFER, f); c(); d?.(); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('framebuffer incompleto'); return f };
  const pon = (x, donde = gl.COLOR_ATTACHMENT0) => { T.tx.push(x); gl.framebufferTexture2D(gl.FRAMEBUFFER, donde, gl.TEXTURE_2D, x, 0); return x }, rb = (fmt, w, h, m, donde) => { const x = gl.createRenderbuffer(); T.rb.push(x); gl.bindRenderbuffer(gl.RENDERBUFFER, x); m ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, m, fmt, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, donde, gl.RENDERBUFFER, x) };
  T.limpio = fb(() => { T.color = pon(tex(U.color, gl.RGBA, gl.HALF_FLOAT, MOVIL && !nivel && ligero ? gl.R11F_G11F_B10F : gl.RGBA16F /* la mitad de memoria que mover */, w, h, gl.LINEAR, nivel ? 7 : 1)); T.hondo = pon(tex(U.hondo, 0, 0, gl.DEPTH_COMPONENT24, w, h, gl.NEAREST), gl.DEPTH_ATTACHMENT) });
  T.otra = () => fb(() => pon(tex(U.medio, gl.RGBA, gl.HALF_FLOAT, MOVIL && ligero ? gl.R11F_G11F_B10F : gl.RGBA16F, w, h, gl.NEAREST)), () => pon(tex(U.medio, 0, 0, gl.DEPTH_COMPONENT24, w, h, gl.NEAREST), gl.DEPTH_ATTACHMENT));
  const m = nivel ? Math.min(justo ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)) : 0; T.escena = m ? fb(() => rb(gl.RGBA16F, w, h, m, gl.COLOR_ATTACHMENT0), () => rb(gl.DEPTH_COMPONENT24, w, h, m, gl.DEPTH_ATTACHMENT)) : T.limpio;
  if (nivel) { T.w2 = w >> (justo ? 2 : 1); T.h2 = h >> (justo ? 2 : 1); T.aire = fb(() => { T.medio = pon(tex(U.medio, 0, 0, gl.RGBA16F, T.w2, T.h2, gl.LINEAR)) }); T.espejo = fb(() => { T.reflejo = pon(tex(U.espejo, 0, 0, gl.RGBA16F, T.w2, T.h2, gl.LINEAR, 5)) }, () => rb(gl.DEPTH_COMPONENT24, T.w2, T.h2, 0, gl.DEPTH_ATTACHMENT)) }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return T;
 }
 const inversa = m => { const r = new Float32Array(16), a = m, b = []; const s = (i, j) => a[i] * a[j]; const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = a, b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32, d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
  r.set([a11 * b11 - a12 * b10 + a13 * b09, a02 * b10 - a01 * b11 - a03 * b09, a31 * b05 - a32 * b04 + a33 * b03, a22 * b04 - a21 * b05 - a23 * b03, a12 * b08 - a10 * b11 - a13 * b07, a00 * b11 - a02 * b08 + a03 * b07, a32 * b02 - a30 * b05 - a33 * b01, a20 * b05 - a22 * b02 + a23 * b01, a10 * b10 - a11 * b08 + a13 * b06, a01 * b08 - a00 * b10 - a03 * b06, a30 * b04 - a31 * b02 + a33 * b00, a21 * b02 - a20 * b04 - a23 * b00, a11 * b07 - a10 * b09 - a12 * b06, a00 * b09 - a01 * b07 + a02 * b06, a31 * b01 - a30 * b03 - a32 * b00, a20 * b03 - a21 * b01 + a22 * b00].map(v => v * d)); return r };
 const ata = (unidad, x) => { gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, x); gl.activeTexture(gl.TEXTURE0) };
 return {
  U, destino: null, get T() { return T },
  inicio(nivel, justo = false) { montar(lienzo.width, lienzo.height, nivel, justo); this.destino = T.escena; ata(U.color, malla0); /* en calidad baja se dibuja en esa misma textura: si sigue puesta, no sale nada */ gl.bindFramebuffer(gl.FRAMEBUFFER, T.escena); gl.viewport(0, 0, T.w, T.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT) },
  /* lo que no se mueve, guardado con su profundidad: `clave` dice si sigue valiendo. Solo en calidad baja, sin suavizado */
  copia(de, a) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, de); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, a); gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, this.destino) },
  guarda(clave) { if (T.nivel) return; if (!T.quieta) T.quieta = T.otra(); this.copia(this.destino, T.quieta); T.clave = clave },
  recupera(clave) { if (T.nivel || !T.quieta || T.clave !== clave) return false; this.copia(T.quieta, this.destino); return true },
  /* el mundo del revés, para los charcos: `pinta` dibuja la escena con la cámara reflejada */
  reflejar(pinta) { if (!T.nivel) return; ata(U.espejo, malla0); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, T.espejo); gl.viewport(0, 0, T.w2, T.h2); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pinta(); ata(U.espejo, T.reflejo); gl.activeTexture(gl.TEXTURE0 + U.espejo); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, this.destino); gl.viewport(0, 0, T.w, T.h) },
  particulas(e, cuantas) {
   const { p, u } = polvo, v = e.VP; gl.useProgram(p); gl.bindVertexArray(vacio); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
   const n = (a, b, c) => { const l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l] }; gl.uniformMatrix4fv(u.VP, false, v); gl.uniform3fv(u.ojo, e.ojo); gl.uniform3fv(u.der, n(v[0], v[4], v[8])); gl.uniform3fv(u.arr, n(v[1], v[5], v[9])); this.luces(u, e); gl.uniform1f(u.t, e.t); gl.uniform1f(u.alto, e.alto || 3.3); gl.uniform1f(u.ceniza, e.ceniza ?? .3);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, cuantas); gl.depthMask(true); gl.disable(gl.BLEND); gl.useProgram(e.P);
  },
  luces(u, e) { gl.uniform4fv(u.lz, e.lz); gl.uniform3fv(u.lc, e.lc); gl.uniform3fv(u.fDir, e.fDir || [0, 1, 0]); gl.uniform2fv(u.cono, e.cono || [.98, .998]); gl.uniform1f(u.torcha, e.torcha || 0) },
  /* e: VP, ojo, t, sitio (nombre del lugar, para no desenfocar al cambiar), lz, lc, fDir, cono, torcha, VPL, eje, bruma [densidad, a ras de suelo, fuerza], radio, expo, sat, sombras, luces, resplandor, mueve, P */
  fin(e) {
   const N = T.nivel; if (N) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.escena); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.limpio); gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST) }
   if (!N && MOVIL) gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); // la profundidad ya no hace falta: que el móvil no la guarde
   gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vacio); ata(U.color, T.color); ata(U.hondo, T.hondo); if (N) { gl.activeTexture(gl.TEXTURE0 + U.color); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0) }
   const INV = inversa(e.VP), a = T.antes, sigue = a && a.sitio === e.sitio && e.t - a.t < .2 && e.t >= a.t && Math.hypot(...a.ojo.map((v, i) => v - e.ojo[i])) < 1.5, comun = u => { gl.uniform1i(u.color, U.color); gl.uniform1i(u.hondo, U.hondo); gl.uniform1i(u.medio, U.medio); gl.uniformMatrix4fv(u.INV, false, INV); gl.uniformMatrix4fv(u.VP, false, e.VP); gl.uniformMatrix4fv(u.VPA, false, sigue ? a.VP : e.VP); gl.uniform3fv(u.ojo, e.ojo); gl.uniform1f(u.t, e.t % 1000) };
   if (N) {
    const { p, u } = aire; ata(U.medio, malla0); gl.useProgram(p); comun(u); gl.uniform2f(u.px, 1 / T.w2, 1 / T.h2); this.luces(u, e); gl.uniform1i(u.sm, 2); gl.uniform1i(u.sm2, 9); gl.uniform4fv(u.mano, e.mano ? [...e.mano.p, 1] : [0, 0, 0, 0]); if (e.mano) { gl.uniform3fv(u.manoD, e.mano.e); gl.uniformMatrix4fv(u.VPT, false, e.mano.VPT); } gl.uniformMatrix4fv(u.VPL, false, e.VPL || e.VP); gl.uniform4fv(u.eje, e.eje || [0, -1, 0, 0]); gl.uniform4fv(u.bruma, [...(e.bruma || [.05, 1.2, 1]), 0]); gl.uniform1f(u.radio, e.radio || .5);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.aire); gl.viewport(0, 0, T.w2, T.h2); gl.drawArrays(gl.TRIANGLES, 0, 3); ata(U.medio, T.medio);
   }
   if (N && e.pelicula) pupila(e.t);
   { const { p, u } = final; gl.useProgram(p); gl.uniform1i(u.adap, 10); gl.uniform1f(u.pelicula, e.pelicula || 0); comun(u); gl.uniform2f(u.px, 1 / T.w, 1 / T.h); gl.uniform1f(u.nivel, N); gl.uniform1f(u.mueve, sigue ? e.mueve ?? .7 : 0); gl.uniform1f(u.expo, e.expo || .8); gl.uniform1f(u.sat, e.sat ?? .8); gl.uniform1f(u.resplandor, e.resplandor ?? .5); gl.uniform3fv(u.sombras, e.sombras || [.82, 1, 1.08]); gl.uniform3fv(u.luces, e.luces || [1.06, 1, .9]); gl.uniform1f(u.suma, MOVIL ? 0 : e.grano ?? .02); gl.uniform1f(u.cctv, e.cctv || 0);
     gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, T.w, T.h); gl.drawArrays(gl.TRIANGLES, 0, 3) }
   T.antes = { VP: new Float32Array(e.VP), ojo: [...e.ojo], t: e.t, sitio: e.sitio }; this.destino = null; gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.useProgram(e.P);
  }
 };
}
};
