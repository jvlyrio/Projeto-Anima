/* Molduras e bordas Forjadas do Ânima. Uso: ver COMANDO.txt */
(()=>{const BASE_WGSL=`struct U{r:vec4f,c1:vec4f,c2:vec4f,c3:vec4f,q:vec4f,m:vec4f};// r: resolução xy, tempo, forma (0 roda, 1 card) · q: meio-lado do quadro em unidades xy, meia abertura do card zw · m: inclinação xy, semente, força
@group(0) @binding(0) var<uniform> u:U;
const PI=3.14159265;const TAU=6.2831853;const NADA=-9.;const RC=.15;
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn sm(a:f32,b:f32,x:f32)->f32{let t=sat((x-a)/(b-a));return t*t*(3.-2.*t);}
fn h1(n:f32)->f32{var p=fract(n*.1031);p*=p+33.33;p*=p+p;return fract(p);}
fn h2(p:vec2f)->f32{var q=fract(vec3f(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
fn h22(p:vec2f)->vec2f{return vec2f(h2(p),h2(p+vec2f(37.7,11.3)));}
fn ns(p:vec2f)->f32{let i=floor(p);let f=fract(p);let s=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2f(1.,0.)),s.x),mix(h2(i+vec2f(0.,1.)),h2(i+vec2f(1.,1.)),s.x),s.y);}
fn fbm(p0:vec2f)->f32{var p=p0;var a=.5;var r=0.;for(var i=0;i<4;i++){r+=a*ns(p);p=mat2x2f(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
fn gira(v:vec2f,a:f32)->vec2f{let c=cos(a);let s=sin(a);return vec2f(c*v.x-s*v.y,s*v.x+c*v.y);}
/* fita: s = distância pelo aro a partir do topo (para a direita positivo), d = distância para fora da abertura, z = comprimento total, w = lado */
struct Fi{s:f32,d:f32,L:f32,n:vec2f};
fn fita(p:vec2f)->Fi{if(u.r.w<.5){let l=max(length(p),1e-4);return Fi(atan2(p.x,-p.y)*1.11,l-1.,TAU*1.11,p/l);}
 let a=u.q.z;let b=u.q.w;let g=sign(p+vec2f(1e-6));let q=abs(p);let k=q-vec2f(a-RC,b-RC);let r2=RC+.11;let Q=(a-RC)+PI*.5*r2+(b-RC);var s:f32;var n:vec2f;
 if(k.x>0.&&k.y>0.){let l=max(length(k),1e-4);n=k/l;s=(a-RC)+atan2(k.x,k.y)*r2;}else if(k.x>k.y){n=vec2f(1.,0.);s=(a-RC)+PI*.5*r2+(b-RC-q.y);}else{n=vec2f(0.,1.);s=q.x;}
 let d=length(max(k,vec2f(0.)))+min(max(k.x,k.y),0.)-RC;if(g.y>0.){s=2.*Q-s;}return Fi(s*g.x,d,4.*Q,n*g);}
/* topo e base em coordenadas próprias: x para a direita, y para fora */
fn topoY()->f32{return select(1.,u.q.w,u.r.w>.5);}
fn ladoX()->f32{return select(1.,u.q.z,u.r.w>.5);}
fn noTopo(p:vec2f)->vec2f{return vec2f(p.x,-p.y-topoY());}
fn naBase(p:vec2f)->vec2f{return vec2f(p.x,p.y-topoY());}
fn noLado(p:vec2f)->vec2f{return vec2f(p.y,abs(p.x)-ladoX());}
/* formas 2D (negativo = dentro) */
fn cx(p:vec2f,b:vec2f)->f32{let d=abs(p)-b;return length(max(d,vec2f(0.)))+min(max(d.x,d.y),0.);}
fn los(p:vec2f,b:vec2f)->f32{let q=abs(p);let h=clamp((b.x*(b.x-2.*q.x)-b.y*(b.y-2.*q.y))/dot(b,b),-1.,1.);let d=length(q-.5*b*vec2f(1.-h,1.+h));return d*sign(q.x*b.y+q.y*b.x-b.x*b.y);}
fn seg(p:vec2f,a:vec2f,b:vec2f)->vec2f{let e=b-a;let h=sat(dot(p-a,e)/dot(e,e));return vec2f(length(p-a-e*h),h);}
fn poli(p:vec2f,n:f32,r:f32)->f32{let a=atan2(p.x,p.y);let k=TAU/n;return cos(floor(.5+a/k)*k-a)*length(p)-r;}
fn estr(p0:vec2f,n:f32,r:f32,m:f32)->f32{let an=PI/n;let en=PI/m;let acs=vec2f(cos(an),sin(an));let ecs=vec2f(cos(en),sin(en));let t=atan2(p0.x,p0.y);let bn=(t-2.*an*floor(t/(2.*an)))-an;var p=length(p0)*vec2f(cos(bn),abs(sin(bn)));p-=r*acs;p+=ecs*clamp(-dot(p,ecs),0.,r*acs.y/ecs.y);return length(p)*sign(p.x);}
/* lâmina/pena/chama: base a, ponta b, largura w, curva c. devolve (distância, 0 a 1 pelo comprimento, lado) */
fn fol(p:vec2f,a:vec2f,b:vec2f,w:f32,c:f32,pt:f32)->vec3f{let e=b-a;let L=length(e);let x=e/L;let v=p-a;var k=dot(v,x)/L;var y=dot(v,vec2f(-x.y,x.x))-c*L*4.*k*(1.-k);let kk=sat(k);let ww=w*pow(1.-kk,pt)*sm(-.06,.16,k);return vec3f(max(abs(y)-ww,max(-k,k-1.)*L),kk,y/max(ww,1e-3));}
/* perfis: chanfro e abaulado */
fn cha(s:f32,w:f32,h:f32)->f32{return select(h*sat(-s/w),NADA,s>0.);}
fn arr(s:f32,w:f32,h:f32)->f32{let k=1.-sat(-s/w);return select(h*sqrt(max(1.-k*k,0.)),NADA,s>0.);}
/* peça: altura, material, luz própria, desgaste */
struct M{h:f32,m:f32,e:f32,g:f32};
/* materiais: 0 aço escuro · 1 prata · 2 ouro · 3 pedra · 4 gema cor 1 · 5 osso · 6 carvão · 7 esmalte cor 2 · 8 luz pura · 9 obsidiana · 10 cristal cor 1 · 11 cristal cor 3 */
fn sobe(a:M,b:M)->M{if(b.h>a.h){return b;}return a;}
/* pedra lapidada em losango alto: mesa no centro e facetas */
fn gemaH(p:vec2f,b:vec2f,h:f32)->f32{let s=los(p,b);if(s>0.){return NADA;}let q=p/b;let k=abs(q.x)+abs(q.y);let a=max(abs(q.x)*1.25,abs(q.y)*1.25);return h*min(min((1.-k)*2.1,1.),(1.05-a)*1.5+.25);}
fn gemaR(p:vec2f,r:f32,h:f32,n:f32)->f32{let s=poli(p,n,r);if(s>0.){return NADA;}let i=poli(gira(p,PI/n),n,r*.62);return h*min(min(-s/r*2.6,.62-i/r*.55),1.);}
/* engaste: gema com aro de metal em volta */
fn joia(p:vec2f,b:vec2f,z:f32,met:f32)->M{let s=los(p,b);var o=M(NADA,0.,0.,0.);let a=arr(abs(s-.018)-.026,.026,.05);if(a>NADA+1.){o=M(z+a,met,0.,0.);}let g=gemaH(p,b*.94,.11);if(g>NADA+1.){o=sobe(o,M(z+g-.015,4.,.35,0.));}return o;}
`,FORMAS_WGSL=`/* ===== peças dos temas ===== */
/* ASAS (ranqueada): penas-lâmina que saem do topo e correm pelo aro */
struct Pe{s:f32,k:f32,y:f32,i:f32};
fn asa(sx:f32,d:f32,ini:f32,n:f32,pas:f32,L0:f32,L1:f32,w:f32,cam:f32)->Pe{var r=Pe(9.,0.,0.,0.);let j0=floor((sx-ini)/pas);for(var j=j0+1.;j>=j0-4.;j-=1.){if(j<0.||j>=n){continue;}let k=j/(n-1.);let a=vec2f(ini+j*pas,cam);let an=mix(1.02,.30,pow(k,.8));let L=mix(L0,L1,k)*(1.+.10*sin(j*2.3));let f=fol(vec2f(sx,d),a,a+vec2f(cos(an),sin(an))*L,w*(1.-.25*k),-.07,.62);if(f.x<0.){return Pe(f.x,f.y,f.z,j);}if(f.x<r.s){r=Pe(f.x,f.y,f.z,j);}}return r;}
/* TORRE: corpo, ameias, janela */
fn torreS(l:vec2f,w:f32,h:f32)->f32{let c=cx(l-vec2f(0.,h*.5),vec2f(w,h*.5));let co=cx(l-vec2f(0.,h-.03),vec2f(w*1.28,.055));let am=max(cx(l-vec2f(0.,h+.05),vec2f(w*1.28,.045)),.030-abs(fract(l.x/(w*1.28)*1.25+.5)-.5)*w*2.05+.004);return min(min(c,co),am);}
fn janelaS(l:vec2f,w:f32,h:f32)->f32{return min(cx(l,vec2f(w,h)),length(l-vec2f(0.,h))-w);}
/* CHAMA esculpida: três línguas */
fn labar(p:vec2f,h:f32,w:f32,c:f32)->vec3f{let a=fol(p,vec2f(0.),vec2f(c*h*.8,h),w,.16*sign(c+.001),.8);let b=fol(p,vec2f(-w*.7,0.),vec2f(-w*.9+c*h*.5,h*.62),w*.7,-.14,.8);if(a.x<b.x){return a;}return b;}
/* CHIFRE curvo com anéis: p já espelhado (x para fora) */
fn chifre(p:vec2f,t:f32)->vec3f{var m=vec3f(9.,0.,0.);var a=vec2f(.17,.04);for(var i=1;i<=9;i++){let k=f32(i)/9.;let g=mix(.55,2.15,k);let b=vec2f(.17,.04)+t*vec2f(.50*sin(k*1.9)+.05*k,.62*k*k*.55+.36*k*(1.-.2*k));let s=seg(p,a,b);let kk=(f32(i-1)+s.y)/9.;let w=.085*t*pow(1.-kk,.75)+.002;let d=s.x-w;if(d<m.x){let e=b-a;let sd=(e.x*(p.y-a.y)-e.y*(p.x-a.x))/length(e);m=vec3f(d,kk,sd/w);}a=b;}return m;}
fn coroaS(l:vec2f)->f32{let b=cx(l-vec2f(0.,.055),vec2f(.175,.05));let x=abs(l.x);var s=b;for(var i=0;i<3;i++){let c=f32(i)*.0875*2.-.175;let q=vec2f(l.x-c,l.y-.09);let H=select(.15,.23,i==1);s=min(s,max(abs(q.x)-(.088)*(1.-q.y/H),-q.y));s=min(s,length(q-vec2f(0.,H+.012))-.024);}return s;}
fn espada(l:vec2f,L:f32,w:f32)->vec3f{/* ponta para +y */let la=max(max(abs(l.x)-w*sat((L-l.y)/(w*2.6)),-l.y),l.y-L);return vec3f(la,l.y/L,l.x/w);}
`;
const MIP_WGSL=`@group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var b:texture_2d<f32>;@group(0) @binding(2) var c:texture_2d<f32>;@group(0) @binding(3) var s:sampler;
struct O{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f};
@fragment fn mip(@builtin(position) q:vec4f)->O{let uv=q.xy*2./vec2f(textureDimensions(a));return O(textureSampleLevel(a,s,uv,0.),textureSampleLevel(b,s,uv,0.),textureSampleLevel(c,s,uv,0.));}`;
/* esculpe: altura -> normal, cor do material, sombra de contato e sombra da luz fixa. g0 cor+cobertura · g1 normal xy, rugosidade, metal · g2 sombra, altura, luz própria, material */
const ESCULPE_WGSL=`struct O{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f};
fn alt(p:vec2f)->f32{return max(relevo(p).h,-.02);}
struct Mt{c:vec3f,r:f32,m:f32};
fn mat_(m:f32,p:vec2f,f:Fi,g:f32)->Mt{let gr=fbm(p*7.+3.);let fi=ns(vec2f(f.s*8.,f.d*160.));let ma=ns(p*38.);var o=Mt(vec3f(.16,.18,.22),.42,1.);
 if(m<.5){o=Mt(mix(vec3f(.115,.125,.150),vec3f(.25,.27,.31),gr)*(.85+.25*fi),.40+.18*ma,1.);}else if(m<1.5){o=Mt(mix(vec3f(.56,.60,.68),vec3f(.86,.89,.95),gr)*(.88+.18*fi),.24+.14*ma,1.);}
 else if(m<2.5){o=Mt(mix(vec3f(.80,.50,.17),vec3f(1.,.78,.36),gr),.25+.14*ma,1.);}else if(m<3.5){o=Mt(mix(vec3f(.24,.235,.25),vec3f(.50,.485,.47),gr*.75+ma*.3),.88,0.);}
 else if(m<4.5){o=Mt(u.c1.rgb*.42,.05,2.);}else if(m<5.5){o=Mt(mix(vec3f(.80,.72,.58),vec3f(.38,.27,.19),sat(g*.9+gr*.35-.1)),.46,0.);}
 else if(m<6.5){o=Mt(mix(vec3f(.030,.026,.028),vec3f(.115,.095,.090),gr),.68,.35);}else if(m<7.5){o=Mt(u.c2.rgb*(.55+.6*gr),.20,.35);}else if(m<8.5){o=Mt(u.c1.rgb*.35,.5,0.);}
 else if(m<9.5){o=Mt(mix(vec3f(.020,.014,.026),vec3f(.085,.050,.095),gr),.10+.08*ma,.55);}else if(m<10.5){o=Mt(mix(u.c1.rgb*.30,u.c1.rgb*.62,gr),.06,2.);}else if(m<11.5){o=Mt(mix(u.c3.rgb*.40,u.c3.rgb*.8,gr),.06,2.);}
 else if(m<12.5){o=Mt(mix(vec3f(.045,.16,.035),vec3f(.20,.42,.10),gr),.42,.12);}else if(m<13.5){o=Mt(mix(vec3f(.78,.76,.80),vec3f(.97,.95,.96),gr),.22,.12);}else if(m<14.5){o=Mt(mix(vec3f(.30,.010,.022),vec3f(.62,.045,.060),gr),.46,.18);}
 else if(m<15.5){o=Mt(mix(vec3f(.42,.19,.09),vec3f(.86,.47,.27),gr),.28+.16*ma,1.);}else{o=Mt(u.c3.rgb*(.50+.55*gr),.24,.30);}
 o.c*=1.-.45*g*(1.-gr);return o;}
fn um_(p:vec2f)->O{let r=relevo(p);let f=fita(p);var o:O;if(r.h<-1.){o.a=vec4f(0.);o.b=vec4f(0.,0.,.5,0.);o.c=vec4f(1.,0.,0.,-1.);return o;}
 let e=.0042;let A=relevo(p+vec2f(e,0.));let B=relevo(p-vec2f(e,0.));let C=relevo(p+vec2f(0.,e));let D=relevo(p-vec2f(0.,e));let li=.030;
 // só conta a inclinação da própria peça: degrau grande vira borda, não rampa
 let xa=A.h-r.h;let xb=r.h-B.h;let ya=C.h-r.h;let yb=r.h-D.h;var gx=(xa+xb)*.5;if(abs(xa)>li||abs(xb)>li){gx=select(xb,xa,abs(xa)<abs(xb));}var gy=(ya+yb)*.5;if(abs(ya)>li||abs(yb)>li){gy=select(yb,ya,abs(ya)<abs(yb));}gx=clamp(gx,-.012,.012);gy=clamp(gy,-.012,.012);
 let n=normalize(vec3f(-gx/e,-gy/e,1.15));var ao=0.;for(var i=0;i<16;i++){let a=f32(i)*2.399+h2(p*91.)*6.;let R=.018+.0125*f32(i);ao+=sat((alt(p+vec2f(cos(a),sin(a))*R)-r.h)/R*.75);}ao=exp(-ao/16.*3.0);
 let l=normalize(vec3f(-.55,-.80,.95));var so=1.;for(var i=1;i<=12;i++){let k=.013*f32(i);let q=p+l.xy*k;so=min(so,1.-sat((alt(q)-(r.h+l.z*k*.62))*24.));}
 let m=mat_(r.m,p,f,r.g);o.a=vec4f(sqrt(m.c*(.55+.45*ao)),1.);o.b=vec4f(n.xy,m.r,m.m);o.c=vec4f(ao*mix(.45,1.,so),r.h,r.e,r.m);return o;}
@fragment fn esculpe(@builtin(position) v:vec4f)->O{var o:O;var w=0.;let px=2.*u.q.xy/u.r.xy;for(var i=0;i<4;i++){let j=vec2f(f32(i&1),f32(i>>1))*.5-.25+vec2f(.06,-.04)*(f32(i&1)*2.-1.);let r=um_(((v.xy+j)/u.r.xy*2.-1.)*u.q.xy);o.a+=r.a*vec4f(r.aaa_,1.);w+=r.a.w;o.b+=r.b*r.a.w;o.c+=r.c*r.a.w;}
 if(w>0.){o.a=vec4f(o.a.rgb/w,w*.25);o.b/=w;o.c/=w;}else{o.b=vec4f(0.,0.,.5,0.);o.c=vec4f(1.,0.,0.,-1.);}return o;}`.replace("r.aaa_","vec3f(r.a.w)").replace("vec4f(vec3f(r.a.w),1.)","vec4f(vec3f(r.a.w),1.)");
/* vivo: por quadro. luz de estúdio que passeia, brilho do tema correndo pelo aro e o efeito em volta */
const VIVO_WGSL=`@group(1) @binding(0) var ta:texture_2d<f32>;@group(1) @binding(1) var tb:texture_2d<f32>;@group(1) @binding(2) var tc:texture_2d<f32>;@group(1) @binding(3) var ss:sampler;
fn caixa(r:vec3f,d:vec3f,x:vec3f,w:vec2f,ro:f32)->f32{let z=dot(r,d);if(z<=0.){return 0.;}let y=cross(d,x);let q=vec2f(dot(r,x),dot(r,y))/z;let s=.05+ro*.9;return sm(w.x+s,w.x-s,abs(q.x))*sm(w.y+s,w.y-s,abs(q.y));}
fn ceu(r:vec3f,ro:f32,t:f32)->vec3f{let a=t*.55;var c=mix(vec3f(.035,.034,.045),vec3f(.17,.18,.22),sat(.5-.5*r.y))+vec3f(.10,.07,.06)*sat(r.y)*.5;
 c+=vec3f(2.3,2.25,2.2)*caixa(r,normalize(vec3f(-.45+.25*sin(a),-.75,.62)),normalize(vec3f(.8,-.45,0.)),vec2f(.55,.16),ro);
 c+=vec3f(1.15,.95,.80)*caixa(r,normalize(vec3f(.85,.20+.3*cos(a*.8),.50)),normalize(vec3f(0.,1.,0.)),vec2f(.50,.10),ro);
 c+=u.c1.rgb*1.1*caixa(r,normalize(vec3f(-.75,.65,.30)),normalize(vec3f(.65,.75,0.)),vec2f(.5,.14),ro);c+=u.c1.rgb*.35*caixa(r,normalize(vec3f(.1,1.,.25)),vec3f(1.,0.,0.),vec2f(.8,.18),ro);return c;}
/* metal calculado na hora, para as peças que giram: g = inclinação */
fn metal(p:vec2f,g:vec2f,ab:vec3f,ro:f32,me:f32,t:f32)->vec3f{let n=normalize(vec3f(-g+u.m.xy*.5,1.15));let V=normalize(vec3f(-p*.16,1.));let r=reflect(-V,n);let li=normalize(vec3f(-.55,-.80,.95));let F0=mix(vec3f(.045),ab,me);let hv=normalize(li+V);return aces(ab*(1.-me*.85)*(sat(dot(n,li))*1.9+.34)+ceu(r,ro,t)*F0*1.55+F0*pow(sat(dot(n,hv)),60.)*1.5);}
fn aces(x:vec3f)->vec3f{return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.));}
@fragment fn vivo(@builtin(position) v:vec4f)->@location(0) vec4f{let t=u.r.z;var p=(v.xy/u.r.xy*2.-1.)*u.q.xy;let uv0=v.xy/u.r.xy;let h0=textureSample(tc,ss,uv0).y;let uv=uv0+u.m.xy*h0*.22/u.q.xy;
 let ga=textureSample(ta,ss,uv);let gb=textureSample(tb,ss,uv);let gc=textureSample(tc,ss,uv);let f=fita(p);var col=vec3f(0.);let co=ga.a;
 if(co>.004){let ab=ga.rgb*ga.rgb;var n=normalize(vec3f(gb.xy,sqrt(max(1.-dot(gb.xy,gb.xy),.02))));n=normalize(n+vec3f(u.m.xy*.5,0.));let V=normalize(vec3f(-p*.16,1.));let r=reflect(-V,n);let ro=gb.z;let ao=gc.x;let nv=sat(dot(n,V));let fr=pow(1.-nv,4.);
  let li=normalize(vec3f(-.55,-.80,.95));let di=sat(dot(n,li));let me=sat(gb.w);let F0=mix(vec3f(.045),ab,me);let es=ceu(r,ro,t)*(F0+(1.-F0)*fr*(1.-ro));let hv=normalize(li+V);let sp=pow(sat(dot(n,hv)),mix(260.,10.,sqrt(ro)))*mix(3.2,.25,ro);
  col=ab*(1.-me*.85)*(di*1.9+.34)*ao+es*mix(.35,1.,ao)*1.55+F0*sp*ao;
  // luz que corre pelo metal de tempos em tempos
  let va=fract(t*.11+u.m.z);let on=exp(-pow((dot(p,normalize(vec2f(.8,.6)))+3.4-va*9.)*3.2,2.));col+=(F0*1.6+.05)*on*(.35+.65*ao)*sat(n.z);
  let em=gc.z;
  if(gb.w>1.3){// gema e cristal: luz por dentro, fogo e reflexo duro
   let k=sm(1.3,1.9,gb.w);let co1=mix(u.c1.rgb,u.c3.rgb,step(10.5,gc.w)*step(gc.w,11.8));let q=n.xy*1.4+p*.7;let i1=pow(sat(.5+.5*sin(q.x*7.+q.y*5.+t*.9)),3.);let i2=pow(sat(.5+.5*sin(q.x*-6.+q.y*9.-t*.7)),5.);let pu=.80+.20*sin(t*1.7+u.m.z*9.);let g=co1*(.20+.55*di+.95*i1*pu+.35*em)+mix(co1,vec3f(1.),.6)*i2*.9+ceu(r,.04,t)*(.10+.75*fr)+vec3f(1.)*pow(sat(dot(n,hv)),420.)*5.;col=mix(col,g*mix(.5,1.,ao),k);}
  else if(em>.01){col+=brasa(p,f,t,em);}
 }
 let bo=u.q.xy-abs(p);let x=fora(p,f,t,co,gc)*sm(0.,.28,min(bo.x,bo.y));// rgb = luz somada, a = quanto tapa o fundo
 // sombra do relevo no que está embaixo
 let sd=textureSampleLevel(ta,ss,uv0+vec2f(.010,.014),3.).a;let sh=sat(sd*.75)*(1.-co);
 let o=aces(col*1.02);let lu=x.rgb;let al=max(max(co,sh*.62),x.a);let c=o*co+lu;let m=max(max(c.r,c.g),c.b);return vec4f(c,sat(max(al,m*.55)));}`;

/* 1 · FORJADA: metal esculpido, pesado, com o tema entalhado no próprio aro */
const A_TRILHOS=`fn trilhos(f:Fi,m1:f32,m2:f32,tor:f32)->M{var o=M(NADA,0.,0.,0.);if(f.d>.0&&f.d<.25){let ch=arr(abs(f.d-.122)-.10,.02,.055);if(ch>-1.){o=M(ch,0.,0.,.4);}}
 let a=arr(abs(f.d-.030)-.030,.030,.060);if(a>-1.){o=sobe(o,M(.085+a,m1,0.,0.));}let b=arr(abs(f.d-.218)-.030,.030,.060);if(b>-1.){o=sobe(o,M(.085+b+tor*.016*sin(f.s*TAU*round(f.L*9.)/f.L+f.d*70.),m2,0.,0.));}return o;}
fn cela(s:f32,L:f32,pas:f32)->vec2f{let n=round(L/pas);let x=(s/L+.5)*n;return vec2f(floor(x),(fract(x)-.5)*L/n);}`;
const A={
t7:`fn relevo(p:vec2f)->M{let f=fita(p);let sx=abs(f.s);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);var o=trilhos(f,1.,2.,1.);
 // placas de lâmina encaixadas, com fresta que brilha
 if(f.d>.055&&f.d<.192){let P=f.L/round(f.L/.17);let x=fract((sx+abs(f.d-.122)*.95)/P);let y=.050+.062*x*sm(0.,.10,1.-x)*1.05;let fr=sm(.10,.03,x);o=M(max(o.h,y-.05*fr),select(0.,8.,fr>.5),fr,.5);if(fr<.5&&abs(f.d-.122)<.006){o.h-=.008;}}
 // asas: a da direita de prata, a da esquerda esmaltada. uma fileira de trás e uma da frente
 {let w=asa(sx,f.d,.30,13.,.165,.50,.26,.085,.19);if(w.s<0.){let c=sat(-w.s/.022);let h=.10+.055*c+.030*(1.-abs(w.y))+.012*(1.-w.k);o=sobe(o,M(h+.0006*w.i,select(0.,7.,w.k<.80),0.,w.k*.3));}
  let v=asa(sx,f.d,.22,12.,.165,.36,.17,.072,.17);if(v.s<0.){let c=sat(-v.s/.018);let h=.165+.050*c+.034*(1.-abs(v.y))-.010*step(abs(v.y),.09);let lad=select(1.,0.,f.s<0.);o=sobe(o,M(h+.0006*v.i,lad,0.,v.k*.2));}}
 // lâminas cruzadas atrás da pedra
 for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let q=gira(l-vec2f(0.,-.02),g*.80);let e=espada(q-vec2f(0.,.05),.50,.042);if(e.x<0.){let h=.235+.045*sat(-e.x/.030)+.020*step(0.,q.x*g);o=sobe(o,M(h,1.,0.,.1));}let c=cx(q-vec2f(0.,-.02),vec2f(.032,.075));let ch=arr(c,.03,.045);if(ch>-1.){o=sobe(o,M(.235+ch+.008*sin(q.y*150.),0.,0.,.2));}}
 // a pedra grande no engaste
 {let q=l-vec2f(0.,.135);let s=los(q,vec2f(.165,.245));let a=cha(abs(s+.012)-.030,.016,.045);if(a>-1.){o=sobe(o,M(.27+a,2.,0.,0.));}let g=gemaH(q,vec2f(.140,.212),.14);if(g>-1.){o=sobe(o,M(.262+g,4.,.45,0.));}}
 for(var i=0;i<2;i++){let k=select(.42,.72,i==1);o=sobe(o,joia(vec2f(sx-k,f.d-.125),vec2f(.052,.075),.21,2.));}
 // muralha e portão na base
 {let q=vec2f(b.x,b.y-.02);let s=min(cx(q-vec2f(0.,.105),vec2f(.150,.125)),cx(q-vec2f(0.,.215),vec2f(.175,.030)));let am=max(cx(q-vec2f(0.,-.040),vec2f(.175,.045)),.026-abs(fract(q.x/.10+.5)-.5)*.10);let h=arr(min(s,am),.022,.055);if(h>-1.){let r=vec2f(q.x/.075+.5*floor(q.y/.045),q.y/.045);let jo=sm(.0,.14,min(.5-abs(fract(r.x)-.5),(.5-abs(fract(r.y)-.5))*.6));o=sobe(o,M(.205+h+.014*jo+.008*h2(floor(r)),3.,0.,.5));}
  let ja=janelaS(vec2f(q.x,-(q.y-.135)),.058,.055);if(ja<0.){o=M(.18,0.,.0,.8);if(abs(fract(q.x/.030)-.5)<.17||abs(fract(q.y/.036)-.5)<.12){o=M(.205,0.,0.,.4);}}
  o=sobe(o,joia(q-vec2f(0.,.265),vec2f(.050,.072),.27,2.));}
 o=sobe(o,joia(ld-vec2f(.02,.125),vec2f(.062,.105),.215,2.));return o;}`,
torre:`fn relevo(p:vec2f)->M{let f=fita(p);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);var o=trilhos(f,1.,0.,0.);
 // tijolos em três fiadas, cada um com a sua altura
 if(f.d>.050&&f.d<.196){let r=floor((f.d-.050)/.0487);let c=cela(f.s+r*.055,f.L,.150);let y=fract((f.d-.050)/.0487);let e=min((.5-abs(y-.5))*.0487,.075-abs(c.x*0.+c.y));let j=sm(.0015,.012,e);let k=h2(vec2f(c.x,r*7.+3.));let lum=step(.955,h2(vec2f(c.x*3.1,r+9.)));o=M(.055+.050*j+.020*k*j,select(3.,8.,lum>.5),max(lum*j,(1.-j)*.55),.55);}
 // ameias em toda a volta
 {let c=cela(f.s,f.L,.135);let s=cx(vec2f(c.y,f.d-.268),vec2f(.040,.040));let h=cha(s,.014,.050);if(h>-1.){o=sobe(o,M(.095+h,3.,0.,.4));}}
 // três torres no topo
 for(var i=0;i<3;i++){let x=f32(i-1);let me=x==0.;let q=select(vec2f((f.s-x*.40),f.d-.10),l-vec2f(0.,.06),me);let W=select(.082,.128,me);let H=select(.25,.45,me);let z=select(.20,.25,me);let s=torreS(q,W,H);if(s<0.){let cur=sqrt(max(1.-pow(q.x/(W*1.32),2.),0.));let r=vec2f(q.x/.066+.5*floor(q.y/.040),q.y/.040);let jo=sm(0.,.16,min(.5-abs(fract(r.x)-.5),(.5-abs(fract(r.y)-.5))*.6));o=sobe(o,M(z+.085*cur*sat(-s/.012)+.012*jo,3.,0.,.45));
   if(q.y>H-.085&&q.y<H-.060){o=M(o.h+.018,2.,0.,.1);}}
  let j=janelaS(q-vec2f(0.,H*.50),W*.26,H*.115);if(j<0.){o=M(z+.075,8.,1.,0.);}else if(j<.016){o=sobe(o,M(z+.115,2.,0.,.1));}}
 // telhado e estandarte da torre grande
 {let q=l-vec2f(0.,.605);let t=max(abs(q.x)-.115*(1.-q.y/.17),-q.y);if(t<0.){o=sobe(o,M(.27+.09*sat(-t/.05),7.,0.,.2));}let g=joia(q-vec2f(0.,.175),vec2f(.034,.060),.30,2.);o=sobe(o,g);}
 // safiras
 o=sobe(o,joia(ld-vec2f(0.,.130),vec2f(.085,.150),.24,2.));o=sobe(o,joia(b-vec2f(0.,.150),vec2f(.120,.185),.26,2.));
 for(var i=0;i<2;i++){let x=f32(i)*2.-1.;let q=gira(b-vec2f(x*.175,.12),x*.30);let s=fol(vec2f(q.x*x,q.y),vec2f(.03,-.10),vec2f(-.055,.20),.060,.10,.7);if(s.x<0.){o=sobe(o,M(.215+.06*sat(-s.x/.03),2.,0.,.1));}}
 return o;}`,
sob:`fn relevo(p:vec2f)->M{let f=fita(p);let sx=abs(f.s);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);var o=trilhos(f,0.,0.,0.);
 // ferro queimado com brasa nas rachaduras
 if(f.d>.05&&f.d<.196){let q=vec2f(f.s,f.d)*vec2f(9.,11.);let i=floor(q);var a=9.;var c=9.;var id=0.;for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){var g=vec2f(f32(x),f32(y));let w=i+g;let r=g+.15+.7*h22(w)-fract(q);let e=dot(r,r);if(e<a){c=a;a=e;id=h2(w);}else if(e<c){c=e;}}}let r=sqrt(c)-sqrt(a);let fe=sm(.13,.03,r);o=M(.070+.040*sm(.02,.35,r)+.022*id,select(6.,8.,fe>.5),fe*(.55+.45*ns(q*.7)),.7);}
 // línguas de fogo em metal polido, que crescem para baixo e sobem afiadas
 {let P=.235;for(var j=floor(sx/P)+1.;j>=floor(sx/P)-2.;j-=1.){if(j<1.){continue;}let s0=j*P;if(s0>f.L*.5-.10){continue;}let k=sat(s0/(f.L*.5));let g=sm(.10,.80,k);let H=mix(.20,.62,g)*(.85+.30*h1(j+3.));let q=vec2f(-(sx-s0),f.d-.15);
   let n=fol(q,vec2f(-.10,0.),vec2f(-.10+H*.55,H*.62),.062,-.16,1.05);if(n.x<0.){o=sobe(o,M(.105+.060*sat(-n.x/.022)+.002*j/9.,0.,sm(.75,.0,n.y)*.9,.4));}
   let v=fol(q,vec2f(0.),vec2f(H*mix(.35,.80,g),H*.90),.082,.20,1.15);if(v.x<0.){o=sobe(o,M(.135+.075*sat(-v.x/.026)+.020*(1.-abs(v.z))+.002*j/9.,2.,sm(.34,.0,v.y)*.55,.0));}}}
 // rubi preso em garras
 {let q=l-vec2f(0.,.14);let g=gemaH(q,vec2f(.165,.235),.15);if(g>-1.){o=sobe(o,M(.225+g,4.,.6,0.));}
  for(var i=0;i<4;i++){let x=select(-1.,1.,i%2==0);let y=select(-1.,1.,i<2);let v=fol(q,vec2f(x*.215,y*.07),vec2f(x*.055,y*.150),.050,x*y*-.22,.55);if(v.x<0.){o=sobe(o,M(.30+.055*sat(-v.x/.025),0.,0.,.3));}}
  for(var i=0;i<2;i++){let x=f32(i)*2.-1.;let v=fol(vec2f(l.x*x,l.y),vec2f(.14,.09),vec2f(.60,.27),.062,-.13,.75);if(v.x<0.){o=sobe(o,M(.205+.06*sat(-v.x/.026)+.01*(1.-abs(v.z)),1.,0.,.3));}}}
 // espada cravada na base
 {let e=espada(vec2f(b.x,b.y-.13),.46,.055);if(e.x<0.){o=sobe(o,M(.25+.055*sat(-e.x/.045)-.016*step(abs(b.x),.010)*step(e.y,.7),1.,0.,.2));}
  let g=fol(vec2f(abs(b.x),b.y-.115),vec2f(0.,0.),vec2f(.235,-.035),.042,.12,.5);if(g.x<0.){o=sobe(o,M(.29+.05*sat(-g.x/.024),2.,0.,.1));}let c=cx(b-vec2f(0.,.0),vec2f(.034,.10));let h=arr(c,.032,.05);if(h>-1.){o=sobe(o,M(.27+h+.009*sin(b.y*130.+b.x*40.),0.,0.,.3));}o=sobe(o,joia(b-vec2f(0.,.118),vec2f(.050,.062),.325,2.));}
 o=sobe(o,joia(ld-vec2f(.0,.125),vec2f(.070,.120),.235,2.));return o;}`,
boss:`fn relevo(p:vec2f)->M{let f=fita(p);let sx=abs(f.s);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);var o=trilhos(f,2.,2.,1.);
 // obsidiana lascada com veios
 if(f.d>.05&&f.d<.196){let q=vec2f(f.s*6.,f.d*9.);let c=cela(f.s,f.L,.125);let y=(f.d-.123)/.073;let z=abs(c.y)/.0625;let fa=min((1.-z)*.9,(1.-abs(y))*1.1);let ve=ns(q*1.7+3.);let vv=sm(.045,.0,abs(ve-.5));o=M(.062+.075*sat(fa*1.4)+.010*ns(q*5.),9.,vv*.8,.2);}
 // espinhos para fora, maiores embaixo
 {let c=cela(f.s,f.L,.215);let k=sm(.12,.9,sx/(f.L*.5));let H=mix(.12,.24,k)*(.85+.3*h1(c.x));if(sx>.62){let v=fol(vec2f(c.y,f.d),vec2f(0.,.205),vec2f(.02*sign(f.s),.205+H),.052,0.,.9);if(v.x<0.){o=sobe(o,M(.10+.085*sat(-v.x/.042),5.,0.,1.-v.y));}let a=arr(cx(vec2f(c.y,f.d-.215),vec2f(.056,.030))-.012,.03,.05);if(a>-1.){o=sobe(o,M(.115+a,2.,0.,.2));}}}
 // chifres
 {let q=vec2f(abs(l.x),l.y-.02);let v=chifre(q,1.05);if(v.x<0.){let r=1.-v.z*v.z;let an=.014*abs(sin(v.y*46.))*(1.-v.y);o=sobe(o,M(.20+.10*sqrt(max(r,0.))*(1.-.55*v.y)-an,5.,0.,.25+.9*(1.-v.y)*abs(sin(v.y*46.))));}
  let a=arr(cx(gira(q-vec2f(.205,.055),-.6),vec2f(.034,.100))-.02,.03,.05);if(a>-1.){o=sobe(o,M(.275+a,2.,0.,.1));}}
 // coroa
 {let q=l-vec2f(0.,.055);let s=coroaS(q);if(s<0.){let fx=step(abs(q.y-.055),.030);o=sobe(o,M(.30+.055*sat(-s/.020)-.014*fx*step(abs(q.x),.165),2.,0.,.15));}o=sobe(o,joia(q-vec2f(0.,.125),vec2f(.072,.098),.345,2.));for(var i=0;i<2;i++){let x=f32(i)*2.-1.;o=sobe(o,joia(q-vec2f(x*.12,.052),vec2f(.026,.030),.335,2.));}}
 // mandíbula de presas na base
 {for(var i=0;i<4;i++){let x=.055+.105*f32(i);let H=select(.20,.30,i==1)-.030*f32(i);let v=fol(vec2f(abs(b.x),b.y),vec2f(x,.15),vec2f(x-.03,.15+H),.050,-.10,.75);if(v.x<0.){o=sobe(o,M(.20+.07*sat(-v.x/.036)-.004*f32(i),5.,0.,1.-v.y));}}
  let g=max(abs(f.d-.165)-.040,abs(b.x)-.44);let a=arr(g,.03,.055);if(b.y>-.1&&a>-1.){o=sobe(o,M(.245+a+.010*sin(b.x*60.),2.,0.,.2));}o=sobe(o,joia(b-vec2f(0.,.165),vec2f(.075,.085),.31,2.));}
 o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.075,.135),.24,2.));return o;}`};

/* peças que se repetem nas molduras forjadas */
const PECAS=A_TRILHOS+`
fn diag(L:f32)->f32{return select(L*.125,u.q.z-RC+.204,u.r.w>.5);}
fn ficha(o:M,s:f32,w:f32,h:f32,z:f32,m:f32,g:f32)->M{let a=arr(s,w,h);if(a<-1.){return o;}return sobe(o,M(z+a,m,0.,g));}
fn chapa(o:M,s:f32,w:f32,h:f32,z:f32,m:f32,g:f32)->M{let a=cha(s,w,h);if(a<-1.){return o;}return sobe(o,M(z+a,m,0.,g));}
fn canal(d:f32)->bool{return d>.052&&d<.194;}
fn pingo(o:M,p:vec2f,r:f32,z:f32,m:f32)->M{let l=length(p);if(l>r){return o;}return sobe(o,M(z+sqrt(max(r*r-l*l,0.))*.9,m,0.,0.));}
/* placas em V, com fresta acesa ou não */
fn placasV(o0:M,f:Fi,pas:f32,m:f32,bri:f32)->M{var o=o0;if(canal(f.d)){let P=f.L/round(f.L/pas);let x=fract((abs(f.s)+abs(f.d-.122)*.95)/P);let fr=sm(.10,.03,x);o=M(max(o.h,.050+.062*x*sm(0.,.10,1.-x)*1.05-.05*fr),select(m,8.,fr*bri>.5),fr*bri,.5);if(fr<.5&&abs(f.d-.122)<.006){o.h-=.008;}}return o;}
fn tijolos(o0:M,f:Fi,bri:f32)->M{var o=o0;if(canal(f.d)){let y0=(f.d-.052)/.0474;let r=floor(y0);let c=cela(f.s+r*.055,f.L,.150);let y=fract(y0);let e=min((.5-abs(y-.5))*.0474,.075-abs(c.y));let j=sm(.0015,.012,e);let k=h2(vec2f(c.x,r*7.+3.));o=M(.055+.050*j+.020*k*j,3.,(1.-j)*bri,.55);}return o;}
/* dois fios trançados dentro do canal */
fn tranca(o0:M,f:Fi,pas:f32,m1:f32,m2:f32,w:f32)->M{var o=o0;let n=round(f.L/pas)/f.L*TAU;let a=sin(f.s*n);let c=cos(f.s*n);let h1_=arr(abs(f.d-(.122+.052*a))-w,w,w*1.4);let h2_=arr(abs(f.d-(.122-.052*a))-w,w,w*1.4);if(h1_>-1.){o=sobe(o,M(.085+h1_+.022*c,m1,0.,0.));}if(h2_>-1.){o=sobe(o,M(.085+h2_-.022*c,m2,0.,0.));}return o;}
fn dentes(o0:M,f:Fi,pas:f32,w:f32,h:f32,m:f32)->M{let c=cela(f.s,f.L,pas);return chapa(o0,cx(vec2f(c.y,f.d-.255-h*.5),vec2f(w,h)),.012,.045,.095,m,.4);}
/* estrela de quatro pontas lapidada */
fn estK(p:vec2f,r:vec2f)->f32{let q=abs(p)/r;return sqrt(q.x)+sqrt(q.y);}
fn joiaE(o0:M,p:vec2f,r:vec2f,z:f32,met:f32)->M{var o=o0;let k=estK(p,r*1.30);if(k<1.){o=sobe(o,M(z+.05*sat((1.-k)*7.),met,0.,0.));}let g=estK(p,r);if(g<1.){o=sobe(o,M(z+.045+.13*(1.-g),4.,.4,0.));}return o;}
/* pedra redonda e pérola */
fn cabo(o0:M,p:vec2f,r:f32,z:f32,m:f32,met:f32)->M{var o=o0;let l=length(p);o=ficha(o,abs(l-r-.012)-.020,.020,.036,z,met,0.);if(l<r){o=sobe(o,M(z+.6*sqrt(r*r-l*l),m,.3,0.));}return o;}
/* flor de cinco pétalas */
fn flor(o0:M,p:vec2f,r:f32,z:f32,m:f32,g:f32)->M{var o=o0;let l=length(p);if(l>r*1.1){return o;}let a=atan2(p.y,p.x)+g;let k=abs(cos(a*2.5));let R=r*(.50+.50*pow(k,.55));if(l<R){let x=l/R;o=sobe(o,M(z+.045*sin(PI*sat(.12+x*.88))*(.55+.45*k)-.012*(1.-k),m,0.,.0));}return pingo(o,p,r*.22,z+.030,2.);}
fn folha(o0:M,p:vec2f,a:vec2f,b:vec2f,w:f32,c:f32,z:f32,m:f32)->M{let v=fol(p,a,b,w,c,.55);if(v.x>0.){return o0;}return sobe(o0,M(z+.040*sat(-v.x/.018)+.018*(1.-abs(v.z))-.014*sm(.10,.0,abs(v.z))-.006*step(.72,fract(v.y*7.-abs(v.z)*.8)),m,0.,v.y*.35));}
fn luaS(p:vec2f,r:f32,o:vec2f,k:f32)->f32{return max(length(p)-r,r*k-length(p-o));}
/* louro: folhas em pares dos dois lados do aro, da base para cima */
fn louro(o0:M,f:Fi,ini:f32,n:f32,pas:f32,H:f32,m:f32,z:f32)->M{var o=o0;let sb=f.L*.5-abs(f.s);let j0=floor((sb-ini)/pas);for(var i=-1;i<=2;i++){let j=j0-f32(i)+1.;if(j<0.||j>=n){continue;}let k=1.-.35*j/n;let a=vec2f(ini+j*pas,.225);let v=vec2f(sb,f.d);o=folha(o,v,a,a+vec2f(.62,.80)*H*k,.052*k,-.12,z+.0015*j,m);o=folha(o,v,a-vec2f(0.,.02),a+vec2f(.98,.16)*H*k,.046*k,.10,z+.020+.0015*j,m);}return o;}
fn cincoS(p:vec2f,r:f32)->f32{return estr(p,5.,r,3.);}
fn estrela5(o0:M,p:vec2f,r:f32,z:f32,m:f32)->M{let s=cincoS(p,r);if(s>0.){return o0;}let a=atan2(p.x,p.y);let k=abs(fract(a/TAU*5.+.5)-.5)*2.;return sobe(o0,M(z+.10*sat(-s/(r*.42))*(1.-.0*k),m,0.,0.));}
fn garfo(o0:M,l:vec2f,x0:f32,x1:f32,y0:f32,y1:f32,w:f32,c:f32,z:f32,m:f32)->M{let v=fol(vec2f(abs(l.x),l.y),vec2f(x0,y0),vec2f(x1,y1),w,c,.75);if(v.x>0.){return o0;}return sobe(o0,M(z+.055*sat(-v.x/.026)+.012*(1.-abs(v.z)),m,0.,.15));}
/* onda que dobra a crista, com espuma na borda */
fn onda(o:M,f:Fi,sx:f32,k:f32)->M{let P=f.L/round(f.L/.40);let u0=sx+k*P*.5;let id=floor(u0/P);let H=mix(.200,.135,k)*(.82+.36*h1(id*3.+k*9.));let y=(f.d-.205)/H;let x0=u0/P-id;let x=x0-.10*y*y;
 let topo=.10+.90*sm(.02,.66,x)-1.35*sm(.70,1.02,x);let oco=length(vec2f((x-.86)*P,(y-.48)*H*1.12))-.40*H;let sd=max((y-topo)*H*.62,-oco);if(sd>0.||f.d<.17||x<0.){return o;}
 let es=sm(-.026,-.012,sd)*sm(.18,.42,y);let li=.5+.5*sin((y-topo)*H*150.);return sobe(o,M(.150-.030*k+.045*sat(-sd/.022)+.010*li*(1.-es),select(10.,13.,es>.5),.12*(1.-es),.1));}
`;

/* ===== RANQUEADA: a mesma moldura cresce do Aprendiz ao Ascendente (o Monarca é A.t7) ===== */
const INI=`fn relevo(p:vec2f)->M{let f=fita(p);let sx=abs(f.s);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);let D=diag(f.L);let sb=f.L*.5-sx;`;
const rank=k=>{const am=k<3,G=(p,x,y,z)=>`o=sobe(o,joia(${p},vec2f(${x},${y}),${z},2.));`,P=(p,x,y,z)=>`{let h=gemaH(${p},vec2f(${x},${y}),.06);if(h>-1.){o=sobe(o,M(${z}+h,2.,0.,.2));}}`;
 let s=INI+`var o=trilhos(f,1.,${k==1?"0.":k>5?"2.":"1."},${k>4?"1.":"0."});`;
 if(k==1)s+=`if(canal(f.d)){let c=cela(f.s,f.L,.42);o=M(.075+.012*ns(vec2f(f.s*14.,f.d*20.)),0.,0.,.7);if(abs(c.y)>f.L/round(f.L/.42)*.5-.006){o.h-=.03;}o=pingo(o,vec2f(abs(c.y)-.15,f.d-.122),.020,.07,0.);}`;
 if(k==2)s+=`o=placasV(o,f,.24,0.,0.);o=dentes(o,f,.17,.030,.028,1.);`;
 if(k==3)s+=`o=tijolos(o,f,0.);o=dentes(o,f,.15,.030,.028,3.);`;
 if(k==4)s+=`o=tijolos(o,f,.0);o=dentes(o,f,.14,.032,.032,3.);`;
 if(k>4)s+=`o=placasV(o,f,.19,0.,${k>5?"1.":".55"});`;
 // asas: nascem no Desafiante, só de um lado, e fecham no Conquistador
 const W={3:[5,.30,.18,.055,"f.s<0."],4:[8,.34,.20,.062,"true"],5:[10,.36,.20,.068,"true"],6:[12,.42,.22,.074,"true"]}[k];
 if(W)s+=`if(${W[4]}){let v=asa(sx,f.d,.24,${W[0]}.,.160,${W[1]},${W[2]},${W[3]},.17);if(v.s<0.){let c=sat(-v.s/.018);o=sobe(o,M(.165+.050*c+.032*(1.-abs(v.y))+.0006*v.i,${k<5?"1.":"select(1.,0.,f.s<0.)"},0.,v.k*.3));}}`;
 if(k==6)s+=`{let w=asa(sx,f.d,.32,11.,.165,.50,.27,.078,.18);if(w.s<0.){o=sobe(o,M(.10+.055*sat(-w.s/.022)+.028*(1.-abs(w.y))+.0006*w.i,select(0.,7.,w.k<.70),0.,w.k*.3));}}`;
 if(k>=4)s+=`for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let q=gira(l-vec2f(0.,-.02),g*${k<6?".72":".78"});let e=espada(q-vec2f(0.,.05),${[,,,,".34",".42",".46"][k]},.038);if(e.x<0.){o=sobe(o,M(.235+.042*sat(-e.x/.028)+.018*step(0.,q.x*g),${k<5?"0.":"1."},0.,.15));}}`;
 // pedra do topo cresce e muda de âmbar para esmeralda
 s+=k<3?P("l-vec2f(0.,.125)",k==1?".058":".080",k==1?".085":".115",".17"):G("l-vec2f(0.,.130)",[,,,".085",".105",".122",".135"][k],[,,,".125",".155",".180",".200"][k],".26");
 s+=k<4?P("b-vec2f(0.,.125)",".055",".080",".17"):`{let q=vec2f(b.x,b.y-.02);let s=min(cx(q-vec2f(0.,.105),vec2f(.135,.115)),cx(q-vec2f(0.,.200),vec2f(.158,.028)));let am=max(cx(q-vec2f(0.,-.034),vec2f(.158,.042)),.024-abs(fract(q.x/.092+.5)-.5)*.092);let h=arr(min(s,am),.022,.055);if(h>-1.){let r=vec2f(q.x/.072+.5*floor(q.y/.043),q.y/.043);let jo=sm(.0,.14,min(.5-abs(fract(r.x)-.5),(.5-abs(fract(r.y)-.5))*.6));o=sobe(o,M(.205+h+.014*jo+.008*h2(floor(r)),3.,0.,.5));}let ja=janelaS(vec2f(q.x,-(q.y-.125)),.052,.050);if(ja<0.){o=M(.18,0.,.0,.8);if(abs(fract(q.x/.028)-.5)<.17||abs(fract(q.y/.034)-.5)<.12){o=M(.205,0.,0.,.4);}}${k>4?"o=sobe(o,joia(q-vec2f(0.,.245),vec2f(.044,.062),.27,2.));":""}}`;
 if(k>=2)s+=k<4?P("ld-vec2f(0.,.125)",".045",".070",".16"):k==4?P("ld-vec2f(0.,.125)",".055",".085",".20"):G("ld-vec2f(0.,.125)",k==5?".048":".056",k==5?".078":".094",".215");
 if(k==6)s+=G("vec2f(sx-.42,f.d-.125)",".046",".066",".21");
 return s+"return o;}"};
for(let k=1;k<7;k++)A["t"+k]=rank(k);
/* ===== MODO PVE ===== */
Object.assign(A,{
mut:INI+`var o=trilhos(f,1.,0.,0.);
 // dois lados que se transformam: placas verdes de um, cristais roxos do outro, e uma dupla hélice no aro
 o=tranca(o,f,.62,1.,2.,.026);if(canal(f.d)){let c=cela(f.s,f.L,.31);o=pingo(o,vec2f(c.y,f.d-.122),.040,.055,select(4.,11.,f.s>0.));}
 {let P=.21;for(var j=floor(sx/P)+1.;j>=floor(sx/P)-1.;j-=1.){if(j<1.||j*P>f.L*.5-.2){continue;}let r=h1(j*3.1+step(0.,f.s)*50.);if(f.s<0.){let v=fol(vec2f(sx,f.d),vec2f(j*P-.06,.19),vec2f(j*P+.13,.36+.14*r),.068,-.20,.7);if(v.x<0.){o=sobe(o,M(.115+.06*sat(-v.x/.024)-.02*step(.7,fract(v.y*5.)),10.,.5*(1.-v.y),0.));}}else{let q=vec2f(sx-j*P,f.d-.19);let a=(r-.5)*.9;let g=gira(q,a);let H=.20+.17*r;let s=max(abs(g.x)-.042*min(1.,(H-g.y)/(H*.42)),-g.y);if(s<0.){o=sobe(o,M(.115+.075*min(min((g.x/.042+1.05)*1.1,(1.05-g.x/.042)*.75),1.),11.,.4,0.));}}}}
 {let q=l-vec2f(0.,.14);let s=los(q,vec2f(.165,.245));o=chapa(o,abs(s+.012)-.030,.016,.045,.27,2.,0.);let g=gemaH(q,vec2f(.140,.212),.14);if(g>-1.){o=sobe(o,M(.262+g,select(10.,11.,q.x+.10*sin(q.y*16.)>0.),.4,0.));}}
 {let q=b-vec2f(0.,.13);o=chapa(o,abs(los(q,vec2f(.175,.115))+.01)-.026,.016,.04,.24,2.,0.);let g=gemaH(q,vec2f(.150,.090),.10);if(g>-1.){o=sobe(o,M(.235+g,select(10.,11.,q.x-.05*sin(q.y*26.)>0.),.4,0.));}}
 {let q=vec2f(ld.x,ld.y-.125);o=chapa(o,abs(los(q,vec2f(.085,.135))+.01)-.024,.015,.04,.21,2.,0.);let g=gemaH(q,vec2f(.066,.112),.10);if(g>-1.){o=sobe(o,M(.205+g,select(10.,11.,p.x>0.),.4,0.));}}return o;}`,
dia:INI+`var o=trilhos(f,2.,2.,0.);
 // relógio de sol: marcas no aro e raios que saem dele
 if(canal(f.d)){let c=cela(f.s,f.L,f.L/60.);let g=fract((c.x+.5)/5.);let gr=step(g,.2);let s=cx(vec2f(c.y,f.d-.122),vec2f(mix(.007,.018,gr),mix(.026,.052,gr)));o=M(.065+.006*ns(p*30.),7.,0.,.2);o=chapa(o,s,.008,.030,.070,select(2.,8.,gr>.5&&s<-.008),0.);if(gr>.5&&s<-.008){o.e=.7;}}
 {let n=24.;let c=cela(f.s,f.L,f.L/n);let gr=step(fract((c.x+.5)/2.),.5);let k=sm(f.L*.5,f.L*.12,sx);let H=mix(.09,.20,gr)*mix(.55,1.45,k);let v=max(abs(c.y)-mix(.036,.052,gr)*(1.-(f.d-.235)/H),.235-f.d);if(v<0.){o=sobe(o,M(.105+.070*sat(-v/.022),2.,0.,.05));}}
 // sol no topo
 {let q=l-vec2f(0.,.155);let r=length(q);let a=atan2(q.x,q.y);let k=abs(fract(a/TAU*16.+.5)-.5)*2.;let al=fract(floor(a/TAU*16.+.5)*.5)*2.;let R=mix(.30,.235,al)*(1.-.0)-.115*k;if(r<R){o=sobe(o,M(.235+.055*(1.-k),2.,0.,0.));}
  o=chapa(o,poli(q,8.,.158),.022,.05,.265,2.,0.);let g=gemaR(q,.130,.10,8.);if(g>-1.){o=sobe(o,M(.30+g,4.,.6,0.));}}
 o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.070,.118),.225,2.));
 {let q=b-vec2f(0.,.135);o=garfo(o,b,.10,.36,.16,.29,.042,-.12,.20,2.);o=chapa(o,abs(length(q)-.115)-.022,.014,.04,.235,2.,0.);if(length(q)<.100){o=sobe(o,M(.22,7.,0.,.1));let h=min(seg(q,vec2f(0.,0.),vec2f(0.,-.080)).x-.008,seg(q,vec2f(0.),vec2f(.050,.022)).x-.009);o=chapa(o,h,.006,.02,.235,8.,0.);if(h<0.){o.e=1.;}}}return o;}`,
sorteio:INI+`var o=trilhos(f,1.,1.,0.);
 // roleta: casas alternadas com pinos
 if(canal(f.d)){let n=2.*round(f.L/.62);let c=cela(f.s,f.L,f.L/n);let par=step(.5,fract((c.x+.5)*.5));let e=min(f.L/n*.5-abs(c.y),.071-abs(f.d-.123));o=M(.058+.040*sm(0.,.014,e),select(7.,1.,par>.5),0.,.05);let r=h1(c.x*7.3+2.);let q=vec2f(c.y,f.d-.122);if(e>.012){if(par<.5){let g=gemaH(q,vec2f(.036,.052),.05);if(g>-1.){o=M(.10+g,4.,.4,0.);}}else{var t=9.;if(r<.35){t=length(q)-.017;}else if(r<.7){t=length(vec2f(abs(q.x)-.034,q.y-sign(q.x)*.022))-.013;}else{t=min(length(q)-.013,length(vec2f(abs(q.x)-.038,abs(q.y)-.028))-.012);}if(t<0.){o=M(.075,8.,.85,0.);}}}o=pingo(o,vec2f(abs(c.y)-f.L/n*.5,f.d-.200),.015,.09,2.);}
 {let c=cela(f.s,f.L,.155);o=pingo(o,vec2f(c.y,f.d-.262),.026,.085,1.);}
 // dados: um grande no topo, dois nos cantos de baixo
 for(var i=0;i<3;i++){var q:vec2f;var R=.150;var n=5;var gi=.62;if(i==0){q=l-vec2f(0.,.165);}else{let g=f32(i)*2.-3.;q=vec2f(f.s*g-(f.L*.5-D),f.d-.145);R=.115;n=select(3,6,i==1);gi=select(-.35,.45,i==1);}
  q=gira(q,gi);let s=cx(q,vec2f(R*.80))-R*.20;if(s<0.){var h=.225+.075*sat(-s/.030);var m=13.;var e=0.;let k=q/(R*.50);var t=9.;if(n!=6){t=length(k);}if(n>=3){t=min(t,min(length(k-vec2f(1.,1.)),length(k+vec2f(1.,1.))));}if(n>=5){t=min(t,min(length(k-vec2f(1.,-1.)),length(k-vec2f(-1.,1.))));}if(n==6){t=min(t,min(length(k-vec2f(1.,0.)),length(k+vec2f(1.,0.))));}if(t<.36){h-=.030*sm(.36,.12,t);m=8.;e=.9;}o=sobe(o,M(h,m,e,0.));}}
 o=garfo(o,l,.15,.50,.13,.27,.050,-.12,.19,2.);o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.066,.112),.215,1.));o=sobe(o,joia(b-vec2f(0.,.14),vec2f(.095,.140),.235,2.));return o;}`,
espelho:INI+`var o=trilhos(f,1.,1.,1.);
 // espelho de verdade no aro, trincado, igual dos dois lados
 if(canal(f.d)){let q=vec2f(sx,f.d)*vec2f(5.,8.);let i=floor(q);var a=9.;var c=9.;var id=vec2f(0.);for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let g=vec2f(f32(x),f32(y));let r=g+.1+.8*h22(i+g)-fract(q);let e=dot(r,r);if(e<a){c=a;a=e;id=i+g;}else if(e<c){c=e;}}}let k=h22(id+3.)-.5;let r=sqrt(c)-sqrt(a);o=M(.090+dot(vec2f(sx,f.d)*vec2f(5.,8.)-id-.5,k)*.022-.022*sm(.05,.0,r),1.,0.,0.);}
 // penas de vidro espelhadas
 {let P=.185;for(var j=floor(sb/P)+1.;j>=floor(sb/P)-2.;j-=1.){if(j<1.||j>11.){continue;}let k=j/11.;let v=fol(vec2f(sb,f.d),vec2f(j*P-.05,.19),vec2f(j*P+.22,.19+mix(.40,.15,k)),.070*(1.-.3*k),-.16,.65);if(v.x<0.){o=sobe(o,M(.115+.055*sat(-v.x/.020)+.030*(1.-abs(v.z))+.002*j,select(1.,10.,v.y>.55),.3,0.));}}}
 // espelho oval no topo, com aro de prata
 {let q=l-vec2f(0.,.175);let e=length(q/vec2f(.135,.185));let s=(e-1.)*.150;o=ficha(o,abs(s-.018)-.030,.030,.055,.255,1.,0.);if(s<0.){let di=q.x*.8+q.y*.6;let tr=abs(q.x+.35*q.y+.02+.02*sign(q.y)*sin(q.y*30.));o=sobe(o,M(.25+.10*sqrt(max(1.-e*e,0.))*.35-.010*sm(.006,.0,tr),4.,.35+.35*sm(.03,.0,abs(di-.05)),0.));}
  for(var i=0;i<5;i++){let x=f32(i-2);o=folha(o,l,vec2f(x*.05,.30-.03*abs(x)),vec2f(x*.115,.47-.055*abs(x)),.030,.0,.25,1.);}}
 o=garfo(o,l,.13,.55,.12,.26,.050,-.14,.20,1.);o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.070,.125),.22,1.));
 for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let q=vec2f(b.x*g-.055,b.y-.13);let h=gemaH(q,vec2f(.060,.150),.10);if(h>-1.){o=sobe(o,M(.23+h,4.,.4,0.));}o=chapa(o,abs(los(q,vec2f(.076,.176))+.008)-.018,.012,.034,.22,1.,0.);}return o;}`,
pers:INI+`var o=trilhos(f,2.,2.,0.);
 // medalhas: um medalhão para cada desafio em volta do aro
 if(canal(f.d)){let c=cela(f.s,f.L,.36);let q=vec2f(c.y,f.d-.122);let R=length(q);o=M(.062+.020*sm(.0,.3,abs(fract(f.s*9.+f.d*7.)-.5)),7.,0.,.15);o=chapa(o,abs(R-.058)-.012,.010,.030,.070,2.,0.);let k=h1(c.x+2.);if(R<.048){var s=cincoS(q,.040);if(k>.66){s=los(q,vec2f(.028,.040));}else if(k>.33){s=abs(cx(gira(q,.785),vec2f(.018)))-.008;}o=M(.070,0.,0.,.2);if(s<0.){o=M(.095,8.,.85,0.);}}}
 {let v=fol(vec2f(sx,f.d),vec2f(D-.42,.20),vec2f(D+.20,.40),.060,-.16,.7);if(v.x<0.){o=sobe(o,M(.13+.06*sat(-v.x/.026)+.012*(1.-abs(v.z)),2.,0.,.05));}let w=fol(vec2f(sb,f.d),vec2f(D-.50,.20),vec2f(D+.15,.38),.055,-.16,.7);if(w.x<0.){o=sobe(o,M(.13+.06*sat(-w.x/.026)+.012*(1.-abs(w.z)),2.,0.,.05));}}
 {let q=l-vec2f(0.,.145);o=garfo(o,l,.12,.62,.17,.30,.058,-.12,.21,2.);o=garfo(o,l,.10,.42,.24,.42,.048,-.12,.20,2.);o=folha(o,l,vec2f(0.,.27),vec2f(0.,.46),.045,0.,.24,2.);o=chapa(o,poli(gira(q,PI/6.),6.,.158),.022,.05,.255,2.,0.);let g=gemaR(gira(q,PI/6.),.130,.11,6.);if(g>-1.){o=sobe(o,M(.29+g,4.,.55,0.));}}
 o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.070,.120),.225,2.));
 {o=ficha(o,max(abs(f.d-.150)-.055,sb-.42),.03,.045,.18,0.,.2);o=estrela5(o,vec2f(b.x,-(b.y-.150)),.150,.235,2.);for(var i=0;i<2;i++){let g=f32(i)*2.-1.;o=estrela5(o,vec2f(b.x-g*.235,-(b.y-.145+.0)),.095,.225,2.);}}return o;}`,
/* ===== MAESTRIA ===== */
pad:INI+`var o=trilhos(f,2.,2.,0.);if(canal(f.d)){o=M(.066,7.,0.,.05);let c=cela(f.s,f.L,.30);o=chapa(o,abs(los(vec2f(c.y,f.d-.122),vec2f(.105,.040)))-.005,.006,.014,.062,2.,0.);}
 for(var i=0;i<1;i++){o=joiaE(o,b-vec2f(0.,.125),vec2f(.150,.200),.20,2.);o=joiaE(o,l-vec2f(0.,.125),vec2f(.105,.135),.19,2.);o=joiaE(o,ld-vec2f(0.,.125),vec2f(.090,.110),.18,2.);}return o;}`,
bronze:INI+`var o=trilhos(f,15.,15.,1.);if(canal(f.d)){let c=cela(f.s,f.L,.19);let q=vec2f(c.y,f.d-.122);let R=length(q*vec2f(1.,1.15));o=M(.070+.022*sm(.085,.0,R)+.012*ns(p*26.),15.,0.,.45);if(abs(abs(c.y)-.095)<.007){o.h-=.02;}}
 o=louro(o,f,.24,5.,.170,.22,15.,.12);{let q=l-vec2f(0.,.125);o=chapa(o,poli(q,8.,.125),.022,.05,.20,15.,.1);let g=gemaR(q,.095,.09,8.);if(g>-1.){o=sobe(o,M(.23+g,4.,.35,0.));}}o=garfo(o,l,.11,.36,.13,.21,.045,-.10,.17,15.);
 {let q=b-vec2f(0.,.13);o=chapa(o,cx(gira(q,.785),vec2f(.085)),.020,.05,.20,15.,.1);o=chapa(o,abs(cx(gira(q,.785),vec2f(.048)))-.008,.007,.016,.245,2.,0.);}o=chapa(o,cx(gira(ld-vec2f(0.,.125),.785),vec2f(.052)),.016,.04,.18,15.,.1);return o;}`,
prata:INI+`var o=trilhos(f,1.,1.,1.);if(canal(f.d)){let P=f.L/round(f.L/.22);let x=fract(f.s/P)-.5;let y=(f.d-.122)/.07;let e=abs(abs(x)*2.-.5-.5*abs(y));o=M(.062+.040*sat(1.-abs(y))*sm(.0,.25,e),1.,0.,.15);if(e<.045){o=M(.055,0.,0.,.4);}}
 o=louro(o,f,.24,8.,.165,.24,1.,.12);{let v=asa(sx,f.d,.22,4.,.140,.34,.20,.062,.15);if(v.s<0.){o=sobe(o,M(.17+.05*sat(-v.s/.018)+.030*(1.-abs(v.y))+.001*v.i,1.,0.,.05));}}
 o=sobe(o,joia(l-vec2f(0.,.135),vec2f(.120,.175),.245,1.));o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.058,.092),.20,1.));{let q=b-vec2f(0.,.135);o=chapa(o,poli(q,6.,.115),.020,.05,.205,1.,0.);o=estrela5(o,vec2f(q.x,-q.y),.085,.235,0.);}return o;}`,
ouro:INI+`var o=trilhos(f,2.,2.,1.);if(canal(f.d)){let P=f.L/round(f.L/.30);let x=(fract(f.s/P)-.5)*P;let q=vec2f(x,f.d-.122);o=M(.064+.006*ns(p*40.),7.,0.,.05);let a=atan2(q.y,q.x);let R=length(q);let fl=R-.060*(.55+.45*abs(cos(a*2.)));o=chapa(o,fl,.018,.040,.064,2.,0.);o=chapa(o,abs(abs(x)-P*.5+.018*cos(q.y*44.))-.008,.008,.026,.066,2.,0.);o=pingo(o,q,.018,.09,4.);}
 o=louro(o,f,.24,11.,.165,.27,2.,.12);{let v=asa(sx,f.d,.20,6.,.150,.44,.24,.070,.15);if(v.s<0.){o=sobe(o,M(.17+.05*sat(-v.s/.018)+.032*(1.-abs(v.y))+.001*v.i,2.,0.,0.));}}
 {let q=l-vec2f(0.,.075);let s=coroaS(q*.86)/.86;if(s<0.){o=sobe(o,M(.27+.055*sat(-s/.022)-.014*step(abs(q.y-.064),.032)*step(abs(q.x),.19),2.,0.,.05));}o=sobe(o,joia(q-vec2f(0.,.145),vec2f(.080,.110),.32,2.));for(var i=0;i<2;i++){let g=f32(i)*2.-1.;o=sobe(o,joia(q-vec2f(g*.14,.062),vec2f(.028,.034),.31,2.));}}
 o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.072,.122),.225,2.));{let q=b-vec2f(0.,.145);o=estrela5(o,vec2f(q.x,-q.y),.185,.215,2.);o=cabo(o,q,.058,.27,4.,2.);}return o;}`,
/* ===== PRESENTES ===== */
roxa:INI+`var o=trilhos(f,2.,2.,0.);if(canal(f.d)){o=M(.058,7.,0.,.1);}o=tranca(o,f,.78,2.,2.,.022);
 // lua fina abraçando um canto e galhos de flor nos opostos
 for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let s0=select(-(f.L*.5-D),D,i==1);var ds=f.s-s0;let v=fol(vec2f(ds*g,f.d),vec2f(-.50,.240),vec2f(.32,.255),.074,-.20,.5);if(v.x<0.){o=sobe(o,M(.15+.06*sat(-v.x/.020)-.016*sm(.10,.03,abs(abs(v.z)-.42)),2.,0.,.05));}
  for(var j=0;j<7;j++){let k=f32(j);let r=h1(k*3.3+f32(i)*20.);let r2=h1(k*5.1+f32(i)*31.+4.);let q=vec2f(ds*g-(-.24+.115*k),f.d-(.245+.13*r));let sq=vec2f(ds*g-(-.24+.115*k),f.d);o=folha(o,sq,vec2f(-.04,.22),vec2f(.05*(r2-.5),.245+.13*r),.012,.1,.17,15.);o=flor(o,q,.050+.030*r2,.205+.01*k,select(16.,13.,r2>.70),r*6.);}}
 o=joiaE(o,l-vec2f(0.,.135),vec2f(.165,.225),.225,2.);o=joiaE(o,b-vec2f(0.,.135),vec2f(.150,.200),.225,2.);o=joiaE(o,ld-vec2f(0.,.125),vec2f(.150,.190),.215,2.);return o;}`,
floresta:INI+`var o=trilhos(f,2.,2.,0.);if(canal(f.d)){let k=fbm(vec2f(f.s*6.,f.d*14.));o=M(.062+.018*k,7.,0.,.25*k);}
 // trepadeira que dá a volta e folhas dos dois lados
 {let n=round(f.L/.52)/f.L*TAU;let y=.140+.075*sin(f.s*n);o=ficha(o,abs(f.d-y)-.017,.017,.026,.12+.02*cos(f.s*n),15.,.5);let P=.112;for(var i=-2;i<3;i++){let j=floor(f.s/P)+f32(i);let s0=(j+.5)*P;if(abs(s0)>f.L*.5-.06){continue;}let r=h1(j*3.7+9.);let yy=.140+.075*sin(s0*n);let g=select(-1.,1.,fract(j*.5)>.25);let ou=select(.04,.215+.09*r,g>0.);o=folha(o,vec2f(f.s,f.d),vec2f(s0,yy),vec2f(s0+.10*(r-.2),select(yy-.10,yy+ou,g>0.)),.040+.012*r,.12*(r-.5),.150+.01*r,12.);}}
 // samambaias que sobem dos cantos de baixo
 for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let q=vec2f(f.s*g-(f.L*.5-D-.08),f.d-.20);for(var j=0;j<6;j++){let k=f32(j)/6.;let c=vec2f(-.46*k,.03+.10*sin(k*2.4));o=folha(o,q,c,c+vec2f(-.10,.17*(1.-.6*k)),.026,.1,.19,12.);o=folha(o,q,c,c+vec2f(-.12,-.09*(1.-.5*k)),.024,-.1,.195,12.);}}
 for(var i=0;i<5;i++){let k=f32(i);let s0=(f.L*.5-D)*select(-1.,1.,i<3)+select(-.12,.14,i==1)*step(.5,k)+select(0.,-.13,i==4);o=flor(o,vec2f(f.s-s0,f.d-(.215+.05*h1(k+3.))),.072+.02*h1(k),.235,13.,k);}
 // trevo de jade no topo com volutas
 {let q=l-vec2f(0.,.135);for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let w=vec2f(l.x*g-.255,l.y-.135);let r=length(w);let a=atan2(w.y,w.x);let sp=abs(fract((r-.012*a/PI)/.040+.25)-.5)*.040-.011;if(r<.085){o=ficha(o,sp,.010,.020,.20,2.,.05);}}for(var i=0;i<4;i++){let a=f32(i)*PI*.5+PI*.25;o=cabo(o,q-vec2f(cos(a),sin(a))*.072,.056,.23,4.,2.);}o=pingo(o,q,.028,.27,2.);}
 o=cabo(o,b-vec2f(0.,.130),.062,.23,4.,2.);return o;}`,
magma:INI+`var o=trilhos(f,15.,15.,0.);
 if(canal(f.d)){let q=vec2f(f.s,f.d)*vec2f(7.,9.);let i=floor(q);var a=9.;var c=9.;var id=0.;for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let g=vec2f(f32(x),f32(y));let w=i+g;let r=g+.15+.7*h22(w)-fract(q);let e=dot(r,r);if(e<a){c=a;a=e;id=h2(w);}else if(e<c){c=e;}}}let r=sqrt(c)-sqrt(a);let fe=sm(.16,.04,r);o=M(.058+.060*sm(.05,.5,r)+.02*id,select(6.,8.,fe>.5),fe,.6);}
 // rocha vulcânica que rompe o aro
 {let c=cela(f.s,f.L,.150);let r=h1(c.x*4.1);let r2=h1(c.x*7.7+3.);let H=.05+.19*r*r;let q=gira(vec2f(c.y,f.d-.21),(r2-.5)*.7);let w=.060;let s=max(abs(q.x)-w*(1.-.75*q.y/H),max(-q.y,q.y-H));if(s<0.&&sx>.3){let e=sm(.03,.0,q.y);o=sobe(o,M(.105+.070*min(min((q.x/w+1.1)*.9,(1.1-q.x/w)*.6),1.)*(1.-.3*q.y/H),6.,.0,.5));}}
 for(var i=0;i<2;i++){let l2=select(b,l,i==0);o=garfo(o,l2,.13,.66,.16,.235,.072,-.10,.17,15.);o=garfo(o,l2,.10,.46,.24,.36,.055,-.12,.19,15.);let k=select(.86,1.,i==0);let q=l2-vec2f(0.,.150);o=chapa(o,los(q,vec2f(.215,.255)*k),.030,.055,.22,15.,.2);o=chapa(o,abs(los(q,vec2f(.165,.200)*k))-.014,.012,.03,.262,2.,0.);let g=gemaH(q,vec2f(.142,.176)*k,.13);if(g>-1.){o=sobe(o,M(.27+g,4.,.8,0.));}}
 {let q=ld-vec2f(0.,.125);o=chapa(o,los(q,vec2f(.130,.160)),.024,.05,.19,15.,.2);let g=gemaH(q,vec2f(.076,.098),.09);if(g>-1.){o=sobe(o,M(.235+g,4.,.8,0.));}}return o;}`,
natal:INI+`var o=trilhos(f,2.,2.,1.);if(canal(f.d)){let P=f.L/round(f.L/.26);let x=fract((f.s+f.d*.9)/P);let r=step(.5,x);o=M(.070+.020*sat(min(abs(x-.0),min(abs(x-.5),abs(x-1.)))*9.),select(14.,13.,r>.5),0.,.05);}
 // guirlanda de pinheiro com bolas e luzes
 {let P=.052;for(var i=-2;i<3;i++){let j=floor(f.s/P)+f32(i);let s0=(j+.5)*P;let r=h1(j*2.3+70.);let r2=h1(j*4.9+31.);let k=sm(.62,1.05,abs(s0));if(k<.05){continue;}for(var m=0;m<2;m++){let g=f32(m)*2.-1.;o=folha(o,vec2f(f.s,f.d),vec2f(s0,.175),vec2f(s0+(r-.5)*.17,.175+g*(.115+.075*r2*(.5+.5*g))*k),.016,.0,.135+.02*r,12.);}}
  let c=cela(f.s,f.L,.285);let r=h1(c.x*3.+1.);if(sx>.55&&sb>.55){let q=vec2f(c.y,f.d-(.205+.05*(r-.5)));o=pingo(o,q,.050,.175,select(select(14.,2.,r>.4),7.,r>.75));o=pingo(o,q-vec2f(.0,.052),.013,.19,2.);}}
 {let c=cela(f.s+.07,f.L,.19);if(sx>.5){let q=vec2f(c.y,f.d-.115);if(length(q)<.017){o=sobe(o,M(.20,8.,.6+.4*h1(c.x),0.));}}}
 // estrela no topo
 {let q=l-vec2f(0.,.185);o=garfo(o,l,.08,.40,.10,.22,.045,-.1,.18,2.);o=estrela5(o,q,.215,.235,2.);o=cabo(o,q,.050,.29,4.,2.);}
 // laço e sino
 {let q=b-vec2f(0.,.10);for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let w=vec2f(q.x*g,q.y);let ca=fol(w,vec2f(.0,.0),vec2f(.34,-.045),.125,.05,.18);let lo=max(ca.x,-(length((w-vec2f(.205,-.02))/vec2f(1.6,1.))-.026));if(lo<0.){o=sobe(o,M(.245+.055*sat(-ca.x/.045)-.012*sin(w.y*70.+w.x*30.),14.,0.,.05));}let fi=fol(w,vec2f(.01,.02),vec2f(.215,.255),.066,.10,.12);if(fi.x<0.){o=sobe(o,M(.215+.035*sat(-fi.x/.03),14.,0.,.1));}}o=ficha(o,cx(q,vec2f(.036,.040))-.018,.04,.055,.285,14.,0.);
  let s=b-vec2f(0.,.275);let si=max(max(abs(s.x)-(.045+.045*sm(-.07,.08,s.y)+.020*sm(.055,.085,s.y)),s.y-.085),-s.y-.085);let cu=length(s-vec2f(0.,-.05))-.050;o=ficha(o,min(si,cu),.045,.070,.255,2.,0.);o=pingo(o,s-vec2f(0.,.100),.026,.26,2.);}return o;}`,
praia:INI+`var o=trilhos(f,1.,1.,0.);if(canal(f.d)){let q=vec2f(f.s*3.2,f.d*9.);let w=sin(q.x*4.+2.*sin(q.y+q.x))*.5+.5;o=M(.064+.028*w,7.,.10*w,0.);}
 // ondas que rolam em volta do aro
 if(min(sx-.34,sb-.30)>0.){o=onda(o,f,sx,1.);o=onda(o,f,sx,0.);}
 for(var i=0;i<2;i++){let s0=select(D,f.L*.5-D,i==1);o=cabo(o,vec2f(sx-s0,f.d-.120),.048,.20,13.,1.);}
 // cristais do topo
 for(var i=0;i<5;i++){let x=f32(i-2);let q=gira(l-vec2f(x*.055,.10),x*.30);let H=.36-.085*abs(x);let w=.062-.008*abs(x);let s=max(abs(q.x)-w*min(1.,(H-q.y)/(H*.38)),-q.y);if(s<0.){o=sobe(o,M(.235-.010*abs(x)+.085*min(min((q.x/w+1.1)*1.05,(1.1-q.x/w)*.7),1.),4.,.4,0.));}}o=garfo(o,l,.12,.44,.10,.20,.045,-.14,.21,1.);for(var i=0;i<2;i++){let g=f32(i)*2.-1.;o=pingo(o,l-vec2f(g*.225,.150),.052,.215,13.);}
 o=cabo(o,ld-vec2f(0.,.125),.066,.215,13.,1.);
 // concha com pérola
 {let q=b-vec2f(0.,.265);let r=length(q);let a=atan2(q.x,-q.y);let k=a/1.25;if(abs(k)<1.&&r<.285+.012*cos(a*18.)){let R=r/.285;o=sobe(o,M(.215+.060*R*sqrt(max(1.-k*k*.7,0.))+.022*abs(cos(a*9.)),13.,0.,.0));}o=garfo(o,b,.05,.40,.22,.27,.045,.12,.20,1.);o=pingo(o,q-vec2f(0.,-.018),.062,.27,13.);}return o;}`,
lua:INI+`var o=trilhos(f,15.,15.,0.);if(canal(f.d)){let q=vec2f(f.s*2.2,f.d*8.);let c=fbm(q+fbm(q*1.5)*1.2);let e=step(.985,h2(floor(vec2f(f.s,f.d)*vec2f(70.,70.))));o=M(.060+.022*c,select(7.,8.,e>.5),e*.9,.1);}
 // pinheiros dourados nos cantos de baixo e nuvens em camadas nos quatro cantos
 let em=sx<f.L*.25;let u0=select(sb-D,sx-D,em);let gg=select(1.,-1.,f.s<0.);
 if(!em&&f.d>.19){let c=floor(u0/.085);let H=.34*(.55+.6*h1(c+gg*9.))*sm(.42,.05,abs(u0));let w=vec2f(u0-(c+.5)*.085,f.d-.19);let s=max(abs(w.x)-.040*(1.-w.y/max(H,.01))*(.72+.28*fract(w.y*22.)),w.y-H);if(s<0.){o=sobe(o,M(.115+.035*sat(-s/.014),2.,0.,.1));}}
 for(var j=0;j<4;j++){let k=f32(j);let c=vec2f(select(-.25,-.21,em)+.150*k+.02*gg,.105+.012*sin(k*2.+gg));let r=(.092+.050*sin(PI*(k+.6)/4.2))*select(1.,.86,em);let e=length(vec2f(u0,f.d)-c)/r;if(e<1.&&f.d>c.y-.03){let an=floor(e*3.2);let fr=e*3.2-an;let ou=fr>.86&&an>1.5;o=sobe(o,M(.150+.012*abs(k-1.5)+.014*(2.-an)+.018*sm(1.,.70,fr)*sm(0.,.12,1.-e),select(16.,2.,ou),0.,.05));}}
 // luas crescentes abraçando as estrelas
 for(var i=0;i<2;i++){let q=select(b,l,i==0)-vec2f(0.,.150);let k=select(.86,1.,i==0);let s=luaS(vec2f(q.x,q.y),.225*k,vec2f(0.,.075*k),.86);o=chapa(o,s,.026,.060,.205,2.,.05);o=joiaE(o,q-vec2f(0.,.035),vec2f(.150,.215)*k,.24,2.);}
 o=joiaE(o,ld-vec2f(0.,.125),vec2f(.105,.145),.215,2.);return o;}`,
gelo:INI+`var o=trilhos(f,1.,1.,0.);if(canal(f.d)){let q=vec2f(f.s*5.,f.d*7.);let i=floor(q);var a=9.;var id=vec2f(0.);for(var y=-1;y<2;y++){for(var x=-1;x<2;x++){let g=vec2f(f32(x),f32(y));let r=g+.1+.8*h22(i+g)-fract(q);let e=dot(r,r);if(e<a){a=e;id=i+g;}}}let k=h22(id+7.)-.5;o=M(.085+dot(q-id-.5,k)*.045,10.,.25,0.);}
 // blocos de gelo que crescem em dois cantos opostos
 for(var i=0;i<2;i++){let s0=select(D,-(f.L*.5-D),i==0);let di=select(1.,-1.,i==0);for(var j=0;j<9;j++){let k=f32(j);let r=h1(k*3.9+f32(i)*17.);let r2=h1(k*6.1+f32(i)*23.);let x=(k-4.)*.100;let H=(.16+.36*r)*sm(.62,.0,abs(x+.1));let q=gira(vec2f((f.s-s0)*di-x,f.d-.13),.50+.35*(r2-.5));let w=.044+.030*r2;let s=max(abs(q.x)-w*min(1.,(H-q.y)/(H*.40)),-q.y);if(s<0.){let c=(r2-.5)*.5;o=sobe(o,M(.145+.03*r+.080*min(min((q.x/w+1.1)*(1.+c),(1.1-q.x/w)*(.8-c*.5)),1.),select(10.,11.,r>.86),.55,0.));}}}
 {let c=cela(f.s,f.L,.092);let r=h1(c.x*5.3+2.);let H=.03+.15*r*r*r;let w=.030+.018*r;let q=vec2f(c.y-(r-.5)*.02,f.d-.215);let s=max(abs(q.x)-w*min(1.,(H-q.y)/(H*.6)),-q.y);if(s<0.){o=sobe(o,M(.095+.055*min(min((q.x/w+1.1)*1.05,(1.1-q.x/w)*.7),1.),10.,.35,0.));}}
 // flocos lapidados em cima e embaixo
 for(var i=0;i<2;i++){let q=select(b,l,i==0)-vec2f(0.,.140);let k=select(.86,1.,i==0);o=chapa(o,poli(q,6.,.205*k),.020,.040,.185,1.,0.);if(poli(q,6.,.180*k)<0.){o=M(.190,7.,0.,.2);}for(var j=0;j<3;j++){let w=gira(q,f32(j)*PI/3.);let e=estK(w,vec2f(.055,.290)*k);if(e<1.){o=sobe(o,M(.225+.085*(1.-e),1.,0.,0.));}let br=min(seg(vec2f(abs(w.x),abs(w.y)),vec2f(0.,.120*k),vec2f(.055,.180*k)).x-.011,9.);o=ficha(o,br,.011,.020,.225,1.,0.);}o=joiaE(o,q,vec2f(.105,.150)*k,.265,1.);}
 o=joiaE(o,ld-vec2f(0.,.125),vec2f(.090,.130),.215,1.);return o;}`,
aurora:INI+`var o=trilhos(f,1.,1.,0.);if(canal(f.d)){let w=.5+.5*sin(f.s*5.+3.*sin(f.d*18.+f.s*2.));o=M(.056+.012*w,select(7.,16.,w>.55),.12*w,0.);}
 o=tranca(o,f,1.05,1.,1.,.024);{let n=round(f.L/.52)/f.L*TAU;let a=cos(f.s*n+1.);o=ficha(o,abs(f.d-(.122+.085*a))-.015,.015,.026,.12,1.,0.);}
 // rosa dos ventos no topo e losangos lapidados
 {let q=l-vec2f(0.,.140);let e2=estK(gira(q,.785),vec2f(.185));if(e2<1.){o=sobe(o,M(.215+.11*(1.-e2),1.,0.,.1));}o=joiaE(o,q,vec2f(.195,.330),.235,1.);}
 o=sobe(o,joia(b-vec2f(0.,.140),vec2f(.120,.190),.235,1.));o=garfo(o,b,.10,.44,.14,.25,.045,-.14,.18,1.);o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.100,.140),.22,1.));
 for(var i=0;i<2;i++){let s0=select(D,f.L*.5-D,i==1);o=joiaE(o,vec2f(sx-s0,f.d-.135),vec2f(.085,.110),.19,1.);}return o;}`,
streamer:INI+`var o=trilhos(f,0.,0.,0.);
 // pedra azul rachada por raio
 if(canal(f.d)||(f.d>.0&&f.d<.27)){let c=cela(f.s,f.L,.34);let r=h1(c.x*3.3);let e=min(.165-abs(c.y),min(f.d-.045,.262+.03*r-f.d));if(e>0.){let q=vec2f(f.s*7.,f.d*9.);let v=abs(ns(q+fbm(q)*1.6)-.5);let fe=sm(.050,.012,v)*step(.012,e);o=sobe(o,M(.085+.055*sat(e/.035)+.018*ns(q*1.7)-.03*fe,select(7.,8.,fe>.5),fe,.35));}}
 // lascas pontudas para fora
 {let c=cela(f.s+.17,f.L,.34);let r=h1(c.x*5.+1.);let H=.12+.13*r;let v=fol(vec2f(c.y,f.d),vec2f(-.05,.21),vec2f(.09,.23+H),.062,.12,.7);if(v.x<0.){o=sobe(o,M(.10+.065*sat(-v.x/.030),7.,.0,.3));}}
 // espada e cutelo encostados nas laterais de baixo
 for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let s0=f.L*.5-D*.92;let q=vec2f((f.L*.5-f.s*g)-.16,f.d-.185);if(f.s*g>0.){let w=vec2f(q.y,q.x);if(i==0){let e=max(max(-(w.x+.055),w.x-.075+.05*sm(.62,.30,w.y)*0.),max(-w.y,w.y-.62));let co=max(e,-(length(w-vec2f(.085,.17))-.040));let po=max(co,(w.x+.055)-(w.y-.0)*.9);if(po<0.){o=sobe(o,M(.225+.045*sat(-po/.026),0.,0.,.15));if(w.x<-.030){o.m=1.;}}}else{let e=espada(vec2f(w.x,.62-w.y),.62,.060);if(e.x<0.){o=sobe(o,M(.225+.045*sat(-e.x/.034)-.012*step(abs(w.x),.010),15.,0.,.2));}}
   let gu=cx(w-vec2f(0.,.64),vec2f(.105,.020))-.012;o=ficha(o,gu,.030,.045,.255,2.,.1);let ca=cx(w-vec2f(0.,.77),vec2f(.018,.11))-.012;let hh=arr(ca,.028,.045);if(hh>-1.){o=sobe(o,M(.235+hh+.008*sin(w.y*130.+w.x*40.),15.,0.,.4));}o=pingo(o,w-vec2f(0.,.90),.036,.25,2.);}}
 {let q=l-vec2f(0.,.14);let s=los(q,vec2f(.130,.270));o=chapa(o,s,.075,.13,.215,0.,.05);o=garfo(o,l,.09,.48,.12,.24,.070,-.10,.19,7.);let e=los(q,vec2f(.035,.130));if(e<0.){o=sobe(o,M(.36,8.,1.,0.));}}
 {let q=b-vec2f(0.,.14);o=garfo(o,b,.05,.30,.15,.22,.050,-.10,.24,15.);let g=gemaH(q,vec2f(.060,.215),.12);if(g>-1.){o=sobe(o,M(.25+g,4.,.8,0.));}}return o;}`,
/* ===== CONQUISTAS E BAÚ ===== */
ani:INI+`var o=trilhos(f,0.,0.,0.);if(canal(f.d)){let c=cela(f.s,f.L,.21);let y=(f.d-.122)/.072;let e=min(.105-abs(c.y),.072-abs(f.d-.122));o=M(.060+.045*sm(0.,.03,e),9.,0.,.1);let q=vec2f(c.y,f.d-.122);let ri=abs(q.x*1.0+q.y*.9+.01*sin(q.y*80.));if(h1(c.x+4.)>.45&&ri<.012*sm(.075,.0,abs(q.y))+.002){o=M(.055,8.,1.,0.);}}
 // serra em volta
 {let c=cela(f.s,f.L,.19);let k=sm(.35,1.2,sx);let v=fol(vec2f(c.y,f.d),vec2f(-.075,.215),vec2f(.070,.245+.115*k),.070,.16,.9);if(v.x<0.&&sx>.40){o=sobe(o,M(.105+.055*sat(-v.x/.024),0.,0.,.2));}}
 // três lâminas: a eliminação tripla
 for(var i=0;i<3;i++){let x=f32(i-1);let q=gira(l-vec2f(x*.10,-.02),x*.46);let e=espada(q-vec2f(0.,.03),select(.56,.70,i==1),select(.056,.072,i==1));if(e.x<0.){o=sobe(o,M(.225+.03*(1.-abs(x))+.055*sat(-e.x/.036)-.016*step(abs(q.x),.009)*step(e.y,.75),1.,0.,.1));}}
 o=garfo(o,l,.12,.60,.10,.22,.070,-.12,.20,0.);{let q=l-vec2f(0.,.115);o=chapa(o,poli(q,6.,.150),.025,.055,.305,0.,.1);let g=gemaR(q,.110,.10,6.);if(g>-1.){o=sobe(o,M(.34+g,4.,.8,0.));}}
 for(var i=0;i<3;i++){let x=f32(i-1);let v=fol(b,vec2f(x*.115,.03),vec2f(x*.150-.03,.40-.09*abs(x)),.052,.16,.8);if(v.x<0.){o=sobe(o,M(.215+.06*sat(-v.x/.03),1.,0.,.1));}}o=ficha(o,cx(b-vec2f(0.,.095),vec2f(.200,.030))-.02,.045,.05,.245,0.,.1);
 {let v=fol(vec2f(ld.x,ld.y),vec2f(-.17,.10),vec2f(.17,.10),.075,.30,.5);let w=fol(vec2f(ld.x,ld.y),vec2f(0.,.05),vec2f(0.,.40),.060,0.,.9);if(w.x<0.){o=sobe(o,M(.195+.06*sat(-w.x/.034),1.,0.,.1));}o=sobe(o,joia(ld-vec2f(0.,.125),vec2f(.056,.080),.235,0.));}return o;}`,
dup:INI+`var o=trilhos(f,1.,2.,0.);if(canal(f.d)){let P=f.L/round(f.L/.14);let x=fract(f.s/P);let a=abs(abs(x-.5)*P-abs(f.d-.122)*.55);o=M(.066,7.,0.,.1);o=chapa(o,a-.010,.009,.026,.066,1.,0.);}
 // penas de flecha em toda a volta de baixo
 {let P=.115;for(var j=floor(sb/P)+1.;j>=floor(sb/P)-2.;j-=1.){if(j<3.||j>17.){continue;}let v=fol(vec2f(sb,f.d),vec2f(j*P-.03,.20),vec2f(j*P+.13,.36),.045,-.08,.35);if(v.x<0.){o=sobe(o,M(.11+.035*sat(-v.x/.014)-.012*step(.55,fract(v.y*9.+v.z*.6))+.001*j,select(1.,16.,fract(j/3.)<.2),0.,.05));}}}
 // duas flechas cruzadas no alvo
 {let q=l-vec2f(0.,.165);let r=length(q);if(r<.215){let k=floor(r/.043);o=sobe(o,M(.225+.035*sat((.215-r)/.02)-.006*fract(r/.043),select(16.,13.,fract(k*.5)<.25),0.,0.));}o=ficha(o,abs(r-.215)-.018,.018,.03,.235,2.,0.);if(r<.040){o=sobe(o,M(.29,8.,1.,0.));}
  for(var i=0;i<2;i++){let g=f32(i)*2.-1.;let w=gira(q,g*.80);o=ficha(o,cx(w,vec2f(.0095,.40)),.0095,.018,.30+.012*f32(i),2.,.1);let po=max(abs(w.x)-.050*(1.-(-w.y-.30)/.15),-w.y-.45);let pp=max(po,.30+w.y);if(-w.y>.30&&po<0.){o=sobe(o,M(.30+.045*sat(-po/.02),1.,0.,0.));}let pe=max(abs(w.x)-.045+.0*w.y,abs(w.y-.36+abs(w.x)*.9)-.055);if(pe<0.){o=sobe(o,M(.305+.022*step(.4,fract(w.y*26.+abs(w.x)*20.)),16.,0.,0.));}}}
 for(var i=0;i<2;i++){let q=select(ld-vec2f(0.,.125),b-vec2f(0.,.135),i==1);let R=select(.075,.100,i==1);let r=length(q);o=ficha(o,abs(r-R)-.018,.018,.034,.20,2.,0.);o=ficha(o,min(cx(q,vec2f(.007,R*1.45)),cx(q,vec2f(R*1.45,.007))),.007,.014,.205,2.,0.);if(r<R*.62){let g=gemaR(q,R*.55,.07,8.);if(g>-1.){o=sobe(o,M(.205+g,4.,.6,0.));}}}return o;}`,
vet:INI+`var o=trilhos(f,15.,2.,1.);if(canal(f.d)){let P=f.L/round(f.L/.26);let x=fract((sx+abs(f.d-.122)*1.0)/P);let b1=step(x,.24);o=M(.064+.010*ns(p*22.),7.,0.,.3);if(b1>.5){o=M(.094+.012*sat(min(x,.24-x)*14.),2.,0.,.15);}}
 o=louro(o,f,.26,14.,.150,.30,2.,.12);
 // fita de medalha e divisas
 {let q=l-vec2f(0.,.12);for(var i=0;i<3;i++){let y=q.y-.115-.085*f32(i);let s=max(abs(y+abs(q.x)*.55-.06)-.026,abs(q.x)-.185+.020*f32(i));o=chapa(o,s,.014,.034,.250-.008*f32(i),2.,.05);}let e=cx(q-vec2f(0.,-.0),vec2f(.150,.115));let po=max(abs(q.x)-.150,max(-q.y-.125+abs(q.x)*.45-.045,q.y-.105));o=chapa(o,po,.024,.055,.235,15.,.1);o=chapa(o,abs(po+.028)-.007,.006,.012,.285,2.,0.);o=estrela5(o,q-vec2f(0.,-.010),.095,.285,2.);}
 {let q=b-vec2f(0.,.175);for(var i=0;i<3;i++){let x=(f32(i)-1.)*.062;o=ficha(o,cx(b-vec2f(x,.055),vec2f(.029,.085)),.02,.02,.215,select(14.,13.,i==1),.05);}o=chapa(o,poli(q,8.,.118),.020,.05,.235,2.,0.);o=cabo(o,q,.068,.275,4.,2.);}
 o=chapa(o,cx(gira(ld-vec2f(0.,.125),.785),vec2f(.062)),.018,.045,.19,2.,.05);o=estrela5(o,vec2f(-(ld.x)*sign(1.),ld.y-.125),.060,.225,15.);return o;}`,
esm:INI+`var o=trilhos(f,2.,2.,0.);
 // esmeraldas retangulares lado a lado, com quinas de ouro
 if(canal(f.d)){let P=f.L/round(f.L/.215);let x=(fract(f.s/P)-.5)*P;let q=vec2f(abs(x),abs(f.d-.122));let s=max(max(q.x-.080,q.y-.055),(q.x+q.y-.112)*.707);o=M(.066,2.,0.,.1);if(s<0.){o=M(.075+.050*min(floor(-s/.013+.6)*.28+fract(-s/.013+.6)*.10,1.),4.,.3,0.);}}
 {let c=cela(f.s,f.L,.108);o=pingo(o,vec2f(c.y,f.d-.258),.022,.09,2.);}
 {let q=vec2f(abs(sx-D),f.d-.24);for(var i=0;i<2;i++){let k=select(sx-D,sb-D,i==1);let v=fol(vec2f(abs(k),f.d),vec2f(0.,.30),vec2f(.42,.225),.060,.10,.6);if(v.x<0.){o=sobe(o,M(.13+.05*sat(-v.x/.024),2.,0.,.05));}let g=gemaR(vec2f(k,f.d-.300),.062,.08,8.);o=chapa(o,poli(vec2f(k,f.d-.300),8.,.080),.014,.036,.16,2.,0.);if(g>-1.){o=sobe(o,M(.18+g,4.,.4,0.));}}}
 for(var i=0;i<2;i++){let q=select(b,l,i==0)-vec2f(0.,.150);let k=select(.80,1.,i==0);o=garfo(o,select(b,l,i==0),.14,.56,.15,.26,.055,-.12,.19,2.);let e=abs(q)/k;let s=max(max(e.x-.130,e.y-.165),(e.x+e.y-.215)*.707)*k;o=chapa(o,s-.030,.022,.055,.225,2.,0.);if(s<0.){o=sobe(o,M(.275+.10*min(floor(-s/.024+.6)*.25+fract(-s/.024+.6)*.10,1.),4.,.5,0.));}}
 {let q=ld-vec2f(0.,.125);let e=abs(q);let s=max(max(e.x-.075,e.y-.060),(e.x+e.y-.105)*.707);o=chapa(o,s-.022,.016,.045,.20,2.,0.);if(s<0.){o=sobe(o,M(.235+.07*min(floor(-s/.014+.6)*.28,1.),4.,.4,0.));}}return o;}`,
saf:INI+`var o=trilhos(f,1.,1.,1.);
 // gotas de safira penduradas e fio de pérolas
 if(canal(f.d)){let P=f.L/round(f.L/.20);let x=(fract(f.s/P)-.5)*P;let q=vec2f(x,f.d-.122);o=M(.060,0.,0.,.2);o=chapa(o,abs(length(q)-.068)-.009,.008,.024,.064,1.,0.);let r=length(q);if(r<.052){o=M(.066+.9*sqrt(max(.052*.052-r*r,0.)),4.,.3,0.);}o=pingo(o,vec2f(abs(x)-P*.5,f.d-.122),.024,.075,13.);}
 {let P=f.L/round(f.L/.30);let c=cela(f.s,f.L,.30);let y=.250+.050*cos(c.y/P*TAU);let n=cela(f.s,f.L,.052);o=pingo(o,vec2f(n.y,(f.d-y)*.95),.021,.085,13.);o=sobe(o,joia(vec2f(c.y,f.d-.385),vec2f(.036,.066),.090,1.));}
 {let q=l-vec2f(0.,.165);let e=length(q/vec2f(.150,.190));for(var i=0;i<16;i++){let a=f32(i)/16.*TAU;o=pingo(o,q-vec2f(cos(a)*.190,sin(a)*.232),.030,.235,1.);}o=ficha(o,abs((e-1.)*.165-.012)-.022,.022,.04,.245,1.,0.);if(e<1.){let k=(1.-e);let a=atan2(q.y,q.x);let fa=abs(fract(a/TAU*10.)-.5);o=sobe(o,M(.255+.12*min(k*2.2,.62)+.018*fa*(1.-k),4.,.5,0.));}}
 o=garfo(o,l,.17,.58,.10,.24,.052,-.14,.19,1.);o=cabo(o,ld-vec2f(0.,.125),.076,.215,4.,1.);{let q=b-vec2f(0.,.150);let e=length(q);for(var i=0;i<12;i++){let a=f32(i)/12.*TAU;o=pingo(o,q-vec2f(cos(a),sin(a))*.128,.026,.225,13.);}o=cabo(o,q,.090,.225,4.,1.);}return o;}`});
/* ===== PRÊMIO DE FIM DE TEMPORADA: três faixas, a mesma peça que fica mais rica ===== */
const temp=k=>{const m=["","","1.","2.","2."][k];return INI+`var o=trilhos(f,${m},${m},${k>2?"1.":"0."});if(canal(f.d)){let P=f.L/round(f.L/${k==2?".34":".26"});let x=(fract(f.s/P)-.5)*P;let q=vec2f(x,f.d-.122);o=M(.062+.006*ns(p*30.),7.,0.,.1);let a=estK(q,vec2f(${k==2?".10,.062":".115,.068"}));if(a<1.){o=M(.075+.07*(1.-a),${k==4?"4.":m},${k==4?".5":"0."},0.);}o=pingo(o,vec2f(abs(x)-P*.5,f.d-.122),.018,.07,${m});}
 o=louro(o,f,.24,${[0,0,6,9,13][k]}.,.160,${[0,0,".20",".25",".29"][k]},${m},.12);${k>2?`{let v=asa(sx,f.d,.22,${k==3?4:7}.,.150,${k==3?".34,.22":".50,.26"},.070,.15);if(v.s<0.){o=sobe(o,M(.17+.05*sat(-v.s/.018)+.032*(1.-abs(v.y))+.001*v.i,${m},0.,0.));}}`:""}
 {let q=l-vec2f(0.,.150);${k>3?"for(var i=0;i<2;i++){let e=estK(gira(q,.785),vec2f(.27));if(e<1.){o=sobe(o,M(.215+.11*(1.-e),2.,0.,0.));}}":""}o=chapa(o,poli(q,8.,.150),.022,.05,.225,${m},0.);o=chapa(o,abs(poli(q,8.,.118))-.007,.006,.014,.27,${k==2?"0.":"1."},0.);o=estrela5(o,q,.125,.265,${k==2?"1.":"2."});o=cabo(o,q,.034,.31,4.,${m});}
 o=joiaE(o,ld-vec2f(0.,.125),vec2f(.090,.125),.20,${m});o=joiaE(o,b-vec2f(0.,.135),vec2f(${k==4?".150,.215":".120,.170"}),.215,${m});return o;}`};
for(const k of[2,3,4])A["tp"+k]=temp(k);

A.t7=A.t7.slice(0,A.t7.lastIndexOf("return o;}"))+`{let q=noTopo(p)-vec2f(0.,.150);let s=coroaS(q*.66)/.66;if(s<0.){let z=.232+.050*sat(-s/.026)-.012*step(abs(q.y*.66-.064),.026)*step(abs(q.x*.66),.19);if(z>o.h){o=M(z,2.,0.,.05);}}}return o;}`;

const TEMAS={
 t1:{n:"Aprendiz",c1:[1.,.52,.12],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.05},
 t2:{n:"Discípulo",c1:[1.,.55,.14],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.1},
 t3:{n:"Desafiante",c1:[.10,1.,.36],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.15000000000000002},
 t4:{n:"Guardião",c1:[.10,1.,.36],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.2},
 t5:{n:"Conquistador",c1:[.10,1.,.36],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.25},
 t6:{n:"Ascendente",c1:[.10,1.,.36],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.30000000000000004},
 t7:{n:"Monarca",c1:[.10,1.,.36],c2:[.035,.30,.16],c3:[1.,.80,.30],sem:0.1},
 torre:{n:"Torre",c1:[.20,.45,1.],c2:[.06,.10,.36],c3:[.75,.90,1.],sem:0.35},
 sob:{n:"Sobrevivência",c1:[1.,.17,.05],c2:[.35,.05,.02],c3:[1.,.62,.14],sem:0.6},
 boss:{n:"Boss rush",c1:[1.,.10,.42],c2:[.28,.02,.14],c3:[.72,.25,1.],sem:0.85},
 mut:{n:"Mutadores",c1:[.14,1.,.40],c2:[.05,.12,.10],c3:[.62,.22,1.],sem:0.2},
 dia:{n:"Desafio do dia",c1:[1.,.56,.08],c2:[.10,.07,.16],c3:[1.,.86,.50],sem:0.42},
 sorteio:{n:"Sorteio total",c1:[.16,.55,1.],c2:[.05,.12,.34],c3:[.90,.95,1.],sem:0.55},
 espelho:{n:"Espelho",c1:[.30,.88,1.],c2:[.10,.22,.30],c3:[.85,.97,1.],sem:0.7},
 pers:{n:"Desafios por personagem",c1:[.10,.95,.72],c2:[.03,.20,.18],c3:[1.,.78,.28],sem:0.9},
 pad:{n:"Padrão",c1:[.86,.38,.62],c2:[.13,.045,.10],c3:[1.,.80,.50],sem:0.12},
 bronze:{n:"Bronze",c1:[1.,.42,.12],c2:[.20,.08,.05],c3:[1.,.70,.40],sem:0.3},
 prata:{n:"Prata",c1:[.62,.82,1.],c2:[.10,.13,.19],c3:[1.,1.,1.],sem:0.48},
 ouro:{n:"Dourada",c1:[1.,.16,.14],c2:[.26,.03,.05],c3:[1.,.86,.40],sem:0.66},
 roxa:{n:"Violeta",c1:[.66,.18,1.],c2:[.10,.03,.15],c3:[.86,.50,1.],sem:0.15},
 floresta:{n:"Floresta",c1:[.14,.80,.36],c2:[.03,.15,.09],c3:[.85,1.,.50],sem:0.33},
 magma:{n:"Magma",c1:[1.,.22,.03],c2:[.30,.05,.02],c3:[1.,.62,.10],sem:0.5},
 natal:{n:"Natal",c1:[1.,.16,.14],c2:[.08,.24,.12],c3:[1.,.84,.42],sem:0.05},
 praia:{n:"Maré",c1:[.16,.86,.88],c2:[.03,.24,.28],c3:[.90,.97,1.],sem:0.62},
 lua:{n:"Lua Roxa",c1:[.60,.20,1.],c2:[.075,.03,.15],c3:[.36,.20,.56],sem:0.77},
 gelo:{n:"Gelo",c1:[.26,.62,1.],c2:[.08,.20,.36],c3:[.86,.95,1.],sem:0.25},
 aurora:{n:"Aurora",c1:[.20,1.,.62],c2:[.04,.20,.17],c3:[.10,.26,.44],sem:0.44},
 streamer:{n:"Streamersário",c1:[.10,.52,1.],c2:[.075,.095,.24],c3:[.35,.85,1.],sem:0.93},
 ani:{n:"Aniquilador",c1:[1.,.06,.08],c2:[.20,.01,.02],c3:[1.,.40,.16],sem:0.18},
 dup:{n:"Dupla Certeira",c1:[.10,.80,1.],c2:[.03,.10,.17],c3:[.95,.16,.16],sem:0.36},
 vet:{n:"Veterano",c1:[1.,.42,.10],c2:[.10,.12,.06],c3:[.95,.90,.80],sem:0.58},
 esm:{n:"Esmeralda",c1:[.06,1.,.38],c2:[.02,.18,.10],c3:[.75,1.,.80],sem:0.73},
 saf:{n:"Safira",c1:[.10,.32,1.],c2:[.03,.08,.28],c3:[.80,.90,1.],sem:0.88},
 tp2:{n:"Intermediária",c1:[.50,.78,1.],c2:[.09,.12,.18],c3:[1.,1.,1.],sem:0.11},
 tp3:{n:"Alta",c1:[1.,.62,.12],c2:[.20,.09,.04],c3:[1.,.86,.40],sem:0.41},
 tp4:{n:"Topo",c1:[1.,.22,.52],c2:[.24,.03,.12],c3:[1.,.82,.50],sem:0.71}};
/* efeitos em volta, por tema */
const V_COMUM=`fn brasa(p:vec2f,f:Fi,t:f32,em:f32)->vec3f{let co=abs(fract(f.s/f.L*2.-t*.16+.5)-.5)*f.L*.5;let pul=exp(-co*co*7.);return em*(u.c1.rgb*(.75+.35*sin(t*1.9+f.s*3.))+mix(u.c1.rgb,vec3f(1.),.5)*pul*2.2);}
fn cruz(q:vec2f,r:f32)->f32{let k=abs(q)/r;return exp(-dot(k,k)*9.)+exp(-k.y*26.)*exp(-k.x*3.2)+exp(-k.x*26.)*exp(-k.y*3.2);}
fn halo(co:f32,uv:vec2f)->f32{return 0.;}
/* pontos de luz que sobem: células com vida própria */
fn motes(p:vec2f,t:f32,esc:f32,vel:f32,den:f32,r:f32)->f32{var o=0.;for(var k=0;k<2;k++){let kk=f32(k);let q=vec2f(p.x+.10*sin(p.y*2.+t+kk*3.),p.y+t*vel*(1.+.4*kk))*esc*(1.+.35*kk)+kk*17.;let i=floor(q);let h=h22(i);if(h.x<den){let c=fract(q)-.5-(vec2f(h.y,fract(h.x*91.7))-.5)*.6;let l=length(c)/esc;o+=exp(-l*l/(r*r))*(.35+.65*sin(t*(2.+3.*h.y)+h.y*40.))*step(.0,1.);}}return max(o,0.);}
fn raioz(p:vec2f,a:vec2f,b:vec2f,s:f32,am:f32,w:f32)->f32{let e=b-a;let L=length(e);let x=e/L;let v=p-a;let k=dot(v,x)/L;if(k<0.||k>1.){return 0.;}let y=dot(v,vec2f(-x.y,x.x));let j=((ns(vec2f(k*L*9.,s*7.1))-.5)*1.5+(ns(vec2f(k*L*27.,s*3.3+9.))-.5)*.6)*am*sin(PI*k);let d=abs(y-j);return w*w/(d*d+w*w)*.35+exp(-d*d/(w*w)*.5);}`;
const VIVOS={
t7:`fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);let l=noTopo(p);let g=l-vec2f(0.,.135);let br=.75+.25*sin(t*1.7);
 c+=u.c1.rgb*exp(-dot(g,g)*9.)*.55*br+u.c1.rgb*exp(-abs(f.d-.15)*7.)*.10*(1.-co);
 // raio dourado da transformação, salta da pedra e corre pelas asas
 let q=floor(t*1.15);let ph=fract(t*1.15);let li=step(.35,h1(q+5.))*(exp(-ph*7.)+.7*exp(-pow((ph-.22)*18.,2.)));if(li>.01){let sg=select(-1.,1.,h1(q*3.1)>.5);var v=0.;for(var i=0;i<3;i++){let fi=f32(i);let x0=.10+.42*fi;let x1=x0+.44;v+=raioz(vec2f(f.s*sg,f.d),vec2f(x0,.24+.10*h1(q+fi)),vec2f(x1,.24+.10*h1(q+fi+1.)),q*2.+fi+floor(t*16.),.22,.0085);}v+=.7*raioz(vec2f(f.s*sg,f.d),vec2f(.30,.30),vec2f(.60,.70),q+7.+floor(t*16.),.25,.006);c+=vec3f(1.,.74,.22)*v*li*1.8;}
 // vento verde que passa entre as penas
 {let w=ns(vec2f(abs(f.s)*2.2-t*1.6,f.d*16.));let k=sm(.66,.92,w)*sm(.16,.28,f.d)*sm(.62,.34,f.d)*sm(.2,.5,abs(f.s));c+=u.c1.rgb*k*.30;}
 let s0=fract(t*.37);c+=vec3f(.85,1.,.9)*cruz(g-vec2f(-.045,.060),.13)*pow(sin(PI*s0),8.)*1.4;return vec4f(c,0.);}`,
torre:`fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);let l=noTopo(p);c+=u.c1.rgb*exp(-abs(f.d-.22)*5.)*.16*(1.-co);
 // andares de luz que sobem pela torre
 {let y=l.y-fract(t*.35)*1.0+.05;let k=exp(-y*y*900.)*sm(.34,.05,abs(l.x))*sm(.95,.7,l.y)*step(.0,l.y)*sm(.62,.45,l.y);c+=mix(u.c1.rgb,vec3f(1.),.5)*k*1.2;}
 // aros de vigia que giram por fora
 for(var i=0;i<2;i++){let fi=f32(i);let R=.36+.10*fi;let a=fract(f.s/f.L*(3.+fi)+t*(.07-.13*fi));let on=sm(.0,.02,a)*sm(.34,.30,a);c+=u.c1.rgb*exp(-abs(f.d-R)*190.)*on*.75*(1.-co)*sm(.45,.75,abs(f.s));}
 c+=mix(u.c1.rgb,u.c3.rgb,.6)*motes(p,t,3.2,.16,.40,.020)*1.3*sm(.02,.14,f.d)*sm(1.,.5,f.d);
 for(var i=0;i<3;i++){let x=f32(i-1);let w=vec2f(p.x-x*.40,-(p.y+topoY())-.30+abs(x)*.12);c+=u.c1.rgb*exp(-dot(w,w)*26.)*.45*(.8+.2*sin(t*2.+x*2.));}return vec4f(c,0.);}`,
sob:`fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);var a=0.;let k=sm(.10,.80,abs(f.s)/(f.L*.5));
 // fogo: nasce no aro, lambe para fora e sobe
 let q=vec2f(p.x*1.0,p.y+t*1.25);let w=vec2f(fbm(q*2.1+vec2f(0.,t*.3)),fbm(q*2.1+vec2f(5.2,1.3+t*.2)))-.5;let H=mix(.12,.66,k);let n=fbm(vec2f(p.x*3.4,p.y*2.1+t*1.9)+w*1.5);let e=f.d-.10-H*(n*1.55-.18);let den=sm(.05,-.22,e)*sm(-.02,.06,f.d);let qu=sat(-e/.34+.1);let fo=mix(vec3f(.75,.05,.01),mix(vec3f(1.6,.42,.05),vec3f(2.2,1.45,.55),sm(.42,.95,qu)),sm(.02,.45,qu))*den;c+=fo*mix(1.,.10,co);a=den*.55*(1.-co);
 c+=u.c1.rgb*exp(-max(f.d-.2,0.)*4.)*sm(-.03,.05,f.d)*.16*(.4+k);c+=mix(u.c3.rgb,vec3f(1.),.3)*motes(p,t,3.6,.62,.40,.013)*2.2*sm(.0,.16,f.d)*sm(1.,.35,f.d);
 let l=noTopo(p)-vec2f(0.,.14);c+=u.c1.rgb*exp(-dot(l,l)*11.)*.5*(.8+.2*sin(t*2.3));return vec4f(c,a);}`,
boss:`fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);let l=noTopo(p);
 // névoa pesada que escorre
 let n=fbm(vec2f(f.s*2.2+t*.12,f.d*3.4-t*.32)+fbm(p*2.+t*.1)*1.2);let ne=sm(.42,.86,n)*sm(.05,.20,f.d)*sm(.80,.25,f.d);c+=mix(u.c2.rgb*1.2,u.c1.rgb*.55,n)*ne*(1.-co*.85);let a=ne*.45*(1.-co);
 // pulso da coroa até as presas
 {let x=fract(t*.30)*f.L*.62;let k=exp(-pow((abs(f.s)-x)*4.5,2.))*sm(.02,.10,f.d)*sm(.55,.20,f.d)*sm(f.L*.5,f.L*.36,x);c+=u.c1.rgb*k*.55;}
 let g=l-vec2f(0.,.18);c+=u.c1.rgb*exp(-dot(g,g)*10.)*(.45+.25*sin(t*2.6));let s0=fract(t*.31);c+=vec3f(1.,.8,.92)*cruz(g-vec2f(-.03,.03),.12)*pow(sin(PI*s0),8.)*1.3;
 c+=u.c1.rgb*motes(p,t,3.,.22,.34,.015)*1.3*sm(.05,.2,f.d)*sm(1.,.4,f.d);return vec4f(c,a);}`};
/* efeito em volta montado por partes. h: brilho da pedra do topo · m: pontos de luz [tamanho da malha, subida, quantidade, raio, força, cor] · x: o que só esse tema tem */
const viv=({h=.35,m,x="",a="0."})=>`fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);var al=0.;let l=noTopo(p);let sx=abs(f.s);let g=l-vec2f(0.,.135);let br=.78+.22*sin(t*1.7+u.m.z*9.);
 c+=u.c1.rgb*exp(-dot(g,g)*10.)*${h.toFixed(2)}*br+u.c1.rgb*exp(-abs(f.d-.18)*7.)*${(h*.22).toFixed(3)}*(1.-co);${m?`c+=${m[5]}*motes(p,t,${m[0]},${m[1]},${m[2]},${m[3]})*${m[4]}*sm(.03,.16,f.d)*sm(1.,.40,f.d);`:""}
 ${x}
 let s0=fract(t*.29+u.m.z);c+=mix(u.c1.rgb,vec3f(1.),.75)*cruz(g-vec2f(-.030,.045),.11)*pow(sin(PI*s0),8.)*${Math.min(1.3,h*2.6).toFixed(2)};{let e=sm(1.,.80,max(abs(p.x)/u.q.x,abs(p.y)/u.q.y));c*=e;al*=e;}return vec4f(c,al);}`;
const C1="u.c1.rgb",C3="u.c3.rgb",BR="mix(u.c1.rgb,vec3f(1.),.6)";
const RAIO=(cor,pas,am)=>`{let q=floor(t*${pas});let ph=fract(t*${pas});let li=step(.40,h1(q+5.))*exp(-ph*6.5);if(li>.01){let sg=select(-1.,1.,h1(q*3.1)>.5);var v=0.;let ini=h1(q*7.)*f.L*.25;for(var i=0;i<3;i++){let fi=f32(i);let x0=ini+.42*fi;v+=raioz(vec2f(f.s*sg,f.d),vec2f(x0,.22+.12*h1(q+fi)),vec2f(x0+.44,.22+.12*h1(q+fi+1.)),q*2.+fi+floor(t*16.),.22,.0080);}c+=${cor}*v*li*${am};}}`;
const VENTO=k=>`{let w=ns(vec2f(sx*2.2-t*1.6,f.d*16.));c+=u.c1.rgb*sm(.66,.92,w)*sm(.16,.28,f.d)*sm(.60,.34,f.d)*sm(.2,.5,sx)*${k};}`;
const NEVOA=(cor,k,v)=>`{let n=fbm(vec2f(sx*2.2+t*.10,f.d*3.2-t*${v})+vec2f(fbm(p*2.+t*.08),fbm(p*2.+vec2f(7.,-t*.08)))*1.7);let ne=sm(.44,.88,n)*sm(.05,.20,f.d)*sm(.80,.25,f.d);c+=${cor}*ne*${k}*(1.-co*.85);al=max(al,ne*.25*(1.-co));}`;
const ORBITA=(R,n,v,k)=>`{let a=fract(f.s/f.L*${n}+t*${v});c+=u.c1.rgb*exp(-abs(f.d-${R})*170.)*sm(.0,.02,a)*sm(.36,.30,a)*${k}*(1.-co);}`;
Object.assign(VIVOS,{
t1:viv({h:.06}),t2:viv({h:.10}),t3:viv({h:.24}),t4:viv({h:.32,x:VENTO(".14")}),t5:viv({h:.40,x:VENTO(".20"),m:[3.,.18,.22,.012,.8,BR]}),t6:viv({h:.48,x:VENTO(".26")+RAIO("vec3f(1.,.74,.22)",".55","1.2"),m:[3.,.18,.28,.013,1.,BR]}),
mut:viv({h:.0,x:`let me=sm(-.10,.10,p.x+.06*sin(p.y*6.+t));let co2=mix(u.c1.rgb,u.c3.rgb,me);c+=co2*exp(-dot(g,g)*10.)*.5*br+co2*exp(-abs(f.d-.2)*5.)*.17*(1.-co);{let a=fract(f.s/f.L*2.-t*.10);let R=.36+.035*sin(f.s*7.+t*2.);c+=co2*exp(-abs(f.d-R)*90.)*sm(0.,.06,a)*sm(.62,.55,a)*.9*(1.-co);}for(var k=0;k<2;k++){let kk=f32(k);let q=vec2f(p.x+.08*sin(p.y*3.+t+kk),p.y+t*(.16+.08*kk))*(2.6+kk)+kk*13.;let h=h22(floor(q));if(h.x<.45){let r=.07+.10*h.y;let e=length(fract(q)-.5-(h-.5)*.4);c+=co2*(exp(-abs(e-r)*70.)*.9+exp(-e*e*160.)*.2)*sm(.10,.24,f.d)*sm(1.,.5,f.d)*(1.-co);}}`}),
dia:viv({h:.62,x:`{let q=l-vec2f(0.,.155);let a=atan2(q.x,q.y);let r=length(q);let ra=pow(.5+.5*sin(a*9.+t*.5),6.)+.7*pow(.5+.5*sin(a*14.-t*.33),8.);c+=mix(u.c1.rgb,u.c3.rgb,.4)*ra*exp(-r*3.2)*sm(.10,.24,r)*sm(-.06,.06,f.d)*.95*(1.-co*.6);}`,m:[3.2,.20,.36,.014,1.4,C3]}),
sorteio:viv({h:.40,x:ORBITA(".36","4.",".09",".8")+ORBITA(".44","3.","-.07",".6")+`{let n=2.*round(f.L/.62);let x=fract(f.s/f.L+.5-t*.05);let k=exp(-pow(fract(x*3.)-.5,2.)*160.);c+=u.c3.rgb*k*sm(.05,.07,f.d)*sm(.195,.175,f.d)*.55;}`,m:[3.,.16,.32,.015,1.2,BR]}),
espelho:viv({h:.50,x:`{let k=exp(-pow((dot(p,vec2f(.83,.55))+3.2-fract(t*.17)*7.5)*4.,2.));c+=mix(u.c1.rgb,vec3f(1.),.65)*k*(.12+.55*co)*sm(-.02,.04,f.d)*sm(.65,.3,f.d);}`+NEVOA("u.c1.rgb",".28",".14"),m:[3.2,.10,.36,.013,1.3,C3]}),
pers:viv({h:.48,x:`for(var i=0;i<3;i++){let x=f32(i-1);let q=vec2f(p.x-x*.235,p.y-topoY()-.150+.02*abs(x));let s1=fract(t*.4+x*.33);c+=u.c3.rgb*cruz(q-vec2f(.02,-.03),.12)*pow(sin(PI*s1),6.)*1.1;c+=u.c3.rgb*exp(-dot(q,q)*50.)*.25;}`,m:[3.1,.18,.34,.014,1.3,"mix(u.c1.rgb,u.c3.rgb,.4)"]}),
pad:viv({h:.14}),bronze:viv({h:.24,m:[3.,.15,.16,.011,.8,C1]}),prata:viv({h:.34,x:`{let s1=fract(t*.23);let a=(h1(floor(t*.23)*3.)-.5)*f.L*.8;let q=vec2f(f.s-a,f.d-.218);c+=vec3f(1.)*cruz(q,.13)*pow(sin(PI*s1),6.);}`,m:[3.,.14,.22,.012,.9,C3]}),
ouro:viv({h:.42,x:`{let q=l-vec2f(0.,.2);let a=atan2(q.x,q.y);let r=length(q);c+=u.c3.rgb*pow(.5+.5*sin(a*11.+t*.4),7.)*exp(-r*2.6)*sm(.12,.30,r)*sm(-.05,.05,f.d)*.65*(1.-co*.7);let s1=fract(t*.31);let e=(h1(floor(t*.31)*3.)-.5)*f.L*.85;c+=vec3f(1.,.95,.8)*cruz(vec2f(f.s-e,f.d-.218),.15)*pow(sin(PI*s1),6.)*1.2;}`,m:[3.3,.18,.42,.014,1.6,C3]}),
roxa:viv({h:.42,x:`for(var k=0;k<2;k++){let kk=f32(k);let q=vec2f(p.x+.16*sin(p.y*1.8+t*.7+kk*2.)+t*.05,p.y-t*(.17+.05*kk))*(2.5+kk*.8)+kk*31.;let h=h22(floor(q));if(h.x<.40){let w=gira(fract(q)-.5-(h-.5)*.4,t*(1.+h.y)+h.y*6.);let e=length(w*vec2f(1.,1.9+.8*sin(t*2.+h.y*9.)))-.085;c+=mix(u.c1.rgb,u.c3.rgb,.6)*sm(.02,-.03,e)*.85*sm(.0,.1,f.d)*sm(1.,.5,f.d)*(1.-co);}}`}),
floresta:viv({h:.22,x:`for(var k=0;k<2;k++){let kk=f32(k);let q=vec2f(p.x+.12*sin(t*.7+p.y*3.+kk),p.y+.10*sin(t*.5+p.x*3.)+t*.04)*2.6+kk*17.;let h=h22(floor(q));if(h.x<.42){let e=length(fract(q)-.5-.25*vec2f(sin(t*(.6+h.y)+h.y*9.),cos(t*(.5+h.x)+h.x*9.)));c+=u.c3.rgb*(exp(-e*e*900.)*1.8+exp(-e*e*60.)*.28)*pow(.5+.5*sin(t*(1.2+h.y)+h.y*30.),2.)*sm(-.02,.1,f.d)*sm(1.,.5,f.d);}}`}),
magma:viv({h:.70,x:`{let n=fbm(vec2f(p.x*3.6,p.y*2.2+t*1.5)+fbm(p*2.+vec2f(0.,t*.5)));let e=f.d-.14-.30*(n*1.5-.35);let q=sat(-e/.3);c+=mix(vec3f(.7,.05,.01),vec3f(1.9,.65,.10),q)*sm(.05,-.18,e)*sm(-.02,.06,f.d)*.75*(1.-co*.9);}`,m:[3.7,.55,.44,.013,2.2,C3]}),
natal:viv({h:.38,x:`for(var k=0;k<3;k++){let kk=f32(k);let q=vec2f(p.x+.07*sin(p.y*2.+t*.6+kk*2.),p.y-t*(.13+.05*kk))*(3.+kk)+kk*21.;let h=h22(floor(q));if(h.x<.36){let e=length(fract(q)-.5-(h-.5)*.6)/(3.+kk);c+=vec3f(.92,.96,1.)*exp(-e*e*9000.)*.95*sm(.02,.12,f.d)*sm(1.05,.6,f.d);}}{let c2=(fract((f.s+.07)/f.L*round(f.L/.19)+.5)-.5)*f.L/round(f.L/.19);let id=floor((f.s+.07)/f.L*round(f.L/.19)+.5);let q=vec2f(c2,f.d-.115);let on=pow(.5+.5*sin(t*2.6+id*2.1),2.);if(sx>.5){let hu=fract(id/3.);let k3=select(select(vec3f(1.,.16,.12),vec3f(1.,.78,.30),hu>.3),vec3f(.20,1.,.42),hu>.6);c+=k3*exp(-dot(q,q)*420.)*on*1.3;}}`}),
praia:viv({h:.42,x:`{let q=vec2f(f.s*3.,f.d*7.);let w=pow(1.-abs(sin(q.x+1.3*sin(q.y+t*.9)+t*.6)),5.)+pow(1.-abs(sin(q.x*1.3-1.1*sin(q.y*1.2-t*.7)-t*.5)),5.);c+=u.c3.rgb*w*.30*sm(.04,.07,f.d)*sm(.21,.17,f.d);}for(var k=0;k<2;k++){let kk=f32(k);let q=vec2f(p.x+.05*sin(p.y*5.+t*1.3+kk),p.y+t*(.20+.09*kk))*(3.+kk)+kk*13.;let h=h22(floor(q));if(h.x<.38){let r=.05+.09*h.y;let w=fract(q)-.5-(h-.5)*.4;let e=length(w);c+=mix(u.c1.rgb,vec3f(1.),.5)*(exp(-abs(e-r)*85.)*.75+exp(-dot(w-vec2f(-r*.4),w-vec2f(-r*.4))*1800.)*1.2)*sm(.10,.24,f.d)*sm(1.,.5,f.d)*(1.-co);}}`}),
lua:viv({h:.40,x:NEVOA("mix(u.c1.rgb,u.c3.rgb,.5)",".55",".05")+`{let q=floor(p*24.);let h=h22(q);if(h.x<.055){let e=length(fract(p*24.)-.5);c+=vec3f(1.,.92,.75)*exp(-e*e*60.)*pow(.5+.5*sin(t*(1.+2.*h.y)+h.y*40.),3.)*1.4*sm(.22,.32,f.d)*sm(.95,.5,f.d);}}`}),
gelo:viv({h:.50,x:NEVOA("mix(u.c1.rgb,vec3f(1.),.5)",".50","-.10")+`for(var k=0;k<2;k++){let kk=f32(k);let q=vec2f(p.x+.05*sin(p.y*3.+t*.5+kk*2.),p.y-t*(.09+.04*kk))*(3.2+kk)+kk*21.;let h=h22(floor(q));if(h.x<.34){let w=gira(fract(q)-.5-(h-.5)*.5,t*.4+h.y*6.)/(3.2+kk);c+=u.c3.rgb*cruz(w,.035)*pow(.5+.5*sin(t*1.7+h.y*30.),2.)*1.3*sm(.04,.16,f.d)*sm(1.,.5,f.d);}}`}),
aurora:viv({h:.40,x:`{let y=-p.y;for(var i=0;i<3;i++){let fi=f32(i);let w=ns(vec2f(p.x*1.4+t*.16*(fi-1.)+fi*7.,t*.11+fi*3.))-.5;let e=f.d-.24-.09*fi-w*.22;let k=exp(-max(e,0.)*(5.5-fi))*sm(-.06,.02,e);let ra=.55+.45*ns(vec2f(f.s*14.+fi*5.,t*.6));let cor=mix(u.c1.rgb,mix(vec3f(.25,.45,1.),vec3f(.75,.30,1.),fi*.5),sat(max(e,0.)*2.6));c+=cor*k*ra*.36*sm(-.5,.75,y/topoY())*(1.-co*.9);}}`,m:[3.,.08,.30,.012,1.2,BR]}),
streamer:viv({h:.55,x:RAIO("mix(u.c1.rgb,vec3f(1.),.45)","1.4","1.7")+RAIO("u.c3.rgb","1.05","1.1").replace("q*3.1","q*5.7")+`{let n=fbm(vec2f(p.x*4.2,p.y*2.6+t*1.4)+fbm(p*2.6+vec2f(3.,t*.6)));let e=f.d-.22-.34*(n*1.7-.62);let q=sat(-e/.22);c+=mix(u.c1.rgb*.55,u.c3.rgb*1.5,q)*sm(.03,-.10,e)*sm(.16,.27,f.d)*.85*(1.-co);}`,m:[3.4,.30,.34,.013,1.6,C3]}),
ani:viv({h:.55,x:`{let q=floor(t*.42);let ph=fract(t*.42);for(var i=0;i<3;i++){let x=f32(i-1);let k=sat((ph-.05-.05*f32(i))*7.);let ap=exp(-max(ph-.20,0.)*7.)*step(.05+.05*f32(i),ph);let w=gira(p-vec2f(x*.30*u.q.x*.5,0.),.42);let y=w.y/u.q.y;let co_=sm(-1.05,-.9,y)*step(y,-1.+2.2*k);c+=mix(u.c1.rgb,vec3f(1.),.35)*exp(-abs(w.x)*130./(.4+.6*sm(1.,.0,abs(y))))*co_*ap*sm(-.02,.05,f.d)*1.5;}}`+NEVOA("u.c1.rgb*.6",".55",".24"),m:[3.3,.36,.34,.012,1.6,C1]}),
dup:viv({h:.40,x:`{let q=l-vec2f(0.,.165);let r=length(q);let k=fract(t*.5);c+=u.c1.rgb*exp(-pow((r-mix(.55,.215,k))*26.,2.))*k*.8*(1.-co*.5);let a=gira(q,t*.5);let m2=min(abs(a.x),abs(a.y));c+=u.c1.rgb*exp(-abs(r-.30)*150.)*sm(.10,.13,m2)*.85;c+=u.c3.rgb*exp(-r*r*260.)*(.7+.5*sin(t*5.));}`+ORBITA(".34","2.",".14",".7")}),
vet:viv({h:.30,x:`{let s1=fract(t*.26);let e=(h1(floor(t*.26)*3.)-.5)*f.L*.85;c+=vec3f(1.,.9,.7)*cruz(vec2f(f.s-e,f.d-.218),.13)*pow(sin(PI*s1),6.);}`,m:[3.,.20,.30,.013,1.2,C1]}),
esm:viv({h:.50,x:`{let P=f.L/round(f.L/.215);let id=floor(f.s/P);let k=pow(sat(sin(t*1.3-id*.55)),12.);c+=mix(u.c1.rgb,vec3f(1.),.4)*k*sm(.05,.08,f.d)*sm(.19,.165,f.d)*.9;}`,m:[3.,.14,.30,.014,1.2,BR]}),
saf:viv({h:.50,x:`{let P=f.L/round(f.L/.20);let id=floor(f.s/P);let q=vec2f((fract(f.s/P)-.5)*P,f.d-.122);let k=pow(sat(sin(t*1.2+id*1.9)),16.);c+=vec3f(.8,.9,1.)*cruz(q-vec2f(-.015),.10)*k*1.1;}`+ORBITA(".47","2.",".06",".55"),m:[3.,.12,.30,.014,1.2,C3]}),
tp2:viv({h:.24}),tp3:viv({h:.36,m:[3.,.16,.28,.013,1.2,C3]}),tp4:viv({h:.52,x:`{let q=l-vec2f(0.,.15);let a=atan2(q.x,q.y);let r=length(q);c+=mix(u.c1.rgb,u.c3.rgb,.5)*pow(.5+.5*sin(a*10.+t*.45),7.)*exp(-r*2.6)*sm(.12,.30,r)*sm(-.05,.05,f.d)*.8*(1.-co*.7);}`,m:[3.3,.20,.44,.014,1.8,C3]})});
const ESTILOS={a:{comum:PECAS,temas:A,vivo:V_COMUM,vivos:VIVOS}};
/* como cada uma é liberada hoje no jogo */
const GRUPOS=[["Ranqueada",["t1","t2","t3","t4","t5","t6","t7"],"Temporada 1. É uma peça só, que cresce com o rank: do ferro simples do Aprendiz às asas e à coroa do Monarca."],
["Modo PvE",["torre","sob","boss","mut","dia","sorteio","espelho","pers"],"Temporada 1, uma para cada modo."],
["Maestria",["pad","bronze","prata","ouro"],"A padrão e as três que vêm da Maestria."],
["Presentes",["roxa","floresta","magma","natal","praia","lua","gelo","aurora","streamer"],"As nove temáticas do perfil, incluindo a exclusiva do Streamersário."],
["Conquistas",["ani","dup","vet","esm","saf"],"Hoje são a moldura padrão com outra cor. Agora cada uma tem arte própria."],
["Fim de temporada",["tp2","tp3","tp4"],"Os três prêmios de fim de temporada. Hoje também são a padrão com outra cor."]];

/* Molduras e bordas do Ânima. O relevo é esculpido uma vez numa textura; por quadro só entram a luz, o brilho e os efeitos do tema. */
/* placa: passe a que o jogo já abriu. Sem ela, abre uma (só a prévia faz isso) */
async function molduras(aoPerder,placa){let d=placa;if(!d){const ad=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});if(!ad)throw Error("sem WebGPU");d=await ad.requestDevice()}const fmt=navigator.gpu.getPreferredCanvasFormat(),TU=GPUTextureUsage,BU=GPUBufferUsage;d.lost.then(x=>aoPerder?.(x.message));
 const VT=`@vertex fn tela(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{let c=vec2f(f32((i<<1u)&2u),f32(i&2u));return vec4f(c*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);}\n`;
 const mod=async c=>{const m=d.createShaderModule({code:c}),e=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(e.length)throw Error(e.slice(0,4).map(x=>x.lineNum+":"+x.linePos+" "+x.message+" « "+(c.split("\n")[x.lineNum-1]||"").slice(Math.max(0,x.linePos-70),x.linePos+50)).join("\n"));return m};
 const L0=d.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,buffer:{}}]}),L1=d.createBindGroupLayout({entries:[0,1,2].map(binding=>({binding,visibility:GPUShaderStage.FRAGMENT,texture:{}})).concat({binding:3,visibility:GPUShaderStage.FRAGMENT,sampler:{}})}),PL0=d.createPipelineLayout({bindGroupLayouts:[L0]}),LR=d.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.FRAGMENT,texture:{sampleType:"unfilterable-float"}}]}),PLR=d.createPipelineLayout({bindGroupLayouts:[L0,LR]}),PL=d.createPipelineLayout({bindGroupLayouts:[L0,L1]}),sl=d.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4}),FT=["rgba8unorm","rgba16float","rgba16float"];
 const pipe=async(layout,code,ent,alvos)=>{const module=await mod(code);return d.createRenderPipelineAsync({layout,vertex:{module,entryPoint:"tela"},fragment:{module,entryPoint:ent,targets:alvos.map(format=>({format}))},primitive:{topology:"triangle-list"}})};
 const PM=await pipe(d.createPipelineLayout({bindGroupLayouts:[L1]}),VT+MIP_WGSL,"mip",FT),cx=new Map(),um=(k,f)=>{let p=cx.get(k);if(!p){p=f();cx.set(k,p)}return p};
 const passa=(e,p,vs,gs)=>{const r=e.beginRenderPass({colorAttachments:vs.map(view=>({view,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}))});r.setPipeline(p);gs.forEach((g,i)=>r.setBindGroup(i,g));r.draw(3);r.end()};
 /* card = quadro vertical; roda = perfil. meio = metade do quadro desenhado, em unidades (1 = raio da abertura da roda) */
 const FORMA={roda:{t:0,meio:[2,2],ab:[1,1]},card:{t:1,meio:[2.03,2.53],ab:[1.109,1.481]},icone:{t:0,meio:[1,1],ab:[1,1]}};
 /* relevos já esculpidos: quem está em uso fica; dos parados, só os 12 últimos */
 const TX=new Map(),poda=()=>{let n=0;[...TX].reverse().forEach(([k,o])=>{if(!o.uso&&++n>12){TX.delete(k);o.tx.forEach(t=>t.destroy())}})};
 async function peca(cv,forma,est,tema){const F0=FORMA[forma],T=TEMAS[tema],E=ESTILOS[est],W=[208,320,448,656].find(x=>x>=cv.width*1.2)||656,H=Math.round(W*F0.meio[1]/F0.meio[0]),n=6,ub=d.createBuffer({size:96,usage:BU.UNIFORM|BU.COPY_DST}),g0=d.createBindGroup({layout:L0,entries:[{binding:0,resource:{buffer:ub}}]}),D=new Float32Array(24);
  D.set([W,H,0,F0.t,...T.c1,1,...T.c2,1,...T.c3,1,...F0.meio,...F0.ab,0,0,T.sem||0,1]);
  const ch=forma+tema+W,pr=E.esc&&await um("r"+est+tema,()=>pipe(PL0,VT+BASE_WGSL+FORMAS_WGSL+E.comum+E.temas[tema]+RELEVO_WGSL,"alto",["rgba32float"])),pb=pr?await um("b"+est,()=>pipe(PLR,VT+BASE_WGSL+E.esc,"esculpe",FT)):await um("b"+est+tema,()=>pipe(PL0,VT+BASE_WGSL+FORMAS_WGSL+E.comum+E.temas[tema]+ESCULPE_WGSL,"esculpe",FT)),
   pv=await um("v"+est+tema,()=>pipe(PL,VT+BASE_WGSL+(E.vivo||"")+E.vivos[tema]+(E.base||VIVO_WGSL),"vivo",[fmt])),ctx=cv.getContext("webgpu");ctx.configure({device:d,format:fmt,alphaMode:"premultiplied",usage:window.MANUAL?17:16});
  let O=TX.get(ch);if(!O){d.queue.writeBuffer(ub,0,D);const tx=FT.map(format=>d.createTexture({size:[W,H],format,mipLevelCount:n,usage:TU.RENDER_ATTACHMENT|TU.TEXTURE_BINDING})),e=d.createCommandEncoder(),v=k=>tx.map(t=>t.createView({baseMipLevel:k,mipLevelCount:1}));let tr;if(pr){tr=d.createTexture({size:[W*2,H*2],format:"rgba32float",usage:TU.RENDER_ATTACHMENT|TU.TEXTURE_BINDING});passa(e,pr,[tr.createView()],[g0]);passa(e,pb,v(0),[g0,d.createBindGroup({layout:LR,entries:[{binding:0,resource:tr.createView()}]})])}else passa(e,pb,v(0),[g0]);for(let k=1;k<n;k++)passa(e,PM,v(k),[d.createBindGroup({layout:L1,entries:[...v(k-1),sl].map((resource,binding)=>({binding,resource}))})]);d.queue.submit([e.finish()]);tr?.destroy();O={tx,uso:0,g:d.createBindGroup({layout:L1,entries:[...tx.map(t=>t.createView()),sl].map((resource,binding)=>({binding,resource}))})};TX.set(ch,O)}O.uso++;let fim=0;
  return{ctx,solta(){if(fim)return;fim=1;O.uso--;TX.delete(ch);TX.set(ch,O);poda();ub.destroy();ctx.unconfigure()},quadro(t,ix=0,iy=0){D[0]=cv.width;D[1]=cv.height;D[2]=t;D[20]=ix;D[21]=iy;d.queue.writeBuffer(ub,0,D);const e=d.createCommandEncoder();passa(e,pv,[ctx.getCurrentTexture().createView()],[g0,O.g]);d.queue.submit([e.finish()]);return d.queue.onSubmittedWorkDone()}}}
 return{peca,device:d,fmt,FORMA}}

