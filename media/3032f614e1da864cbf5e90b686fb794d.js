(window.ANIMAU=window.ANIMAU||{}).chidori=function(MIDIA,UL,fetch){async function flechaChidori(cv,perdeu=()=>{}){
 const d=await UL.dev(),fmt=navigator.gpu.getPreferredCanvasFormat();let fim=false;
 let W=cv.width,H=cv.height,LJ=1;const HDR="rgba16float",NF=52000,NC=900;
 const comum=/*wgsl*/`
struct U{t:f32,asp:f32,w:f32,h:f32,j:vec4f};
@group(0) @binding(0) var<uniform> u:U;@group(0) @binding(4) var rt:texture_2d<f32>;@group(0) @binding(5) var rs:sampler;@group(0) @binding(6) var nt:texture_2d<f32>;
/* janela: que pedaço do palco (0 a 1) está sendo desenhado. tudo que é medido no palco inteiro passa por aqui */
fn cheio(uv:vec2f)->vec2f{return u.j.xy+uv*u.j.zw;}
fn ca(q:vec2f)->vec2f{return (q-u.j.xy)/u.j.zw;}
fn ign(p:vec2f)->f32{return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715))));}
fn jz(p:vec2f)->vec2f{return vec2f(p.x+1.-2.*u.j.x,p.y-1.+2.*u.j.y)/u.j.zw+vec2f(-1.,1.);}
const A=vec2f(.34,.455);const B=vec2f(1.40,.455);const CH=.80;   // quem usa, alvo, altura do chão
const SOLTA=2.05;const TOCA=2.21;const QUEBRA=2.44;             // a flecha sai, encosta na barreira, a barreira parte
const ROX=vec3f(.40,.10,1.);const AZU=vec3f(.16,.50,1.);const TAU=6.2831853;
fn q2(x:f32)->f32{return x*x;}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn sm(a:f32,b:f32,x:f32)->f32{let k=sat((x-a)/(b-a));return k*k*(3.-2.*k);}
fn h1(n:f32)->f32{var x=bitcast<u32>(n+.123)*747796405u+2891336453u;x=((x>>((x>>28u)+4u))^x)*277803737u;return f32((x>>22u)^x)/4294967296.;}
fn h2(p:vec2f)->f32{var q=fract(vec3f(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
fn ns(p:vec2f)->f32{let i=floor(p);let f=fract(p);let s=f*f*(3.-2.*f);let g=textureGather(0,rt,rs,(i+1.)/256.);return mix(mix(g.w,g.z,s.x),mix(g.x,g.y,s.x),s.y);}
fn fbm(q:vec2f)->f32{return textureSampleLevel(nt,rs,q/32.,0.).r;}   // nuvem de ruído pronta (ver "assa")
struct V{@builtin(position) pos:vec4f,@location(0) uv:vec2f};
@vertex fn tela(@builtin(vertex_index) i:u32)->V{let p=vec2f(f32((i<<1u)&2u),f32(i&2u));return V(vec4f(p*2.-1.,0.,1.),vec2f(p.x,1.-p.y));}
`;
 const cena=comum+/*wgsl*/`
fn raio(p:vec2f,a:vec2f,b:vec2f,sd:f32,amp:f32,g:f32)->f32{
 let l=length(b-a);let e=(b-a)/l;let x=dot(p-a,e);let k=x/l;if(k<-.05||k>1.05){return 0.;}
 let y=dot(p-a,vec2f(-e.y,e.x));if(abs(y)>amp*.85+.10){return 0.;}let f=floor(u.t*26.)*3.7+sd*17.;
 let o=((ns(vec2f(x*9.,f))-.5)*1.+(ns(vec2f(x*31.,f+9.))-.5)*.5+(ns(vec2f(x*90.,f+5.))-.5)*.2)*amp*sm(0.,.12,k)*sm(1.,.88,k);
 let q=abs(y-o);return (g/(q+g*.5))*exp(-q*42.)*sm(-.02,.02,k)*sm(1.02,.98,k);}
fn ret(p:vec2f,c:vec2f)->f32{let q=abs(p-c)-vec2f(.036);return length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.)-.010;}
fn puxa()->f32{return sm(.75,1.85,u.t)*(1.-sm(SOLTA,SOLTA+.05,u.t));}
// tudo que emite luz; chamada duas vezes: a cena e o reflexo no chão molhado
fn luz(p:vec2f)->vec3f{
 let t=u.t;var c=vec3f(0.);
 // ---- arco: chama roxa em forma de arco recurvo, com placas
 let arc=sm(.35,.95,t)*(1.-sm(SOLTA+.25,SOLTA+.95,t));
 if(arc>.001&&abs(p.x-A.x)<.42&&abs(p.y-A.y)<.40){let y=p.y-A.y;let R=.325*sm(.30,1.,t);let k=y/max(R,.01);let ak=abs(k);
  let tr=puxa();let bx=A.x+.150-.200*k*k+.115*pow(ak,6.)-.030*tr*k*k;let sl=(-.4*k+.69*pow(ak,5.)*sign(k))/max(R,.01);
  let s=(p.x-bx)/sqrt(1.+sl*sl);let fl=fbm(vec2f(p.x*11.-t*1.4*sign(s),p.y*9.+t*2.6*sign(-y)));
  let w=(.025*(1.-k*k*.75)+.004)+.022*(fbm(vec2f(p.x*20.-t*2.*sign(s),p.y*17.+t*4.*sign(-y)))-.5)*(1.-.5*ak);let dentro=sm(1.06,.97,ak);
  let corpo=sm(w+.026*fl,w*.3,abs(s))*dentro;let borda=exp(-abs(abs(s)-w+.010*(fl-.5))*300.)*dentro;
  let placa=.45+.55*smoothstep(.0,.16,abs(fract(ak*7.)-.5));
  let halo=exp(-abs(s)*26.)*dentro*fl;
  c+=arc*(ROX*corpo*(.10+2.3*pow(fl,2.6))*placa+vec3f(.62,.34,1.)*borda*.60*(.4+fl)+ROX*halo*.22);
  // chamas que escapam para trás
  let ch=sm(.62,.95,fbm(vec2f((p.x+t*.5)*9.,p.y*15.-t*1.2))+.42*exp(-max(-s,0.)*13.)-.2)*step(s,0.)*exp(s*11.)*dentro;c+=arc*ch*ROX*.85;
  // corda
  let no=vec2f(A.x+.035-.150*tr,A.y);let pt=vec2f(A.x+.035-.030*tr,A.y+sign(y)*R);let ab=pt-no;let hh=sat(dot(p-no,ab)/dot(ab,ab));
  let vib=(1.-tr)*step(SOLTA,t)*sin(t*190.)*.012*exp(-(t-SOLTA)*7.)*sin(hh*3.14);
  let ds=length(p-no-ab*hh-vec2f(vib,0.));c+=arc*(vec3f(.8,.6,1.)*.0011/(ds+.0009)*exp(-ds*60.)*.7);
 }
 // ---- flecha na corda: lança de raio
 let fz=sm(.95,1.7,t)*(1.-step(SOLTA,t));
 if(fz>.001){let tr=puxa();let n=A.x+.035-.150*tr;let pf=n+.40*fz;
  for(var i=0;i<4;i++){c+=mix(AZU,vec3f(.7,.85,1.),h1(f32(i)))*raio(p,vec2f(n,A.y),vec2f(pf,A.y),f32(i),.035+.02*f32(i),.0022)*fz*1.5;}
  let q=vec2f(p.x-pf,abs(p.y-A.y));let pw=.030*sat(-q.x/.075)*step(-.075,q.x)*step(q.x,0.);
  c+=vec3f(.65,.85,1.)*sm(.003,-.003,q.y-pw)*step(-.075,q.x)*step(q.x,0.)*3.*fz;
  let r=length(p-vec2f(pf,A.y));c+=AZU*(.0016/(r*r+.0016))*fz*(.5+.5*sm(1.3,2.,t))+vec3f(1.)*.0011/(abs(p.y-A.y)+.0014)*exp(-abs(p.x-pf)*7.)*fz*.5;
  // faíscas que saem da ponta
  for(var i=0;i<5;i++){let g=h1(f32(i)+floor(t*15.)*1.7)*TAU;c+=AZU*raio(p,vec2f(pf,A.y),vec2f(pf,A.y)+vec2f(cos(g),sin(g))*(.08+.13*h1(f32(i)*3.+floor(t*15.))),f32(i)+20.,.06,.0014)*fz*sm(1.25,1.7,t)*1.5;}
 }
 // ---- voo e rastro
 let v=t-SOLTA;if(v>0.&&v<1.){let k=sat(v/(TOCA-SOLTA));let x1=mix(A.x+.30,B.x-.205,k);let ap=exp(-max(v-.30,0.)*7.5);let y=abs(p.y-A.y);
  let seg=sm(A.x+.02,A.x+.16,p.x)*sm(x1+.012,x1-.02,p.x);
  let gr=.008+.012*fbm(vec2f(p.x*7.-t*16.,3.));
  c+=ap*seg*(vec3f(.9,.96,1.)*exp(-q2(y/gr))*3.6+AZU*exp(-y*46.)*.9+ROX*exp(-y*17.)*.30);
  for(var i=0;i<5;i++){c+=ap*mix(AZU,ROX,h1(f32(i)*2.3))*raio(p,vec2f(A.x+.10,A.y),vec2f(x1,A.y),f32(i)+40.,.10+.05*f32(i),.0024)*1.9;}
  let r=length((p-vec2f(x1,A.y))*vec2f(1.,1.4));c+=ap*vec3f(.6,.8,1.)*.0045/(r*r+.0022)*sm(TOCA+.4,TOCA,t);
  // anéis de ar rompido, um atrás do outro
  for(var i=0;i<5;i++){let xi=A.x+.30+.155*f32(i);let ti=v-(TOCA-SOLTA)*(xi-A.x-.3)/(B.x-.205-A.x-.3);if(ti>0.){let rr=.05+.20*(1.-exp(-ti*6.));
   let q=length((p-vec2f(xi+ti*.05,A.y))*vec2f(3.4,1.))-rr;c+=mix(AZU,ROX,.4)*exp(-abs(q)*190.)*exp(-ti*5.)*.75;}}
 }
 // ---- barreira do alvo: esfera de hexágonos que acende, racha e some
 let es=sm(1.55,1.95,t)*(1.-step(QUEBRA,t));
 if(es>.001){let R=.205;let q=(p-B)/R;let r2=dot(q,q);if(r2<1.){let z=sqrt(1.-r2);let m=q*(1.+.32*(1.-z))*5.2+vec2f(t*.10,0.);
   let hs=vec2f(1.,1.7320508);let a1=(fract(m/hs+.5)-.5)*hs;let b1=(fract((m-hs*.5)/hs+.5)-.5)*hs;var g=a1;if(dot(b1,b1)<dot(a1,a1)){g=b1;}
   let ag=abs(g);let hd=.5-max(ag.x,dot(ag,vec2f(.5,.8660254)));let id=m-g;
   let fr=pow(1.-z,2.2);let hit=t-TOCA;let on=step(0.,hit);let imp=length(q-vec2f(-1.,0.));
   let onda=on*exp(-abs(imp-hit*9.)*7.)+on*.5*exp(-imp*1.8);
   c+=es*vec3f(.18,.72,1.)*(fr*.55+.008+exp(-hd*44.)*(.07+.42*fr+1.1*onda)+(.05+.7*onda)*pow(h2(id+floor(t*3.)),6.));
   // rachaduras saindo do ponto do golpe
   let ang=atan2(q.y,q.x+1.);let cr=abs(fract(ang*3.3+.35*(fbm(q*4.5)-.5)*2.)-.5);c+=on*vec3f(.85,.97,1.)*exp(-cr*imp*46.)*sm(hit*11.,hit*11.-.35,imp)*2.6;}
  let e=abs(length(p-B)-R);c+=es*vec3f(.25,.75,1.)*(.0007/(e+.0011))*exp(-e*40.);
  if(t>TOCA){let r=length((p-B+vec2f(.205,0.))*vec2f(1.5,1.));c+=vec3f(.8,.93,1.)*.0052/(r*r+.0014)*(.75+.25*sin(t*140.));}}
 // ---- impacto
 let m=t-QUEBRA;if(m>0.){let q=p-B;let r=length(q);let ex=exp(-m*2.1);
  c+=vec3f(.62,.80,1.)*exp(-m*10.)*(.030/(r*r+.010));
  // esfera de energia que incha e se desfaz em fumaça luminosa
  if(m<2.2&&r<.31+.05*m+.24){let a=atan2(q.y,q.x);let R=.31*(1.-exp(-m*7.))+.05*m;let bo=fbm(vec2f(a*2.2,r*8.-m*5.))*.10+fbm(q*13.+m*2.)*.05;let di=r-R+bo;
  let casca=exp(-abs(di)*30.);let miolo=sm(.03,-.16,di);
  c+=ex*(mix(AZU,ROX,.55)*casca*1.05+mix(ROX*.6,vec3f(.55,.75,1.),exp(-r*9.))*miolo*(.05+2.2*pow(fbm(q*10.-vec2f(0.,m*3.)),3.))*1.1);}
  // raios que saltam do centro
  let nr=exp(-m*1.55)*sm(2.0,1.2,m);if(nr>.002&&r<.78){for(var i=0;i<11;i++){let s=f32(i);let g=s/11.*TAU+(h1(s+floor(t*13.)*.7)-.5)*.8;let L=(.24+.36*h1(s*5.+floor(t*13.)))*(1.-exp(-m*12.));
   c+=mix(AZU,vec3f(.62,.30,1.),h1(s*9.))*raio(p,B,B+vec2f(cos(g),sin(g))*L,s+60.,.13,.0023)*nr*1.7;}}
  // pilar e risco horizontal
  let al=sm(0.,.10,m);if(m<1.6&&abs(q.x)<.32){c+=mix(AZU,ROX,.5)*exp(-abs(q.x)*(16.+26.*m))*exp(-m*3.1)*al*(.15+.9*fbm(vec2f(q.x*20.,p.y*5.+t*7.)))*.7;}
  c+=vec3f(.55,.75,1.)*exp(-abs(q.y)*250.)*exp(-abs(q.x)*2.6)*exp(-m*4.5)*1.4;
  // onda de choque no ar
  let sh=abs(r-(.05+1.25*(1.-exp(-m*2.7))));c+=mix(AZU,ROX,.4)*exp(-sh*95.)*exp(-m*3.6)*.55;}
 return c;}
fn fundo(p:vec2f)->vec3f{let t=u.t;
 let n=fbm(vec2f(p.x*2.1+t*.03,p.y*4.6-t*.012));let n2=fbm(vec2f(p.x*3.4-t*.05+n*1.4,p.y*7.+4.));
 var c=mix(vec3f(.0015,.002,.008),vec3f(.016,.011,.045),sm(.30,.80,n))+vec3f(.022,.02,.065)*pow(n2,3.)*1.4;
 c+=vec3f(.026,.014,.058)*exp(-abs(p.y-CH+.12)*7.);
 // clarão dentro das nuvens
 let k=floor(t*2.3);let rl=step(.52,h1(k))*exp(-fract(t*2.3)*7.);c+=vec3f(.10,.12,.34)*rl*n2*n*exp(-length((p-vec2f(h1(k*3.)*1.7,.16))*vec2f(1.1,2.2))*2.4)*7.;
 // penhascos em duas camadas
 let lz=.018*sm(1.,2.,t)*(1.-sm(SOLTA+.2,SOLTA+1.2,t))+.05*exp(-max(t-QUEBRA,0.)*1.8)*step(QUEBRA,t);
 let m1=.60+.10*fbm(vec2f(p.x*3.1+4.,1.))-.27*q2(abs(p.x/u.asp-.5)*2.)-.04*sm(.40,.70,ns(vec2f(p.x*4.,2.)));
 let m2=.70+.09*fbm(vec2f(p.x*5.2+9.,3.))-.36*pow(abs(p.x/u.asp-.5)*2.,3.);
 let ro=fbm(p*vec2f(26.,9.));c=mix(c,vec3f(.004,.004,.013)*(.4+ro)+lz*.6*vec3f(.25,.22,.7)*q2(ro),sm(m1-.003,m1+.003,p.y));
 c=mix(c,vec3f(.0015,.0015,.006)*(.4+ro)+lz*vec3f(.35,.30,1.)*pow(ro,3.)*1.8,sm(m2-.002,m2+.002,p.y));
 return c;}
@fragment fn fs(v:V)->@location(0) vec4f{
 let p=(cheio(v.uv)*1.25-.125)*vec2f(u.asp,1.);let t=u.t;var c=vec3f(0.);let m=t-QUEBRA;
 c=luz(p);if(p.y>=CH){let z=(p.y-CH)/(1.-CH);let pr=vec2f((p.x-.889)/(.25+z),1./(.10+z));
  let on=fbm(vec2f(pr.x*7.,pr.y*2.6+t*.25));var am=(on-.5)*(.018+.05*z);
  if(m>0.){let rr=length((p-vec2f(B.x,CH+.06))*vec2f(1.,3.6));am+=.03*sin((rr-m*1.1)*46.)*exp(-abs(rr-m*1.1)*7.)*exp(-m*1.6);}
  let q=vec2f(p.x+am,CH-(p.y-CH)*1.55+am*1.8);let rf=.16+.40*q2(1.-z);
  
  // chão rachado, com luz correndo dentro das fendas depois do impacto
  if(m>0.){let g=(p-vec2f(B.x,CH+.09))*vec2f(1.,2.7);let r=length(g);let a=atan2(g.y,g.x);let cr=abs(fract(a*1.9+.9*(fbm(g*6.)-.5))-.5);
   let f=exp(-cr*r*70.)*sm(.62*(1.-exp(-m*7.)),0.,r-.06)*exp(-m*1.0);c+=mix(AZU,ROX,.45)*f*1.5;
   let an=abs(r-.72*(1.-exp(-m*3.2)));c+=mix(AZU,ROX,.3)*exp(-an*48.)*exp(-m*3.)*.6;}}
 // bruma baixa, acesa pelas luzes da cena
 let bd=exp(-abs(p.y-CH-.02)*9.);var br=0.;if(bd>.012){br=bd*fbm(vec2f(p.x*3.4-t*.13,p.y*9.+t*.05));}
 let la=(sm(.9,1.9,t)*(1.-sm(SOLTA,SOLTA+.8,t)))*exp(-abs(p.x-A.x-.2)*3.2)+step(0.,m)*exp(-max(m,0.)*1.3)*exp(-abs(p.x-B.x)*2.4)*2.6;
 c+=br*(vec3f(.008,.007,.024)+mix(ROX,AZU,.45)*la*.20);
 // retratos neutros dos dois lados
 for(var i=0;i<0;i++){var o=A-vec2f(.13,0.);if(i==1){o=B;if(m>0.){o.x+=.030*exp(-m*5.)*sin(m*60.)*step(m,1.)+.02*exp(-m*3.);}}
  let dd=ret(p,o);let q=(p-o)/.046;let ca=length(q-vec2f(0.,-.28))-.34;let co=length((q-vec2f(0.,1.02))*vec2f(1.,1.15))-.86;let si=sm(.04,-.04,min(ca,co));
  var cc=mix(vec3f(.012,.010,.026),vec3f(.085,.07,.15),si);if(i==1){cc+=vec3f(.6,.75,1.)*exp(-max(m,0.)*6.)*step(0.,m)*2.;}
  let lin=select(vec3f(.55,.38,1.),vec3f(1.,.30,.34),i==1);
  let mk=sm(.0015,-.0015,dd);c=mix(c,cc,mk*(1.-.55*step(0.,m)*exp(-max(m,0.)*2.)*f32(i)))+lin*exp(-abs(dd)*420.)*.42;}
 return vec4f(max(c,vec3f(0.)),1.);}
`;
 /* assa: soma as 5 camadas de ruído uma vez só, numa textura que se repete a cada 32 unidades */
 const assa=comum+/*wgsl*/`
@fragment fn fs(v:V)->@location(0) vec4f{let q=v.uv*32.;let w=sm(29.,32.,q.x);let h=sm(29.,32.,q.y);return vec4f(mix(mix(camadas(q),camadas(q-vec2f(32.,0.)),w),mix(camadas(q-vec2f(0.,32.)),camadas(q-32.),w),h),0.,0.,1.);}
fn camadas(q:vec2f)->f32{var p=q;var a=.5;var r=0.;for(var i=0;i<5;i++){r+=a*ns(p+f32(i)*vec2f(17.3,41.7));p*=2.;a*=.5;}return r;}
`;
 const part=comum+/*wgsl*/`
struct F{@builtin(position) pos:vec4f,@location(0) q:vec2f,@location(1) c:vec3f};
fn some()->F{return F(vec4f(2.,2.,0.,1.),vec2f(0.),vec3f(0.));}
// posição (xy), vida restante (z)
fn onde(i:u32,t:f32)->vec4f{let n=f32(i);let a=h1(n);let b=h1(n+.37);let c=h1(n*1.7+.11);let e=h1(n*.73+5.);
 if(i<14000u){let vi=.45+.75*b;let na=.55+a*1.25;let k=(t-na)/vi;if(k<0.||k>1.||t>SOLTA+.06){return vec4f(9.);} // energia entrando na ponta da flecha
  let tr=sm(.75,1.85,t);let ct=vec2f(A.x+.035-.150*tr+.40*sm(.95,1.7,t),A.y);let r=(.10+.34*c)*pow(1.-k,1.5);let g=e*TAU+(1.-k)*2.6+k*k*5.;
  return vec4f(ct+vec2f(cos(g),sin(g)*.82)*r,sm(0.,.25,k)*(1.-sm(.92,1.,k)),0.);}
 if(i<22000u){let na=SOLTA+a*(TOCA-SOLTA);let k=t-na;let vi=.35+.85*b;if(k<0.||k>vi){return vec4f(9.);}         // centelhas soltas pelo rastro
  let g=e*TAU;let v=vec2f(cos(g)*.35+.25,sin(g))*(.05+.42*c*c);let d=(1.-exp(-k*4.))/4.;
  return vec4f(vec2f(mix(A.x+.30,B.x-.2,a),A.y)+v*d*2.2+vec2f(0.,.16*k*k),1.-k/vi,0.);}
 if(i<48000u){let k=t-QUEBRA-.03*a;let vi=.6+2.0*b*b;if(k<0.||k>vi){return vec4f(9.);}                          // explosão, com queda e quique no chão
  let g=e*TAU;let f=.03+2.35*pow(c,1.7);let v=vec2f(cos(g)+.28,sin(g)*.9-.32)*f;let d=(1.-exp(-k*3.4))/3.4;var q=B+v*d+vec2f(0.,.52*k*k);
  let ch=CH+.02+.17*h1(n*3.1);var ap=1.;if(q.y>ch){ap=exp(-(q.y-ch)*9.)*.6;q.y=ch;}return vec4f(q,pow(1.-k/vi,1.3)*ap*(.35+.65*sm(0.,.35,k))*mix(1.,sm(.05,.9,f),sm(.15,.6,k)),1.);}
 let k=fract(t*.10+a);return vec4f(vec2f(b*1.9-.05+.03*sin(t*.8+n),1.05-k*1.1),sin(k*3.14)*.35,0.);}            // cinzas no ar
@vertex fn vs(@builtin(vertex_index) vi:u32,@builtin(instance_index) i:u32)->F{
 let o=onde(i,u.t);if(o.x>8.||o.z<=.003){return some();}let o2=onde(i,u.t-.012);
 let n=f32(i);var e=o.xy-o2.xy;if(o2.x>8.){e=vec2f(0.);}let l=length(e);var ex=vec2f(1.,0.);if(l>.00001){ex=e/l;}
 let k=vec2f(f32(vi&1u),f32(vi>>1u))*2.-1.;
 let s0=(.0009+.0021*pow(h1(n*2.9),5.))*(1.+.5*o.w);let s=max(s0,1.1*1.25*u.j.w/u.h);let p=o.xy-ex*l*.5+ex*k.x*(s+l*.9)+vec2f(-ex.y,ex.x)*k.y*s;
 var c=mix(AZU,ROX,h1(n*4.3));c=mix(c,vec3f(.85,.93,1.),pow(h1(n*6.1),3.));if(i>=48000u){c=vec3f(.10,.09,.22);}
 return F(vec4f(jz(vec2f(p.x/u.asp*2.-1.,1.-p.y*2.)/1.25),0.,1.),k,c*(s0/s)*o.z*(.35+2.2*pow(h1(n*8.),3.)));}
@fragment fn fs(f:F)->@location(0) vec4f{let r=dot(f.q,f.q);return vec4f(f.c*pow(max(1.-r,0.),1.6),0.);}
// cacos da barreira: triângulos com giro em 3D e luz própria
struct G{@builtin(position) pos:vec4f,@location(0) b:vec3f,@location(1) c:vec3f,@location(2) a:f32};
fn gira(v:vec3f,e:vec3f,a:f32)->vec3f{return v*cos(a)+cross(e,v)*sin(a)+e*dot(e,v)*(1.-cos(a));}
@vertex fn vc(@builtin(vertex_index) vi:u32,@builtin(instance_index) i:u32)->G{
 let k=u.t-QUEBRA;let n=f32(i)+.5;let vida=.9+1.5*h1(n*2.2);if(k<0.||k>vida){return G(vec4f(2.,2.,0.,1.),vec3f(0.),vec3f(0.),0.);}
 let z=1.-2.*n/900.;let g=n*2.39996;let s=sqrt(1.-z*z);let nm=vec3f(cos(g)*s,sin(g)*s,z);                      // espiral de Fibonacci: cacos espalhados por toda a esfera
 let fo=.25+.95*h1(n*5.)*(.55+.45*nm.x);let v=nm*fo+vec3f(.42,-.20,0.);let d=(1.-exp(-k*2.4))/2.4;
 var c=vec3f(B,0.)+nm*.205+v*d+vec3f(0.,.40*k*k,0.);let ch=CH+.03+.15*h1(n*7.);let pousou=c.y>ch;if(pousou){c.y=ch;}
 let ax=normalize(vec3f(h1(n)-.5,h1(n+.3)-.5,h1(n+.6)-.5)+.001);let an=(2.+9.*h1(n*3.))*min(k,1.3);
 let tm=.007+.017*h1(n*9.)*h1(n*4.);let q=f32(vi)*TAU/3.+h1(n*8.);let up=normalize(cross(nm,vec3f(.13,.92,.36)));let si=cross(nm,up);
 let l=gira(up*cos(q)+si*sin(q),ax,an)*tm*(.65+.7*h1(n+f32(vi)*3.));let nn=gira(nm,ax,an);
 let pp=c+l;let pe=1./(1.-pp.z*.55);let x=(pp.x-B.x)*pe+B.x;let y=(pp.y-B.y)*pe+B.y;
 let es=pow(abs(dot(nn,normalize(vec3f(-.35,-.55,.75)))),14.);let li=exp(-k*1.7);
 let co=vec3f(.05,.20,.34)*(.4+li*2.)+vec3f(.55,.88,1.)*es*(1.2+5.*li)+mix(AZU,ROX,h1(n*6.))*li*.5;
 return G(vec4f(jz(vec2f(x/u.asp*2.-1.,1.-y*2.)/1.25),0.,1.),vec3f(f32(vi==0u),f32(vi==1u),f32(vi==2u)),co,sm(vida,vida*.6,k));}
@fragment fn fc(g:G)->@location(0) vec4f{let e=min(g.b.x,min(g.b.y,g.b.z));let w=max(fwidth(e),.0001);let bo=1.-smoothstep(0.,w*1.6,e);let al=g.a*(.34+.55*bo);return vec4f(g.c*g.a*(.75+1.8*bo),al);}
`;
 const blur=comum+/*wgsl*/`
@group(0) @binding(1) var s:sampler;@group(0) @binding(2) var x:texture_2d<f32>;
@fragment fn desce(v:V)->@location(0) vec4f{let p=max(1./vec2f(textureDimensions(x)),vec2f(abs(dpdx(v.uv.x)),abs(dpdy(v.uv.y)))*.5);var c=textureSampleLevel(x,s,v.uv,0.)*4.;
 for(var i=0;i<4;i++){let o=vec2f(f32(i&1)*2.-1.,f32(i>>1)*2.-1.);c+=textureSampleLevel(x,s,v.uv+o*p,0.)*3.;}return min(c/16.,vec4f(24.));}
@fragment fn sobe(v:V)->@location(0) vec4f{let p=1./vec2f(textureDimensions(x));var c=vec4f(0.);
 for(var i=-1;i<2;i++){for(var j=-1;j<2;j++){c+=textureSampleLevel(x,s,v.uv+vec2f(f32(i),f32(j))*p,0.)*f32((2-abs(i))*(2-abs(j)));}}return c/16.;}
`;
 const post=comum+/*wgsl*/`
@group(0) @binding(1) var s:sampler;@group(0) @binding(2) var x:texture_2d<f32>;@group(0) @binding(3) var b:texture_2d<f32>;
fn aces(c:vec3f)->vec3f{return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3f(0.),vec3f(1.));}
@fragment fn fs(v:V)->@location(0) vec4f{let t=u.t;let m=t-QUEBRA;let on=step(0.,m);
 let f=on*exp(-max(m,0.)*4.2)+.45*step(TOCA,t)*exp(-max(t-TOCA,0.)*14.)+.3*step(SOLTA,t)*exp(-max(t-SOLTA,0.)*11.)+.05*sm(1.1,SOLTA,t)*step(t,SOLTA);
 let tr=vec2f(sin(t*117.)+sin(t*71.3),cos(t*97.)+sin(t*83.1))*.0062*f;
 let ce=vec2f(B.x/u.asp-.5,B.y-.5)/1.25+.5;var q=(cheio(v.uv)-ce)*(1.-.035*f)+ce+tr;let r=(q-ce)*vec2f(u.asp,1.);let l=length(r);
 if(m>0.){let w=l-(.05+1.25*(1.-exp(-m*2.7)));q-=r/max(l,.001)*.030*exp(-w*w*260.)*exp(-m*3.2);}                 // o ar entorta na onda de choque
 let ab=(q-ce)*(.0005+.0035*f);
 var c=vec3f(textureSampleLevel(x,s,ca(q+ab),0.).r,textureSampleLevel(x,s,ca(q),0.).g,textureSampleLevel(x,s,ca(q-ab),0.).b);
 c+=textureSampleLevel(b,s,ca(q),0.).rgb*.052;c+=vec3f(.7,.82,1.)*on*exp(-max(m,0.)*20.)*.42;
 let vi=cheio(v.uv)-.5;c*=1.-.95*dot(vi,vi);c=aces(c*1.12);c=pow(c,vec3f(1./2.2));c=mix(vec3f(dot(c,vec3f(.3,.59,.11))),c,1.10);
 c=max(c-.012,vec3f(0.))*sm(0.,.30,t)*sm(5.2,4.75,t);return vec4f(c,clamp(max(max(c.r,c.g),c.b)*(.62+.42*max(max(c.r,c.g),c.b)),0.,1.));}
`;
 const fimm=comum+/*wgsl*/`
@group(0) @binding(1) var s:sampler;@group(0) @binding(2) var x:texture_2d<f32>;
fn lx(p:vec2f)->f32{let c=textureSampleLevel(x,s,p,0.);return dot(c.rgb,vec3f(.30,.55,.15))+c.a*.25;}
@fragment fn fxaa(v:V)->@location(0) vec4f{let p=1./vec2f(textureDimensions(x));let q=v.uv;let nw=lx(q+vec2f(-1.,-1.)*p);let ne=lx(q+vec2f(1.,-1.)*p);let sw=lx(q+vec2f(-1.,1.)*p);let se=lx(q+p);let m=lx(q);let a=min(m,min(min(nw,ne),min(sw,se)));let b=max(m,max(max(nw,ne),max(sw,se)));let M=textureSampleLevel(x,s,q,0.);if(b-a<max(.03,b*.09)){return M;}
 var d=vec2f(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));let r=max((nw+ne+sw+se)*.03125,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+r),vec2f(-10.),vec2f(10.))*p;let A=.5*(textureSampleLevel(x,s,q-d*.1667,0.)+textureSampleLevel(x,s,q+d*.1667,0.));let B=A*.5+.25*(textureSampleLevel(x,s,q-d*.5,0.)+textureSampleLevel(x,s,q+d*.5,0.));let l=dot(B.rgb,vec3f(.30,.55,.15))+B.a*.25;return select(B,A,l<a||l>b);}
/* último passe: amplia com curva (Catmull-Rom) e devolve o contorno, sem criar halo */
@fragment fn amplia(v:V)->@location(0) vec4f{let td=vec2f(textureDimensions(x));let po=v.uv*td;let c=floor(po-.5)+.5;let f=po-c;
 let w0=f*(-.5+f*(1.-.5*f));let w1=1.+f*f*(-2.5+1.5*f);let w2=f*(.5+f*(2.-1.5*f));let w3=f*f*(-.5+.5*f);let w=w1+w2;let a=(c-1.)/td;let b=(c+w2/w)/td;let e=(c+2.)/td;
 let B=textureSampleLevel(x,s,b,0.);var o=textureSampleLevel(x,s,vec2f(b.x,a.y),0.)*w.x*w0.y+textureSampleLevel(x,s,vec2f(a.x,b.y),0.)*w0.x*w.y+B*w.x*w.y+textureSampleLevel(x,s,vec2f(e.x,b.y),0.)*w3.x*w.y+textureSampleLevel(x,s,vec2f(b.x,e.y),0.)*w.x*w3.y;
 o/=w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y;let p=1./td;let n=textureSampleLevel(x,s,v.uv+vec2f(0.,-1.)*p,0.);let s_=textureSampleLevel(x,s,v.uv+vec2f(0.,1.)*p,0.);let l=textureSampleLevel(x,s,v.uv+vec2f(-1.,0.)*p,0.);let r=textureSampleLevel(x,s,v.uv+vec2f(1.,0.)*p,0.);
 let mn=min(B,min(min(n,s_),min(l,r)));let mx=max(B,max(max(n,s_),max(l,r)));o=clamp(o+(o-(n+s_+l+r)*.25)*.42,mn,mx);return vec4f(min(o.rgb,vec3f(1.)),o.a);}
`;
 const mod=async(c,n)=>{const m=d.createShaderModule({code:c});const e=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(e.length)throw Error(n+": "+e.map(x=>x.lineNum+":"+x.linePos+" "+x.message).join(" | "));return m};
 const [ma,mc,mp,mb,mo,mz]=await Promise.all([mod(assa,"assa"),mod(cena,"cena"),mod(part,"part"),mod(blur,"blur"),mod(post,"post"),mod(fimm,"fim")]);
 const soma={color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}},sobre={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}};
 const pipe=(m,v,f,format,blend,topology="triangle-list")=>d.createRenderPipelineAsync({layout:"auto",vertex:{module:m,entryPoint:v},fragment:{module:m,entryPoint:f,targets:[{format,blend}]},primitive:{topology}});
 const [pa,pc,pf,pk,pd,ps,po,px,pz]=await Promise.all([pipe(ma,"tela","fs","r16float"),pipe(mc,"tela","fs",HDR),pipe(mp,"vs","fs",HDR,soma,"triangle-strip"),pipe(mp,"vc","fc",HDR,sobre),pipe(mb,"tela","desce",HDR),pipe(mb,"tela","sobe",HDR,soma),pipe(mo,"tela","fs",fmt),pipe(mz,"tela","fxaa",fmt),pipe(mz,"tela","amplia",fmt)]);
 const ub=d.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),am=d.createSampler({magFilter:"linear",minFilter:"linear"});
 const tex=(w,h)=>d.createTexture({size:[w,h],format:HDR,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}).createView();
 const rt=d.createTexture({size:[256,256],format:"r8unorm",usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),rd=new Uint8Array(65536);let sr=1234567;for(let i=0;i<65536;i++){sr=(Math.imul(sr,1664525)+1013904223)>>>0;rd[i]=sr>>>24}
 d.queue.writeTexture({texture:rt},rd,{bytesPerRow:256},[256,256]);const ar=d.createSampler({magFilter:"linear",minFilter:"linear",addressModeU:"repeat",addressModeV:"repeat"});
 const nt=d.createTexture({size:[2048,2048],format:"r16float",usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING}).createView(),er=[{binding:4,resource:rt.createView()},{binding:5,resource:ar}];
 {const e=d.createCommandEncoder(),p=e.beginRenderPass({colorAttachments:[{view:nt,loadOp:"clear",storeOp:"store"}]});p.setPipeline(pa);p.setBindGroup(0,d.createBindGroup({layout:pa.getBindGroupLayout(0),entries:er}));p.draw(3);p.end();d.queue.submit([e.finish()])}
 const N=6,bu={binding:0,resource:{buffer:ub}},gu=p=>d.createBindGroup({layout:p.getBindGroupLayout(0),entries:[bu]});
 const gt=(p,...ts)=>d.createBindGroup({layout:p.getBindGroupLayout(0),entries:[{binding:1,resource:am},...ts.map((v,i)=>({binding:2+i,resource:v}))]});
 const bc=d.createBindGroup({layout:pc.getBindGroupLayout(0),entries:[bu,...er,{binding:6,resource:nt}]}),bf=gu(pf),bk=gu(pk);
 /* a cena é calculada em resolução ajustável e ampliada no fim; ESC guarda os degraus */
 const ESC=[1,.86,.74,.62,.52,.44];let g=0,ldr,ldr2,bx,bz,cor,niv,bd,bs,bo,velhas=[];
 function monta(n){g=n;velhas.forEach(x=>x.destroy());velhas=[];const w=Math.round(W*ESC[g]),h=Math.round(H*ESC[g]);
  const tex=(w,h,f=HDR)=>{const x=d.createTexture({size:[w,h],format:f,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});velhas.push(x);return x.createView()};
  cor=tex(w,h);ldr=tex(w,h,fmt);ldr2=tex(w,h,fmt);bx=gt(px,ldr);bz=gt(pz,ldr2);const lw=1600*LJ;niv=Array.from({length:N},(_,i)=>tex(Math.max(1,Math.round(lw/2**(i+1))),Math.max(1,Math.round(lw*h/w/2**(i+1)))));bd=niv.map((_,i)=>gt(pd,i?niv[i-1]:cor));bs=niv.map(v=>gt(ps,v));
  bo=d.createBindGroup({layout:po.getBindGroupLayout(0),entries:[bu,{binding:1,resource:am},{binding:2,resource:cor},{binding:3,resource:niv[0]}]})}
 const GR=[[0,14000,.5,2.2],[14000,8000,2.05,3.5],[22000,26000,2.44,5.2],[48000,4000,0,9]];/* grupo de partículas: início, quantidade, de quando até quando */
 function quadro(t,alvo,_,lug){const j=lug?[(lug[0]+160)/1600,(lug[1]+90)/900,lug[2]/1600,lug[3]/900]:[0,0,1,1];if(j[2]!==LJ){LJ=j[2];monta(g)}d.queue.writeBuffer(ub,0,new Float32Array([t,16/9,W*ESC[g],H*ESC[g],...j]));const e=d.createCommandEncoder(),q=g>4?.6:1;
  const passe=(view,loadOp,f)=>{const p=e.beginRenderPass({colorAttachments:[{view,loadOp,storeOp:"store",clearValue:[0,0,0,1]}]});f(p);p.end()},tri=(p,b)=>r=>{r.setPipeline(p);r.setBindGroup(0,b);r.draw(3)};
  passe(cor,"clear",r=>{tri(pc,bc)(r);if(t>2.44){r.setPipeline(pk);r.setBindGroup(0,bk);r.draw(3,NC)}r.setPipeline(pf);r.setBindGroup(0,bf);for(const [i,n,a,b] of GR)if(t>=a&&t<=b)r.draw(4,Math.round(n*q),0,i)});
  for(let i=0;i<N;i++)passe(niv[i],"clear",tri(pd,bd[i]));for(let i=N-1;i>0;i--)passe(niv[i-1],"load",tri(ps,bs[i]));
  passe(ldr,"clear",tri(po,bo));passe(ldr2,"clear",tri(px,bx));passe(alvo||ctx.getCurrentTexture().createView(),"clear",tri(pz,bz));d.queue.submit([e.finish()]);return d.queue.onSubmittedWorkDone()}
 /* antes de tocar: mede o quadro mais pesado fora da tela e escolhe o maior degrau que cabe com folga em 16,7 ms; devolve false se nenhum couber */
 async function mede(){const x=d.createTexture({size:[W,H],format:fmt,usage:GPUTextureUsage.RENDER_ATTACHMENT}),v=x.createView();
  for(let n=0;n<ESC.length;n++){monta(n);await quadro(2.6,v);const a=performance.now();for(let i=0;i<3;i++)quadro([2.3,2.5,2.8][i],v);await quadro(2.6,v);const ms=(performance.now()-a)/4;if(ms<10||n==ESC.length-1){x.destroy();return ms<16}if(ms>45)n=ESC.length-2}}
 /* durante: recebe o intervalo real entre quadros; se a média passar de 18 ms, desce um degrau; devolve false se já está no último e não segura */
 let s=[],bom=0,quer=8,topo=0,era=0,trava=0;/* desce um nível quando falta quadro. Se não adiantou, volta: a demora era de outra coisa e a imagem só ficava pior */function ritmo(ms){if(ms>1000)return true;if(s.push(ms)<24)return true;const m=s.sort((a,b)=>a-b).slice(0,22).reduce((a,b)=>a+b)/22;s=[];if(m<=18){era=0;if(g>topo&&++bom>=quer){bom=-2;monta(g-1)}return true}if(bom<0)quer=Math.min(64,quer*2);bom=0;if(era&&m>era*.93&&g>topo){era=0;trava=10;monta(g-1);return m<45}era=0;if(trava){trava--;return m<45}if(g<ESC.length-1){era=m;monta(g+1);return true}return m<45}
 monta(0);
 return{tam(w,h){W=w;H=h;monta(g)},get nivel(){return g},niveis:ESC.length,quadro,mede,ritmo,monta,get escala(){return ESC[g]},duracao:5.2,device:d,fmt,solta(){velhas.forEach(x=>x.destroy());velhas=[]},dispose(){fim=true;velhas.forEach(x=>x.destroy());velhas=[]}}}


return {motor:(cv,f,perdeu)=>flechaChidori(cv,perdeu),fx:()=>({dur:5.2})};
};