/* Põe a moldura ou a borda viva por cima da imagem parada de quem tem data-viva="roda:tema" ou "card:tema".
   A imagem parada é sempre a base: se não puder animar, ela continua lá.
   op.dev()   → promessa com a placa que o jogo já abriu
   op.pode()  → false = só imagens paradas (Médio, Leve, sem WebGPU, modo de compatibilidade, reduzir movimento)
   op.pausa() → true = para de desenhar sem tirar nada (ultimate tocando) */
function moldurasVivas({dev,pode,pausa=()=>false,max=6,min=120}){
 const V=new Map();let K=null,abrindo=0,quedas=0,rs=1,teto=max,girando=0,voo=0,n=0,t0=0,suja=0;
 const tira=o=>{o.x&&o.x.solta();o.cv&&o.cv.remove();o.im.style.removeProperty("visibility");o.x=o.cv=null;o.vez++};
 const mede=o=>{const r=Math.min(devicePixelRatio||1,2)*rs;o.cv.width=Math.max(2,Math.round(o.im.offsetWidth*r));o.cv.height=Math.max(2,Math.round(o.im.offsetHeight*r))};
 const ganha=async o=>{const vez=o.vez,[forma,tema]=o.id.split(":");o.cv=document.createElement("canvas");o.cv.className=o.im.className+" viva";o.cv.setAttribute("aria-hidden","true");o.cv.style.cssText=o.im.style.cssText;mede(o);
  try{const x=await K.peca(o.cv,forma,ESTILOS.m.temas[tema]?"m":"a",tema);await x.quadro(performance.now()/1000);/* 24/12: só entra com o primeiro quadro pronto; com a placa ocupada a moldura sumia */if(o.vez!==vez||!K)return x.solta();o.x=x;o.im.after(o.cv);o.im.style.setProperty("visibility","hidden","important");gira()}catch(e){console.warn("moldura viva",o.id,e);tira(o);o.ruim=1}};
 const cabe=o=>{const r=o.im.getBoundingClientRect();o.w=r.width;return r.width>=min&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&!o.im.closest(".lk")&&(!o.im.checkVisibility||o.im.checkVisibility())};
 function escolhe(){suja=0;const vale=pode()&&teto>0&&quedas<2&&!document.hidden,novas=[...document.querySelectorAll("img[data-viva]")].filter(im=>!V.has(im)||V.get(im).id!==im.dataset.viva);
  novas.forEach(im=>{const a=V.get(im);if(a)tira(a);V.set(im,{im,id:im.dataset.viva,vez:0,x:null,cv:null})});
  /* a tela foi refeita: a peça que já estava viva passa para a imagem nova, sem piscar */
  for(const[im,o]of V)if(!im.isConnected){const h=vale&&o.x&&novas.map(k=>V.get(k)).find(k=>!k.x&&!k.cv&&k.id===o.id&&Math.abs(k.im.offsetWidth-o.w)<2);
   if(h){h.x=o.x;h.cv=o.cv;h.cv.style.cssText=h.im.style.cssText;h.im.after(h.cv);h.im.style.setProperty("visibility","hidden","important");o.x=o.cv=null}else tira(o);V.delete(im)}
  if(!vale){V.forEach(o=>o.cv&&tira(o));return}
  if(!V.size)return;
  if(!K){if(!abrindo){abrindo=1;dev().then(d=>molduras(()=>{K=null;quedas++;V.forEach(tira)},d)).then(k=>{K=k;abrindo=0;escolhe()},()=>{quedas=9;abrindo=0})}return}
  const L=[...V.values()].filter(o=>!o.ruim&&cabe(o)).sort((a,b)=>b.w-a.w).slice(0,teto);
  V.forEach(o=>o.cv&&!L.includes(o)&&tira(o));L.forEach(o=>o.cv||ganha(o))}
 /* se a placa não segurar 60: primeiro menos pontos, depois menos peças, por fim só imagens */
 const chegou=()=>{voo--;const a=performance.now();if(!n++)t0=a;if(n<20)return;const ms=(a-t0)/19;n=0;if(ms<19||ms>900)return;
  if(rs>.6){rs=Math.max(.6,rs*Math.max(.7,Math.sqrt(16/ms)));V.forEach(o=>o.x&&mede(o))}else{teto=teto>1?teto>>1:0;escolhe()}};
 function gira(){if(!girando){girando=1;n=0;requestAnimationFrame(passo)}}
 function passo(t){const L=[...V.values()].filter(o=>o.x&&o.cv.isConnected);if(!L.length||document.hidden){girando=0;return}requestAnimationFrame(passo);if(pausa()){n=0;return}if(voo>1)return;voo++;Promise.all(L.map(o=>o.x.quadro(t/1000))).then(chegou,chegou)}
 new MutationObserver(()=>{if(!suja){suja=1;requestAnimationFrame(escolhe)}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["data-viva"]});
 addEventListener("scroll",()=>{if(!suja){suja=1;setTimeout(escolhe,120)}},{capture:true,passive:true});document.addEventListener("visibilitychange",()=>{escolhe();gira()});addEventListener("resize",()=>{V.forEach(tira);escolhe()});setInterval(escolhe,700);escolhe();
 return{estado:()=>({vivas:[...V.values()].filter(o=>o.x).length,imagens:V.size,rs,teto})}}

/* ===== 25/12: Fenda (As camadas) e Dupla (Trocar time). Estilo à parte: as outras 36 não mudam em nada ===== */
TEMAS.fenda={"sem": 0.35, "c1": [0.47, 0.13, 1], "c2": [0.17, 0.085, 0.31], "c3": [0.22, 1, 0.66], "n": "Fenda"};TEMAS.dupla={"sem": 0.79, "c1": [0.06, 0.86, 0.92], "c2": [0.02, 0.25, 0.3], "c3": [1, 0.46, 0.09], "n": "Dupla"};
const RELEVO_WGSL=`@fragment fn alto(@builtin(position) v:vec4f)->@location(0) vec4f{let r=relevo((v.xy/(u.r.xy*2.)*2.-1.)*u.q.xy);return vec4f(r.h,r.m,r.e,r.g);}`;
ESTILOS.m={comum:PECAS+`fn jc(p:vec2f,b:vec2f,z:f32,met:f32,gem:f32)->M{let s=los(p,b);var o=M(NADA,0.,0.,0.);let a=arr(abs(s-.018)-.026,.026,.05);if(a>-1.){o=M(z+a,met,0.,0.);}let g=gemaH(p,b*.94,.11);if(g>-1.){o=sobe(o,M(z+g-.015,gem,.35,0.));}return o;}

fn cristal(o:M,q:vec2f,w:f32,H:f32,z:f32,m:f32)->M{let s=max(abs(q.x)-w*min(1.,(H-q.y)/(H*.40)),-q.y);if(s>0.){return o;}return sobe(o,M(z+w*1.35*min(min((q.x/w+1.1)*1.05,(1.1-q.x/w)*.70),1.),m,.45,0.));}

fn cabeca(o0:M,h:vec2f,t:f32,z:f32,met:f32,cri:f32)->M{let q=h/t;let y=abs(q.y);var o=o0;let s=max(y-.60*(1.-(q.x+.12)/1.12),-(q.x+.12+.55*y-.0));let s2=s*t*.8;if(s2<0.&&q.x<1.){let fio=sat(-s2/(t*.085));o=sobe(o,M(z+t*.20*fio+t*.07*(1.-y),met,0.,.05));if(-s2>t*.12){o=M(z+t*(.16+.17*sat((-s2/t-.12)*5.)*(1.-.75*y)-.035*step(.80,fract(q.x*3.2-y*1.6))),cri,.45,0.);}}return o;}
`,temas:{fenda:`fn relevo(p:vec2f)->M{let f=fita(p);let sx=abs(f.s);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);let D=diag(f.L);let sb=f.L*.5-sx;var o=trilhos(f,0.,1.,0.);o=placasV(o,f,.21,9.,1.);
 // três camadas de cristal: cada uma maior que a anterior, do topo para a base
 let te=f.L*.5;let u0=(sx-.30)/(te-.30);
 for(var fi=0;fi<2;fi++){let P=select(.118,.150,fi==1);let c0=floor(f.s/P);for(var i=-1;i<2;i++){let j=c0+f32(i);let s0=(j+.5)*P;let k=(abs(s0)-.30)/(te-.30);if(k<.03){continue;}let ca=min(floor(k*3.),2.);let r=h1(j*3.9+f32(fi)*40.);let r2=h1(j*6.1+f32(fi)*23.);let H=(.115+.105*ca)*(.62+.62*r)*select(1.,1.22,fi==0);let q=gira(vec2f(f.s-s0,f.d-.17),(r2-.5)*.55+.12*sign(f.s));o=cristal(o,q,(.030+.009*ca)*(.8+.4*r2),H+.05,select(.150,.110,fi==0)+.02*r,select(select(10.,11.,ca<.5),13.,r>.93));}}
 for(var i=1;i<3;i++){let s0=.30+(te-.30)*f32(i)/3.;let q=vec2f(sx-s0,f.d-.135);o=chapa(o,cx(q,vec2f(.040,.150)),.022,.055,.185,2.,.1);o=sobe(o,jc(q,vec2f(.040,.088),.225,1.,select(4.,11.,i==1)));}
 // as camadas empilhadas, atravessadas pelo raio
 for(var i=0;i<3;i++){let k=f32(i);let q=l-vec2f(0.,.045+.150*k);let w=vec2f(.345-.075*k,.118-.018*k);let z=.215+.030*k;let s=los(q,w);let s2=los(q+vec2f(0.,.050),w);if(min(s,s2)<0.){o=sobe(o,M(z+.03,0.,0.,.2));}if(s<0.){o=sobe(o,M(z+.05+.035*sat(-s/.016),select(1.,2.,i==1),0.,.05));if(s<-.030){o=M(z+.055+.03*sat((-s-.03)/.04),select(10.,11.,i==2),.55,0.);}}}
 {let a=seg(l,vec2f(.060,.68),vec2f(-.040,.43));let c=seg(l,vec2f(-.040,.43),vec2f(.050,.36));let e=seg(l,vec2f(.050,.36),vec2f(-.035,-.03));var d=min(min(a.x-.026*(.25+a.y*.75),c.x-.026),e.x-.026*(1.-.75*e.y));o=ficha(o,d-.016,.016,.03,.345,2.,0.);if(d<0.){o=sobe(o,M(.39,8.,1.,0.));}}
 for(var i=0;i<5;i++){let x=f32(i-2);o=cristal(o,gira(b-vec2f(x*.060,.08),x*.27),.060-.007*abs(x),.44-.075*abs(x),.235-.010*abs(x),10.);}o=garfo(o,b,.10,.48,.11,.21,.048,-.14,.26,1.);o=sobe(o,jc(b-vec2f(0.,.115),vec2f(.072,.095),.32,2.,11.));
 return o;}`,dupla:`fn relevo(p:vec2f)->M{let f=fita(p);let sx=abs(f.s);let l=noTopo(p);let b=naBase(p);let ld=noLado(p);let D=diag(f.L);let sb=f.L*.5-sx;let es=f.s<0.;let met=select(2.,1.,es);let cri=select(11.,10.,es);let gem=select(11.,4.,es);let luz=select(17.,8.,es);var o=trilhos(f,0.,0.,0.);
 // turbina no aro: tudo gira para o mesmo lado
 if(canal(f.d)){let P=f.L/round(f.L/.150);let x=fract((f.s-(f.d-.122)*1.25)/P);let fr=sm(.13,.05,x);o=M(.052+.058*x*sm(0.,.12,1.-x)-.0*fr,select(met,luz,fr>.5),fr,.15);}
 // dois rastros de lâminas que se perseguem: cada um termina na ponta de flecha
 let te=f.L*.5;let k=select(f.s/te,(f.s+te)/te,es);
 {let P=.118;let q0=k*te;let H=mix(.05,.235,pow(k,1.15));for(var i=2;i>=-1;i--){let j=floor(q0/P)+f32(i);let s0=j*P;let kk=s0/te;if(kk<.05||kk>.93){continue;}let Hj=mix(.06,.300,pow(kk,1.1));let v=fol(vec2f(q0,f.d),vec2f(s0+.04,.185),vec2f(s0-.20-.10*kk,.215+Hj),.050+.032*kk,.14,.60);if(v.x<0.){o=sobe(o,M(.110+.055*sat(-v.x/.022)+.028*(1.-abs(v.z))+.0010*(j),select(met,cri,v.y>.34),.55*v.y,.05));}}
  let co=max(abs(f.d-.222)-(.018+.030*k),.04-k);let a=arr(co,.030,.050);if(a>-1.){o=sobe(o,M(.165+.03*k+a,met,0.,.05));if(abs(f.d-.222)<.007+.006*k){o=M(.215+.03*k,luz,.9,0.);}}}
 for(var i=0;i<2;i++){let s0=select(0.,te,i==1);var ds=f.s-s0;if(ds<-te){ds+=f.L;}let la=select(l,b,i==1);let fr=select(1.,-1.,i==1);let h=vec2f(mix(ds,la.x*fr,.75),la.y-.200);if(abs(ds)<.9){o=cabeca(o,h-vec2f(-.085,0.),.470,.225,select(1.,2.,i==1),select(10.,11.,i==1));o=cabo(o,h-vec2f(.045,0.),.058,.375,13.,select(1.,2.,i==1));}}
 return o;}`},vivo:V_COMUM+`fn diagV(L:f32)->f32{return select(L*.125,u.q.z-RC+.204,u.r.w>.5);}fn sb_(f:Fi)->f32{return f.L*.5-abs(f.s);}`,vivos:{fenda:`fn cb_(p:vec2f)->vec3f{return mix(u.c1.rgb,vec3f(1.),.12);}fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);var al=0.;let l=noTopo(p);let sx=abs(f.s);let g=l-vec2f(0.,.135);let br=.78+.22*sin(t*1.7+u.m.z*9.);
 c+=u.c1.rgb*exp(-dot(g,g)*10.)*0.60*br+u.c1.rgb*exp(-abs(f.d-.18)*7.)*0.132*(1.-co);c+=mix(u.c1.rgb,vec3f(1.),.6)*motes(p,t,3.2,0.2,0.4,0.015)*1.6*sm(.03,.16,f.d)*sm(1.,.40,f.d);
 {let te=(sx-.30)/(f.L*.5-.30);let on=pow(sat(sin(t*1.5-floor(sat(te)*2.99)*1.4)),5.);c+=mix(u.c1.rgb,vec3f(1.),.35)*on*sm(.12,.24,f.d)*exp(-max(f.d-.24,0.)*5.)*.42*step(0.,te);}{let h=u.c1.rgb*exp(-dot(l-vec2f(0.,.4),l-vec2f(0.,.4))*7.);c+=h*.5*br;}{let ph=fract(t*.45);let y=l.y-mix(.75,-.05,sat(ph*4.));c+=vec3f(.95,.88,1.)*exp(-abs(l.x)*34.-y*y*40.)*step(ph,.25)*1.6;}
 let s0=fract(t*.29+u.m.z);c+=mix(u.c1.rgb,vec3f(1.),.75)*cruz(g-vec2f(-.030,.045),.11)*pow(sin(PI*s0),8.)*1.30;{let e=sm(1.,.80,max(abs(p.x)/u.q.x,abs(p.y)/u.q.y));c*=e;al*=e;}return vec4f(c,al);}`,dupla:`fn cb_(p:vec2f)->vec3f{let c=mix(u.c1.rgb,u.c3.rgb,sm(-.22,.22,p.x));return c;}fn fora(p:vec2f,f:Fi,t:f32,co:f32,gc:vec4f)->vec4f{var c=vec3f(0.);var al=0.;let l=noTopo(p);let sx=abs(f.s);let g=l-vec2f(0.,.135);let br=.78+.22*sin(t*1.7+u.m.z*9.);
 c+=u.c1.rgb*exp(-dot(g,g)*10.)*0.00*br+u.c1.rgb*exp(-abs(f.d-.18)*7.)*0.000*(1.-co);c+=mix(mix(u.c1.rgb,u.c3.rgb,sm(-.30,.30,p.x)),vec3f(1.),.5)*motes(p,t,3,0.12,0.3,0.013)*1.3*sm(.03,.16,f.d)*sm(1.,.40,f.d);
 {let cl=mix(u.c1.rgb,u.c3.rgb,sm(-.30,.30,p.x));c+=cl*exp(-abs(f.d-.18)*6.)*.13*(1.-co);}{let a=fract(.5+f.s/f.L*2.+t*-.16);c+=u.c1.rgb*exp(-abs(f.d-.47)*170.)*sm(.0,.02,a)*sm(.36,.30,a)*.85*(1.-co);}{let te=f.L*.5;let k=fract(f.s/f.L*2.);let hd=pow(k,2.);let cl=select(u.c3.rgb,u.c1.rgb,f.s<0.);let n=ns(vec2f(f.s*5.-t*3.4,f.d*15.));c+=cl*sm(.58,.92,n)*sm(.22,.34,f.d)*sm(.72,.40,f.d)*(.25+.75*hd)*.60*(1.-co*.6);}for(var i=0;i<2;i++){let w=select(l,naBase(p),i==1)-vec2f(0.,.20);c+=select(u.c1.rgb,u.c3.rgb,i==1)*exp(-dot(w,w)*9.)*.55*br;}
 let s0=fract(t*.29+u.m.z);c+=mix(u.c1.rgb,vec3f(1.),.75)*cruz(g-vec2f(-.030,.045),.11)*pow(sin(PI*s0),8.)*0.00;{let e=sm(1.,.80,max(abs(p.x)/u.q.x,abs(p.y)/u.q.y));c*=e;al*=e;}return vec4f(c,al);}`},esc:`struct O{@location(0) a:vec4f,@location(1) b:vec4f,@location(2) c:vec4f};
@group(1) @binding(0) var tr:texture_2d<f32>;fn rel(c:vec2i)->M{let q=textureLoad(tr,clamp(c,vec2i(0),vec2i(textureDimensions(tr))-1),0);return M(q.x,q.y,q.z,q.w);}fn alt(p:vec2f)->f32{return max(rel(vec2i(floor((p/u.q.xy*.5+.5)*u.r.xy*2.))).h,-.02);}
struct Mt{c:vec3f,r:f32,m:f32};
fn mat_(m:f32,p:vec2f,f:Fi,g:f32)->Mt{let gr=fbm(p*7.+3.);let fi=ns(vec2f(f.s*8.,f.d*160.));let ma=ns(p*38.);var o=Mt(vec3f(.16,.18,.22),.42,1.);
 if(m<.5){o=Mt(mix(vec3f(.115,.125,.150),vec3f(.25,.27,.31),gr)*(.85+.25*fi),.40+.18*ma,1.);}else if(m<1.5){o=Mt(mix(vec3f(.56,.60,.68),vec3f(.86,.89,.95),gr)*(.88+.18*fi),.24+.14*ma,1.);}
 else if(m<2.5){o=Mt(mix(vec3f(.80,.50,.17),vec3f(1.,.78,.36),gr),.25+.14*ma,1.);}else if(m<3.5){o=Mt(mix(vec3f(.24,.235,.25),vec3f(.50,.485,.47),gr*.75+ma*.3),.88,0.);}
 else if(m<4.5){o=Mt(u.c1.rgb*.42,.05,2.);}else if(m<5.5){o=Mt(mix(vec3f(.80,.72,.58),vec3f(.38,.27,.19),sat(g*.9+gr*.35-.1)),.46,0.);}
 else if(m<6.5){o=Mt(mix(vec3f(.030,.026,.028),vec3f(.115,.095,.090),gr),.68,.35);}else if(m<7.5){o=Mt(u.c2.rgb*(.55+.6*gr),.20,.35);}else if(m<8.5){o=Mt(u.c1.rgb*.35,.5,0.);}
 else if(m<9.5){o=Mt(mix(vec3f(.020,.014,.026),vec3f(.085,.050,.095),gr),.10+.08*ma,.55);}else if(m<10.5){o=Mt(mix(u.c1.rgb*.30,u.c1.rgb*.62,gr),.06,2.);}else if(m<11.5){o=Mt(mix(u.c3.rgb*.40,u.c3.rgb*.8,gr),.06,2.);}
 else if(m<12.5){o=Mt(mix(vec3f(.045,.16,.035),vec3f(.20,.42,.10),gr),.42,.12);}else if(m<13.5){o=Mt(mix(vec3f(.78,.76,.80),vec3f(.97,.95,.96),gr),.22,.12);}else if(m<14.5){o=Mt(mix(vec3f(.30,.010,.022),vec3f(.62,.045,.060),gr),.46,.18);}
 else if(m<15.5){o=Mt(mix(vec3f(.42,.19,.09),vec3f(.86,.47,.27),gr),.28+.16*ma,1.);}else if(m<16.5){o=Mt(u.c3.rgb*(.50+.55*gr),.24,.30);}else if(m<17.5){o=Mt(u.c3.rgb*.35,.5,0.);}else if(m<19.){o=Mt(vec3f(.35,.03,.06),.5,0.);}else{o=Mt(vec3f(.75,.72,.66),.4,0.);}
 o.c*=1.-.45*g*(1.-gr);return o;}
fn um_(k:vec2i)->O{let p=((vec2f(k)+.5)/(u.r.xy*2.)*2.-1.)*u.q.xy;let r=rel(k);let f=fita(p);var o:O;if(r.h<-1.){o.a=vec4f(0.);o.b=vec4f(0.,0.,.5,0.);o.c=vec4f(1.,0.,0.,-1.);return o;}
 let e=u.q.x/u.r.x;let ce=e*2.86;let A=rel(k+vec2i(1,0));let B=rel(k-vec2i(1,0));let C=rel(k+vec2i(0,1));let D=rel(k-vec2i(0,1));let li=.030;
 // só conta a inclinação da própria peça: degrau grande vira borda, não rampa
 let xa=A.h-r.h;let xb=r.h-B.h;let ya=C.h-r.h;let yb=r.h-D.h;var gx=(xa+xb)*.5;if(abs(xa)>li||abs(xb)>li){gx=select(xb,xa,abs(xa)<abs(xb));}var gy=(ya+yb)*.5;if(abs(ya)>li||abs(yb)>li){gy=select(yb,ya,abs(ya)<abs(yb));}gx=clamp(gx,-ce,ce);gy=clamp(gy,-ce,ce);
 let n=normalize(vec3f(-gx/e,-gy/e,1.15));var ao=0.;for(var i=0;i<16;i++){let a=f32(i)*2.399+h2(p*91.)*6.;let R=.018+.0125*f32(i);ao+=sat((alt(p+vec2f(cos(a),sin(a))*R)-r.h)/R*.75);}ao=exp(-ao/16.*3.0);
 let l=normalize(vec3f(-.55,-.80,.95));var so=1.;for(var i=1;i<=12;i++){let k=.013*f32(i);let q=p+l.xy*k;so=min(so,1.-sat((alt(q)-(r.h+l.z*k*.62))*24.));}
 let m=mat_(r.m,p,f,r.g);o.a=vec4f(sqrt(m.c*(.55+.45*ao)),1.);o.b=vec4f(n.xy,m.r,m.m);o.c=vec4f(ao*mix(.45,1.,so),r.h,r.e,r.m);return o;}
@fragment fn esculpe(@builtin(position) v:vec4f)->O{var o:O;var w=0.;let px=2.*u.q.xy/u.r.xy;for(var i=0;i<4;i++){let r=um_(vec2i(floor(v.xy))*2+vec2i(i&1,i>>1));o.a+=r.a*vec4f(vec3f(r.a.w),1.);w+=r.a.w;o.b+=r.b*r.a.w;o.c+=r.c*r.a.w;}
 if(w>0.){o.a=vec4f(o.a.rgb/w,w*.25);o.b/=w;o.c/=w;}else{o.b=vec4f(0.,0.,.5,0.);o.c=vec4f(1.,0.,0.,-1.);}return o;}`,base:`@group(1) @binding(0) var ta:texture_2d<f32>;@group(1) @binding(1) var tb:texture_2d<f32>;@group(1) @binding(2) var tc:texture_2d<f32>;@group(1) @binding(3) var ss:sampler;
fn caixa(r:vec3f,d:vec3f,x:vec3f,w:vec2f,ro:f32)->f32{let z=dot(r,d);if(z<=0.){return 0.;}let y=cross(d,x);let q=vec2f(dot(r,x),dot(r,y))/z;let s=.05+ro*.9;return sm(w.x+s,w.x-s,abs(q.x))*sm(w.y+s,w.y-s,abs(q.y));}
fn ceu(r:vec3f,ro:f32,t:f32)->vec3f{let a=t*.55;var c=mix(vec3f(.035,.034,.045),vec3f(.17,.18,.22),sat(.5-.5*r.y))+vec3f(.10,.07,.06)*sat(r.y)*.5;
 c+=vec3f(2.3,2.25,2.2)*caixa(r,normalize(vec3f(-.45+.25*sin(a),-.75,.62)),normalize(vec3f(.8,-.45,0.)),vec2f(.55,.16),ro);
 c+=vec3f(1.15,.95,.80)*caixa(r,normalize(vec3f(.85,.20+.3*cos(a*.8),.50)),normalize(vec3f(0.,1.,0.)),vec2f(.50,.10),ro);
 c+=u.c1.rgb*1.1*caixa(r,normalize(vec3f(-.75,.65,.30)),normalize(vec3f(.65,.75,0.)),vec2f(.5,.14),ro);c+=u.c1.rgb*.35*caixa(r,normalize(vec3f(.1,1.,.25)),vec3f(1.,0.,0.),vec2f(.8,.18),ro);return c;}
/* metal calculado na hora, para as peças que giram: g = inclinação */
fn metal(p:vec2f,g:vec2f,ab:vec3f,ro:f32,me:f32,t:f32)->vec3f{let n=normalize(vec3f(-g+u.m.xy*.5,1.15));let V=normalize(vec3f(-p*.16,1.));let r=reflect(-V,n);let li=normalize(vec3f(-.55,-.80,.95));let F0=mix(vec3f(.045),ab,me);let hv=normalize(li+V);return aces(ab*(1.-me*.85)*(sat(dot(n,li))*1.9+.34)+ceu(r,ro,t)*F0*1.55+F0*pow(sat(dot(n,hv)),60.)*1.5);}
fn aces(x:vec3f)->vec3f{return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.));}
@fragment fn vivo(@builtin(position) v:vec4f)->@location(0) vec4f{let t=u.r.z;var p=(v.xy/u.r.xy*2.-1.)*u.q.xy;let uv0=v.xy/u.r.xy;let h0=textureSample(tc,ss,uv0).y;let uv=uv0+u.m.xy*h0*.22/u.q.xy;
 let ga=textureSample(ta,ss,uv);let gb=textureSample(tb,ss,uv);let gc=textureSample(tc,ss,uv);let f=fita(p);var col=vec3f(0.);let co=ga.a;
 if(co>.004){let ab=ga.rgb*ga.rgb;var n=normalize(vec3f(gb.xy,sqrt(max(1.-dot(gb.xy,gb.xy),.02))));n=normalize(n+vec3f(u.m.xy*.5,0.));let V=normalize(vec3f(-p*.16,1.));let r=reflect(-V,n);let ro=gb.z;let ao=gc.x;let nv=sat(dot(n,V));let fr=pow(1.-nv,4.);
  let li=normalize(vec3f(-.55,-.80,.95));let di=sat(dot(n,li));let me=sat(gb.w);let F0=mix(vec3f(.045),ab,me);let es=ceu(r,ro,t)*(F0+(1.-F0)*fr*(1.-ro));let hv=normalize(li+V);let sp=pow(sat(dot(n,hv)),mix(260.,10.,sqrt(ro)))*mix(3.2,.25,ro);
  col=ab*(1.-me*.85)*(di*1.9+.34)*ao+es*mix(.35,1.,ao)*1.55+F0*sp*ao;
  // luz que corre pelo metal de tempos em tempos
  let va=fract(t*.11+u.m.z);let on=exp(-pow((dot(p,normalize(vec2f(.8,.6)))+3.4-va*9.)*3.2,2.));col+=(F0*1.6+.05)*on*(.35+.65*ao)*sat(n.z);
  let em=gc.z;
  if(gb.w>1.3){// gema e cristal: luz por dentro, fogo e reflexo duro
   let k=sm(1.3,1.9,gb.w);let co1=mix(u.c1.rgb,u.c3.rgb,step(10.5,gc.w)*step(gc.w,11.8));let q=n.xy*1.4+p*.7;let i1=pow(sat(.5+.5*sin(q.x*7.+q.y*5.+t*.9)),3.);let i2=pow(sat(.5+.5*sin(q.x*-6.+q.y*9.-t*.7)),5.);let pu=.80+.20*sin(t*1.7+u.m.z*9.);let g=co1*(.20+.55*di+.95*i1*pu+.35*em)+mix(co1,vec3f(1.),.6)*i2*.9+ceu(r,.04,t)*(.10+.75*fr)+vec3f(1.)*pow(sat(dot(n,hv)),420.)*5.;col=mix(col,g*mix(.5,1.,ao),k);}
  else if(em>.01){let cb=mix(mix(mix(u.c1.rgb,u.c3.rgb,sm(9.,16.,gc.w)),vec3f(1.,.42,.05),sm(17.2,17.8,gc.w)),vec3f(1.,.94,.82),sm(18.6,19.6,gc.w));let co_=abs(fract(f.s/f.L*2.-t*.16+.5)-.5)*f.L*.5;let pul=exp(-co_*co_*7.);col+=em*(mix(cb,vec3f(1.),.12+.80*sm(.62,1.02,textureSampleLevel(tc,ss,uv,2.6).z))*(1.40+.25*sin(t*1.9+f.s*3.))+mix(cb,vec3f(1.),.6)*pul*1.6);}
 }
 let bo=u.q.xy-abs(p)+select(0.,9.,u.q.x<1.5);var x=fora(p,f,t,co,gc)*sm(0.,.28,min(bo.x,bo.y));// rgb = luz somada, a = quanto tapa o fundo
 // sombra do relevo no que está embaixo
 {let g1=textureSampleLevel(tc,ss,uv0,2.).z;let g2=textureSampleLevel(tc,ss,uv0,3.3).z;let g3=textureSampleLevel(tc,ss,uv0,4.6).z;let ic=select(1.,.22,u.q.x<1.5);col+=cb_(p)*(g2*.45+g3*.50)*ic;x+=vec4f(cb_(p)*(g1*.25+g2*.60+g3*.85)*(1.-co),0.);}let sd=textureSampleLevel(ta,ss,uv0+vec2f(.010,.014),3.).a;let sh=sat(sd*.75)*(1.-co);
 let o=aces(col*1.02);let lu=x.rgb;let al=max(max(co,sh*.62),x.a);let c=o*co+lu;let m=max(max(c.r,c.g),c.b);return vec4f(c,sat(max(al,m*.55)));}`};
window.ANMOLD={vivas:moldurasVivas,abre:molduras,temas:Object.keys(TEMAS)};})();
