(window.ANIMAU=window.ANIMAU||{}).v11=function(MIDIA,UL,fetch){const U3_FUMO=[MIDIA.m0,MIDIA.m1],U3_ROCHA=MIDIA.m2,ULTRA_ARENA="";
const ARTE_GEMA=MIDIA.m4;
const ARTE_RODA=MIDIA.m5;
const ARTE_PE=MIDIA.m6;
const ARTE_LANCA=MIDIA.m7;
const ARTE_LAMINA=MIDIA.m8;
/* motor de efeitos do Ânima (WebGPU): um campo de luz em HDR, milhares de partículas simuladas por quadro, brilho em 6 níveis e a arena escurecida por trás.
   const e = await motorAnima(canvas, EFEITO, aoPerder); e.quadro(t); e.ritmo(ms); e.dispose()
   cada quadro depende só de t (segundos). palco: 1280 x 720, y para baixo. */
const A2_COMUM=/*wgsl*/`
struct Un{f:vec4f,k:vec4f,p:array<vec4f,6>};
@group(0) @binding(0) var<uniform> u:Un;
@group(0) @binding(1) var sl:sampler;@group(0) @binding(2) var sr:sampler;
@group(0) @binding(3) var rt:texture_2d<f32>;@group(0) @binding(4) var nt:texture_2d<f32>;
@group(0) @binding(5) var arena:texture_2d<f32>;@group(0) @binding(6) var rocha:texture_2d<f32>;
@group(0) @binding(7) var fumoA:texture_2d<f32>;@group(0) @binding(8) var fumoQ:texture_2d<f32>;
@group(0) @binding(9) var tx0:texture_2d<f32>;@group(0) @binding(10) var tx1:texture_2d<f32>;
const PI=3.14159265;const TAU=6.2831853;
const EU=vec2f(190.,350.);const MIRA=vec2f(1090.,350.);
fn POS(i:u32)->vec2f{return u.p[min(i,5u)].xy;}
fn q2(x:f32)->f32{return x*x;}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn sm(a:f32,b:f32,x:f32)->f32{let k=sat((x-a)/(b-a));return k*k*(3.-2.*k);}
fn jan(a:f32,b:f32,c:f32,d:f32,x:f32)->f32{return sm(a,b,x)*sm(d,c,x);}
fn ga(d:f32,r:f32)->f32{let k=d/r;return exp2(-k*k);}
fn cauda(d:f32,r:f32)->f32{let k=d/r;return max(0.,1.022/(1.+k*k)-.022);}
fn oco(v:vec2f,r:f32)->f32{return 1.-.38*exp(-dot(v,v)/(r*r*1.3));}
fn puls(t:f32,a:f32,q:f32)->f32{return select(exp(-(t-a)*q),0.,t<a);}
fn gira(v:vec2f,a:f32)->vec2f{let c=cos(a);let s=sin(a);return vec2f(c*v.x-s*v.y,s*v.x+c*v.y);}
fn uni(a:f32)->vec2f{return vec2f(cos(a),sin(a));}
fn h1(n:f32)->f32{var p=fract(n*.1031);p*=p+33.33;p*=p+p;return fract(p);}
fn h2(p:vec2f)->f32{var q=fract(vec3f(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
fn h3(n:f32)->vec3f{var p=fract(vec3f(n)*vec3f(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.xxy+p.yzz)*p.zyx);}
fn ns(p:vec2f)->f32{let i=floor(p);let f=fract(p);let s=f*f*(3.-2.*f);return textureSampleLevel(rt,sr,(i+s+.5)/256.,0.).r;}
fn nv(p:vec2f)->vec4f{return textureSampleLevel(nt,sr,p,0.);} // 4 nuvens de ruído, repete a cada 1
fn elast(q:f32)->f32{return select(1.-exp(-q*7.)*cos(q*19.),0.,q<=0.);}
fn sEstrela(p:vec2f,n:f32,ro:f32,ri:f32)->f32{let a=atan2(p.y,p.x);let s=TAU/n;let k=abs(fract(a/s+.5)-.5)*s;let q=length(p)*vec2f(cos(k),sin(k));let A=vec2f(ro,0.);let B=ri*vec2f(cos(s*.5),sin(s*.5));let e=B-A;let w=q-A;let n0=normalize(vec2f(-e.y,e.x));return -dot(w,n0)*sign(dot(-A,n0))*1.;}
struct V{@builtin(position) pos:vec4f,@location(0) uv:vec2f};
@vertex fn tela(@builtin(vertex_index) i:u32)->V{let c=vec2f(f32((i<<1u)&2u),f32(i&2u));return V(vec4f(c*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.),c);}
/* partícula: ab = de/para (traço) ou centro + (giro, proporção); cor.w = meia espessura ou raio; k = (tipo, cobertura, a, b)
   tipos: 0 faísca · 1 relâmpago · 2 pedra · 3 fumaça · 4 brilho em cruz · 5 pétala · 10+ desenho do próprio efeito */
struct P{ab:vec4f,cor:vec4f,k:vec4f};
fn nada()->P{return P(vec4f(0.),vec4f(0.),vec4f(0.));}
fn traco(a:vec2f,b:vec2f,w:f32,c:vec3f)->P{return P(vec4f(a,b),vec4f(c,w),vec4f(0.));}
fn placa(o:vec2f,r:f32,giro:f32,prop:f32,c:vec3f,tipo:f32,cob:f32,x:f32,y:f32)->P{return P(vec4f(o,giro,prop),vec4f(c,r),vec4f(tipo,cob,x,y));}
/* relâmpago com 2 galhos: 48 pedaços por canal. id de 0 a 47 */
fn nr(x:f32)->f32{let i=floor(x);let f=fract(x);return mix(h1(i*5.47+98.9),h1((i+1.)*5.47+98.9),f)-.5;}
fn quebra(s:f32,k:f32)->f32{return (nr(s*7.3+k*3.7)*.60+nr(s*3.1+k*8.9)*.30+nr(s*5.9+k*21.)*.17)*sqrt(max(sin(PI*k),0.));}
fn ponto(A:vec2f,B:vec2f,k:f32,s:f32,am:f32)->vec2f{let d=B-A;return A+d*k+vec2f(-d.y,d.x)*quebra(s,k)*am;}
fn raio(id:u32,A0:vec2f,B0:vec2f,s:f32,am:f32,w0:f32,c:vec3f)->P{var A=A0;var B=B0;var n=28.;var i=f32(id);var w=w0;var ss=s;if(id>=28u){let g=f32((id-28u)/10u);i=f32((id-28u)%10u);let O=ponto(A0,B0,.24+.33*g+.1*h1(s+g),s,am);A=O;B=O+gira(B0-A0,(g*2.-1.)*(.40+.6*h1(s*3.+g)))*(.24+.2*h1(s*7.+g));n=10.;w*=.5;ss=s+7.*g+3.;}
 let k=i/n;return P(vec4f(ponto(A,B,k,ss,am),ponto(A,B,(i+1.)/n,ss,am)),vec4f(c*(1.-.55*k),max(.35,w*(1.-.70*k))),vec4f(1.,0.,0.,0.));}
`;
const A2_PINTA=/*wgsl*/`
struct R{@builtin(position) pos:vec4f,@location(0) q:vec2f,@location(1) @interpolate(flat) k:vec4f,@location(2) @interpolate(flat) cor:vec4f,@location(3) @interpolate(flat) l:vec4f};
@group(1) @binding(0) var<storage,read> lista:array<P>;
@vertex fn vp(@builtin(vertex_index) vi:u32,@builtin(instance_index) i:u32)->R{let p=lista[i];var o:R;if(p.cor.w<=.01){o.pos=vec4f(2.,2.,0.,1.);return o;}
 let c=vec2f(f32((vi+1u)/3u%2u),f32(vi/2u%2u)-f32(vi/5u)*0.);let e=array<vec2f,6>(vec2f(0.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(0.,-1.),vec2f(1.,1.),vec2f(0.,1.))[vi];var w:vec2f;
 var fi=1.;if(p.k.x<1.5){let d=p.ab.zw-p.ab.xy;let L=max(length(d),.001);let U=d/L;/* traço nunca mais fino que 0,62 px da tela: engrossa e apaga na mesma medida, e não vira pontilhado */let r=max(p.cor.w,.62*u.k.z/u.f.y);fi=p.cor.w/r;let g=select(3.2,6.5,p.k.x>.5);let q=vec2f(mix(-g,L/r+g,e.x),e.y*g);w=p.ab.xy+r*(q.x*U+q.y*vec2f(-U.y,U.x));o.q=q;o.l=vec4f(L/r,r,0.,0.);}
 else{let q=vec2f(e.x*2.-1.,e.y);w=p.ab.xy+gira(q*vec2f(p.ab.w,1.)*p.cor.w,p.ab.z);o.q=q;o.l=vec4f(p.ab.z,p.ab.w,p.cor.w,0.);}
 let s=balanco(w);o.pos=vec4f((s-u.k.xy)/u.k.zw*vec2f(2.,-2.)+vec2f(-1.,1.),0.,1.);o.k=p.k;o.cor=vec4f(p.cor.rgb*fi,p.cor.w);return o;}
fn balanco(p:vec2f)->vec2f{let c=camera(u.f.x);let f=vec2f(c.w,350.);return (p-f)*(1.+c.z)+f+c.xy;}
fn folha(i:f32,q:vec2f)->vec2f{let n=clamp(floor(i),0.,63.);return (vec2f(n%8.,floor(n/8.))+clamp(q*.5+.5,vec2f(.006),vec2f(.994)))/8.;}
/* pedra: poliedro de 12 faces, com luz de cima, textura, lasca clara nas quinas e brasa embaixo. k.z = semente, k.w = calor */
fn pedra(q:vec2f,s:R,aw:f32)->vec4f{let k=s.k;if(dot(q,q)>1.){return vec4f(0.);}var zf=9.;var z2=9.;var zb=-9.;var nf=vec3f(0.,0.,1.);
 for(var i=0;i<12;i++){let fi=f32(i);let h=h3(fi*3.1+k.z*17.+1.);let z=1.-(fi+.5)/6.;let g=fi*2.39996+h.x*1.1+k.z*9.;let r=sqrt(max(1.-z*z,0.));let n=normalize(vec3f(cos(g)*r,sin(g)*r,z)+(h.yzx-.5)*.5);let o=.56+.30*h.y;let a=(o-dot(n.xy,q))/n.z;
  if(n.z>.04){if(a<zf){z2=zf;zf=a;nf=n;}else{z2=min(z2,a);}}else if(n.z<-.04){zb=max(zb,a);}else if(dot(n.xy,q)>o){return vec4f(0.);}}
 let es=zf-zb;if(es<=0.){return vec4f(0.);}let m=sm(0.,aw*5.,es);
 let tx=textureSampleLevel(rocha,sr,q*.26+nf.xy*.21+h3(k.z).xy,0.).rgb;let gr=dot(tx,vec3f(.4));let w=gira((nf.xy+vec2f(gr-.35,.35-gr)*.35)*vec2f(s.l.y,1.),s.l.x);
 let lu=.20+1.05*sat(dot(normalize(vec3f(w,nf.z)),normalize(vec3f(-.35,-.80,.45))));let qu=exp(-(z2-zf)*13.)*sat(.6-w.y);let ba=sat(w.y*.8+.15);let bo=exp(-es*2.6);
 return vec4f((s.cor.rgb*(.22+1.25*gr)*lu*(1.+.75*qu)+vec3f(2.6,.70,.08)*k.w*(ba*.45*(.6+gr)+bo*.55))*m*k.y,m*k.y);}
@fragment fn fp(s:R)->@location(0) vec4f{let q=s.q;let k=s.k;let c=s.cor.rgb;
 if(k.x<.5){var d=length(q-vec2f(clamp(q.x,0.,s.l.x),0.));let lx=sat(q.x/max(s.l.x,.01));d=mix(d,length(vec2f(q.x-clamp(q.x,0.,s.l.x),q.y/max(sqrt(4.*lx*(1.-lx)),.16))),sm(3.,7.,s.l.x)*.85);return vec4f(c*ga(d,.95)+vec3f(.85,.93,1.)*max(max(c.r,c.g),c.b)*ga(d,.42)*.55,0.);}
 if(k.x<1.5){let d=length(q-vec2f(clamp(q.x,0.,s.l.x),0.));let e=max(0.,1.-d/6.3);return vec4f(c*(ga(d,1.05)*1.2+e*e*e*.42)+vec3f(1.)*max(max(c.r,c.g),c.b)*ga(d,.40)*.95,0.);}
 let r=length(q);let aw=max(.012,.9*u.k.z/u.f.y/max(s.l.z,.5));
 if(k.x<2.5){return pedra(q,s,aw);}
 // fumaça simulada, com luz de cima e brasa por dentro. k.z = quadro, k.w = brasa
 if(k.x<3.5){let v=vec2f(q.x,q.y);let f=fract(k.z);let x=mix(textureSampleLevel(fumoA,sl,folha(k.z,v),0.),textureSampleLevel(fumoA,sl,folha(k.z+1.,v),0.),f);let h=mix(textureSampleLevel(fumoQ,sl,folha(k.z,v),0.).r,textureSampleLevel(fumoQ,sl,folha(k.z+1.,v),0.).r,f);let nf=nv(q*.21+vec2f(k.z*.0031,s.l.x*.37));let ne=nv(q*.52-vec2f(k.z*.0053,s.l.z*.0071));let de=(nf.r-.5)*.9+(ne.b-.5)*.7;let er=clamp(1.+de*(1.4-x.a),.25,1.6);let al=sat(x.a*er)*k.y;return vec4f((c*(.18*x.a+x.g*(.85+.5*de)+(x.r+x.b)*.28)*er+vec3f(3.2,1.15,.16)*h*h*k.w)*k.y,al);}
 // brilho em cruz
 if(k.x<4.5){let e=exp(-r*r*24.)*1.3+exp(-abs(q.y)*42.)*exp(-abs(q.x)*3.6)+exp(-abs(q.x)*42.)*exp(-abs(q.y)*3.6)+exp(-r*5.5)*.32;let b=e*sm(1.,.55,r);return vec4f((c+vec3f(1.)*max(c.g,max(c.r,c.b))*b*.5)*b,0.);}
 // pétala
 if(k.x<5.5){let w=.80*sqrt(max(1.-q.y*q.y,0.))*(.78+.30*q.y);let d=max(abs(q.x)-w,-q.y-.92+.22*exp(-abs(q.x)*9.));let m=sm(aw,-aw,d);let v=.70+.45*sm(-.8,.8,q.x*k.z-q.y*.4)+.25*exp(-abs(q.x)*16.);return vec4f(c*v*m*k.y,m*k.y);}
 return desenho(q,s);}
`;
const A2_POST=/*wgsl*/`
@group(1) @binding(0) var a0:texture_2d<f32>;@group(1) @binding(1) var a1:texture_2d<f32>;
fn nsP(p:vec2f,Q:i32)->f32{let i=vec2i(floor(p));let f=fract(p);let s=f*f*(3.-2.*f);let a=(i%Q)&vec2i(255);let b=((i+1)%Q)&vec2i(255);return mix(mix(textureLoad(rt,a,0).r,textureLoad(rt,vec2i(b.x,a.y),0).r,s.x),mix(textureLoad(rt,vec2i(a.x,b.y),0).r,textureLoad(rt,b,0).r,s.x),s.y);}
fn oct(uv:vec2f,b:i32,n:i32,s:f32)->f32{var p=uv*f32(b);var a=.5;var r=0.;var w=0.;for(var i=0;i<n;i++){r+=a*nsP(p+f32(i)*vec2f(17.3,41.7)+vec2f(s*31.,s*53.),b<<u32(i));w+=a;p*=2.;a*=.52;}return r/w;}
fn est(x:f32)->f32{return sat((x-.5)*1.75+.5);}
@fragment fn assa(v:V)->@location(0) vec4f{return vec4f(est(oct(v.uv,4,6,0.)),est(oct(v.uv,6,6,1.)),est(1.-abs(oct(v.uv,5,6,2.)*2.-1.)*1.6),est(oct(v.uv,16,4,3.)));}
@fragment fn mip(v:V)->@location(0) vec4f{return textureSampleLevel(a0,sl,v.uv,0.);}
@fragment fn desce(v:V)->@location(0) vec4f{let p=1./vec2f(textureDimensions(a0));var c=textureSampleLevel(a0,sl,v.uv,0.)*4.;for(var i=0;i<4;i++){let o=vec2f(f32(i&1)*2.-1.,f32(i>>1)*2.-1.);c+=textureSampleLevel(a0,sl,v.uv+o*p,0.)*3.;}return clamp(c/16.,vec4f(0.),vec4f(24.));}
@fragment fn sobe(v:V)->@location(0) vec4f{let p=1./vec2f(textureDimensions(a0));var c=vec4f(0.);for(var i=-1;i<2;i++){for(var j=-1;j<2;j++){c+=textureSampleLevel(a0,sl,v.uv+vec2f(f32(i),f32(j))*p,0.)*f32((2-abs(i))*(2-abs(j)));}}return c/16.*.92;}
fn marcaF(q:vec2f,e:vec4f,eq:f32)->vec4f{let b=abs(q)-vec2f(.70);let d=length(max(b,vec2f(0.)))+min(max(b.x,b.y),0.)-.14;let den=sm(.03,-.03,d);let bd=exp(-abs(d+.02)*26.);let ic=max(sm(.04,0.,length(q-vec2f(0.,-.22))-.23),sm(.04,0.,length((q-vec2f(0.,.62))*vec2f(.82,1.))-.42)*step(q.y,.60));let cor=mix(vec3f(.42,.52,.80),vec3f(.95,.30,.30),eq);
 let c=mix(vec3f(.075,.080,.13),vec3f(.12,.055,.070),eq)+ic*(vec3f(.22,.22,.28)+cor*.30);return vec4f(c*den*.92+cor*bd*(1.+e.x*.8)+vec3f(1.,.97,.92)*e.y*den*.75,max(den*.92,bd*.6))*e.z;}
@fragment fn final_(v:V)->@location(0) vec4f{let t=u.f.x;let c0=camera(t);let f=vec2f(c0.w,350.);let px=v.uv*u.k.zw+u.k.xy;let q=(px-c0.xy-f)/(1.+c0.z)+f;let cl=clima(t);let ce=vec2f(.5);
 let raw=textureSampleLevel(a0,sl,v.uv,0.);let ha=textureSampleLevel(a1,sl,v.uv,0.).rgb;let on=onda(t);var uvA=q/vec2f(1280.,720.);if(on.z>0.){let e=q-on.xy;let l=length(e);uvA-=e/max(l,1.)*ga(l-on.z,46.)*on.w*.016;}
 var c=raw.rgb+ha*.34;let hi=max(max(c.r,c.g),c.b);var o=mix(1.-exp(-c*1.05),min(c/max(1.,hi*.74),vec3f(1.)),.42);o+=vec3f(.12)*sm(1.6,5.,hi);o=clamp(o,vec3f(0.),vec3f(1.));
 let mx=max(max(o.r,o.g),o.b);let cob=sat(mx*(.62+.42*mx)+raw.a);o=mix(o,o*o*(3.-2.*o),.16);return vec4f(o,cob);}
/* saída: tira o serrilhado que sobrar (FXAA) e devolve o contorno (nitidez), com o fundo transparente do jogo */
fn lq(c:vec4f)->f32{return dot(c.rgb,vec3f(.30,.55,.15))+c.a*.25;}
@fragment fn sai(v:V)->@location(0) vec4f{let td=vec2f(textureDimensions(a0));let p=1./td;let q=v.uv;
 let M=textureSampleLevel(a0,sl,q,0.);let n=textureSampleLevel(a0,sl,q+vec2f(0.,-1.)*p,0.);let s=textureSampleLevel(a0,sl,q+vec2f(0.,1.)*p,0.);let e=textureSampleLevel(a0,sl,q+vec2f(1.,0.)*p,0.);let w=textureSampleLevel(a0,sl,q+vec2f(-1.,0.)*p,0.);let lM=lq(M);let lN=lq(n);let lS=lq(s);let lE=lq(e);let lW=lq(w);
 let hi=max(lM,max(max(lN,lS),max(lE,lW)));let lo=min(lM,min(min(lN,lS),min(lE,lW)));let co=hi-lo;var c=M;
 if(co>max(.045,hi*.11)){let nw=lq(textureSampleLevel(a0,sl,q+vec2f(-1.,-1.)*p,0.));let ne=lq(textureSampleLevel(a0,sl,q+vec2f(1.,-1.)*p,0.));let sw=lq(textureSampleLevel(a0,sl,q+vec2f(-1.,1.)*p,0.));let se=lq(textureSampleLevel(a0,sl,q+vec2f(1.,1.)*p,0.));var dir=vec2f(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));let red=max((nw+ne+sw+se)*.03125,.0078);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+red),vec2f(-8.),vec2f(8.))*p;
  let A=.5*(textureSampleLevel(a0,sl,q-dir*.1667,0.)+textureSampleLevel(a0,sl,q+dir*.1667,0.));let B=A*.5+.25*(textureSampleLevel(a0,sl,q-dir*.5,0.)+textureSampleLevel(a0,sl,q+dir*.5,0.));let l=lq(B);c=select(B,A,l<lo||l>hi);}
 let mn=min(M,min(min(n,s),min(e,w)));let mx=max(M,max(max(n,s),max(e,w)));let fo=u.p[1].z;c=clamp(c+(c-(n+s+e+w)*.25)*fo,mn,mx);return vec4f(min(c.rgb,vec3f(1.)),c.a);}
`;
async function motorAnima(cv,E,perdeu=()=>{}){
 
 let W=cv.width,H=cv.height;const d=await UL.dev(),fmt=navigator.gpu.getPreferredCanvasFormat(),ctx=cv.getContext&&cv.getContext("webgpu"),HDR="rgba16float",T=GPUTextureUsage,B=GPUBufferUsage;let fim=false;
 ctx&&ctx.configure({device:d,format:fmt,alphaMode:"premultiplied"});
 const VF=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,C=GPUShaderStage.COMPUTE,F=GPUShaderStage.FRAGMENT;
 const l0=d.createBindGroupLayout({entries:[{binding:0,visibility:VF|C,buffer:{}},{binding:1,visibility:VF|C,sampler:{}},{binding:2,visibility:VF|C,sampler:{}},...[3,4,5,6,7,8,9,10].map(binding=>({binding,visibility:VF|C,texture:{}}))]}),
  lt=d.createBindGroupLayout({entries:[{binding:0,visibility:F,texture:{}},{binding:1,visibility:F,texture:{}}]}),lp=d.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}}]}),lc=d.createBindGroupLayout({entries:[{binding:0,visibility:C,buffer:{type:"storage"}}]});
 const lb=d.createBindGroupLayout({entries:[{binding:0,visibility:F,texture:{}}]}),pl=(...b)=>d.createPipelineLayout({bindGroupLayouts:b}),mod=async c=>{const m=d.createShaderModule({code:c}),e=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(e.length)throw Error(E.nome+": "+e.slice(0,6).map(x=>x.lineNum+":"+x.linePos+" "+x.message+" « "+c.split("\n")[x.lineNum-1].slice(Math.max(0,x.linePos-60),x.linePos+60)).join(" | "));return m};
 const COM=["mds","sas","nar","rb","ok"].includes(E.nome)?A2_COMUM.replace("const EU=vec2f(190.,350.)","const EU=vec2f(640.,350.)"):A2_COMUM;const [me,mc,mp]=await Promise.all([mod(COM+E.code+A2_PINTA+`
@group(1) @binding(0) var base:texture_2d<f32>;
fn pos_(v:V)->vec2f{let c=camera(u.f.x);let f=vec2f(c.w,350.);return (v.uv*u.k.zw+u.k.xy-c.xy-f)/(1.+c.z)+f;}
/* a base (campo e frente) sai em resolução menor, comprimida em 0..1 para poder ser ampliada sem serrilhar */
fn aperta(c:vec4f)->vec4f{let k=max(c,vec4f(0.));return vec4f(k.rgb/(1.+max(k.r,max(k.g,k.b))),k.a);}
fn solta_(c:vec4f)->vec4f{return vec4f(c.rgb/max(1.-max(c.r,max(c.g,c.b)),.004),c.a);}
@fragment fn fcampo(v:V)->@location(0) vec4f{return aperta(campo(pos_(v),u.f.x));}
@fragment fn ffrente(v:V)->@location(0) vec4f{return aperta(frente(pos_(v),u.f.x));}`+["campo","frente"].map(n=>`
/* na resolução da tela: onde a base é lisa, só amplia; onde há contorno, calcula de novo no ponto exato, com 1 a 4 amostras */
@fragment fn f${n}N(v:V)->@location(0) vec4f{let tb=vec2f(textureDimensions(base));let c=textureSampleLevel(base,sl,v.uv,0.);let i=vec2i(floor(v.uv*tb-.5));let m=vec2i(tb)-1;
 let a=textureLoad(base,clamp(i,vec2i(0),m),0);let b=textureLoad(base,clamp(i+vec2i(1,0),vec2i(0),m),0);let e=textureLoad(base,clamp(i+vec2i(0,1),vec2i(0),m),0);let f=textureLoad(base,clamp(i+vec2i(1,1),vec2i(0),m),0);
 let df=max(max(a,b),max(e,f))-min(min(a,b),min(e,f));let k=max(max(df.r,df.g),max(df.b,df.a*.8));let lim=u.p[0].z;if(k<=lim){return solta_(c);}
 let am=i32(u.p[0].w);var s=vec4f(0.);let px=u.k.zw/u.f.yz;let o=pos_(v);let es=1.+camera(u.f.x).z;
 for(var j=0;j<am;j++){let g=select(vec2f(0.),array<vec2f,4>(vec2f(-.125,-.375),vec2f(.375,-.125),vec2f(-.375,.125),vec2f(.125,.375))[j]*select(1.,1.33,am==2),am>1);s+=aperta(${n}(o+g*px/es,u.f.x));}
 return solta_(mix(c,s/f32(am),smoothstep(lim,lim*1.7,k)));}`).join("")),mod(COM+E.code.replace(/\/\*DES\*\/[\s\S]*?\/\*FIM\*\//,"")+`
@group(1) @binding(0) var<storage,read_write> sai:array<P>;
@compute @workgroup_size(64) fn simula(@builtin(global_invocation_id) g:vec3u){if(g.x<${E.n}u){sai[g.x]=parte(g.x,u.f.x);}}`),mod(COM+E.code.replace(/\/\*DES\*\/[\s\S]*?\/\*FIM\*\//,"")+A2_POST)]);
 const pre={srcFactor:"one",dstFactor:"one-minus-src-alpha"},mais={srcFactor:"one",dstFactor:"one"},rp=(m,v,f,format,l,b)=>d.createRenderPipelineAsync({layout:l,vertex:{module:m,entryPoint:v},fragment:{module:m,entryPoint:f,targets:[{format,blend:b&&{color:b,alpha:b}}]},primitive:{topology:"triangle-list"}});
 const LDR="rgba8unorm",pt=pl(l0,lt),[pa,pm,pd,ps,po,pf,pe,pp,pc,pz,pF,pE]=await Promise.all([rp(mp,"tela","assa","rgba8unorm",pt),rp(mp,"tela","mip","rgba8unorm",pt),rp(mp,"tela","desce",HDR,pt),rp(mp,"tela","sobe",HDR,pt,mais),rp(mp,"tela","final_",LDR,pt),rp(me,"tela","fcampo",HDR,pl(l0)),E.frente?rp(me,"tela","ffrente",HDR,pl(l0)):null,rp(me,"vp","fp",HDR,pl(l0,lp),pre),d.createComputePipelineAsync({layout:pl(l0,lc),compute:{module:mc,entryPoint:"simula"}}),rp(mp,"tela","sai",fmt,pt),rp(me,"tela","fcampoN",HDR,pl(l0,lb),pre),E.frente?rp(me,"tela","ffrenteN",HDR,pl(l0,lb),pre):null]);
 const ub=d.createBuffer({size:128,usage:B.UNIFORM|B.COPY_DST}),sb=d.createBuffer({size:E.n*48,usage:B.STORAGE}),sl=d.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),sr=d.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",addressModeU:"repeat",addressModeV:"repeat"});
 const vazio=d.createTexture({size:[1,1],format:"rgba8unorm",usage:T.TEXTURE_BINDING}).createView(),gt=(a,b=vazio)=>d.createBindGroup({layout:lt,entries:[{binding:0,resource:a},{binding:1,resource:b}]}),gb=a=>d.createBindGroup({layout:lb,entries:[{binding:0,resource:a}]});
 const rt=d.createTexture({size:[256,256],format:"r8unorm",usage:T.TEXTURE_BINDING|T.COPY_DST}),rd=new Uint8Array(65536);let s0=1234567;for(let i=0;i<65536;i++){s0=(Math.imul(s0,1664525)+1013904223)>>>0;rd[i]=s0>>>24}d.queue.writeTexture({texture:rt},rd,{bytesPerRow:256},[256,256]);
 const g0=(n,tx)=>d.createBindGroup({layout:l0,entries:[{buffer:ub},sl,sr,rt.createView(),n,...Array.from({length:6},(_,i)=>tx[i]||vazio)].map((resource,binding)=>({binding,resource}))}),bv=g0(vazio,[]);
 const cheia=(e,view,p,b0,b1,loadOp="clear")=>{const r=e.beginRenderPass({colorAttachments:[{view,loadOp,storeOp:"store",clearValue:[0,0,0,0]}]});r.setPipeline(p);r.setBindGroup(0,b0);if(b1)r.setBindGroup(1,b1);r.draw(3);r.end()};
 const comMip=(x,n)=>{const e=d.createCommandEncoder(),vi=k=>x.createView({baseMipLevel:k,mipLevelCount:1});for(let k=1;k<n;k++)cheia(e,vi(k),pm,bv,gt(vi(k-1)));d.queue.submit([e.finish()]);return x.createView()};
 const nx=UL.c.nx||(UL.c.nx=d.createTexture({size:[1024,1024],mipLevelCount:1,format:"rgba8unorm",usage:T.RENDER_ATTACHMENT|T.TEXTURE_BINDING}));if(!UL.c.nxP){UL.c.nxP=1;const e=d.createCommandEncoder();cheia(e,nx.createView(),pa,bv,gt(vazio));d.queue.submit([e.finish()])}
 const foto=v=>typeof v=="string"&&v?UL.um("f:"+v,()=>foto_(v)):foto_(v),foto_=async v=>{if(!v)return vazio;const i=typeof v=="function"?v():await createImageBitmap(await(await fetch(v)).blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),n=1+Math.floor(Math.log2(Math.max(i.width,i.height))),x=d.createTexture({size:[i.width,i.height],mipLevelCount:n,format:"rgba8unorm",usage:T.TEXTURE_BINDING|T.COPY_DST|T.RENDER_ATTACHMENT});d.queue.copyExternalImageToTexture({source:i},{texture:x},[i.width,i.height]);return comMip(x,n)};
 const lt0=await Promise.all([ULTRA_ARENA,E.rocha&&U3_ROCHA,E.fumo&&U3_FUMO[0],E.fumo&&U3_FUMO[1],...(E.tx||[])].map(foto)),b0=g0(nx.createView(),lt0),bp=d.createBindGroup({layout:lp,entries:[{binding:0,resource:{buffer:sb}}]}),bc=d.createBindGroup({layout:lc,entries:[{binding:0,resource:{buffer:sb}}]});
 const B0=b0,rosto=(bmp,id)=>UL.um("r:"+id,()=>foto_(()=>bmp)).then(v=>g0(nx.createView(),[...lt0.slice(0,4),v,...lt0.slice(5)]));const ESC=[1,.85,.7,.58,.48,.4,.33,.28,.24];
 /* níveis: [parte da tela, base em relação à parte, amostras no contorno, contraste que manda recalcular]. Raios, faíscas e contornos ficam na primeira; só a base lisa cai muito */
 const NIV=[[1,.72,4,.030],[1,.58,2,.040],[1,.46,1,.055],[.88,.42,1,.065],[.76,.40,1,.075],[.64,.38,1,.09],[.52,.36,1,.11],[.44,.36,1,.13]];let k=0,cor,ldr,bA,bE,gA,gE,niv,bd,bs,bo,bz,pula=0,w=1,h=1,velhas=[];
 /* n = nível. O brilho usa sempre a mesma medida do palco (0,8 px por unidade), para não encolher quando a imagem fica mais nítida */
 function monta(n){k=Math.max(0,Math.min(NIV.length-1,n));velhas.forEach(x=>x.destroy());velhas=[];const [q,b]=NIV[k],tex=(w,h,f=HDR)=>{const x=d.createTexture({size:[Math.max(1,w),Math.max(1,h)],format:f,usage:T.RENDER_ATTACHMENT|T.TEXTURE_BINDING});velhas.push(x);return x.createView()};w=Math.max(2,Math.round(W*q));h=Math.max(2,Math.round(H*q));
  bA=tex(Math.round(w*b),Math.round(h*b));gA=gb(bA);if(pe){bE=tex(Math.round(w*b),Math.round(h*b));gE=gb(bE)}cor=tex(w,h);ldr=tex(w,h,LDR);pula=Math.max(0,Math.min(3,Math.round(Math.log2(w/palco/.8))));const N=6+pula;
  niv=Array.from({length:N},(_,i)=>tex(w>>(i+1),h>>(i+1)));bd=niv.map((_,i)=>gt(i?niv[i-1]:cor));bs=niv.map(v=>gt(v));bo=gt(cor,niv[pula]);bz=gt(ldr)}
 let palco=1600;/* quantas unidades do palco cabem na largura */
 const LUG=[-160,-90,1600,900,190,200,0,0,190,350,0,0,190,500,0,0,1090,200,0,0,1090,350,0,0,1090,500,0,0];function quadro(t,alvo,b0_,lug){const b0=b0_||B0,L=new Float32Array([t,w,h,ESC[k],...(lug||LUG)]);if(Math.abs(L[6]-palco)>palco*.02){palco=L[6];monta(k);L[1]=w;L[2]=h}L[10]=NIV[k][3];L[11]=NIV[k][2];L[14]=k>2?.55:.32;d.queue.writeBuffer(ub,0,L);const e=d.createCommandEncoder();{const c=e.beginComputePass();c.setPipeline(pc);c.setBindGroup(0,b0);c.setBindGroup(1,bc);c.dispatchWorkgroups(Math.ceil(E.n/64));c.end()}
  cheia(e,bA,pf,b0);if(pe)cheia(e,bE,pe,b0);
  {const r=e.beginRenderPass({colorAttachments:[{view:cor,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});r.setBindGroup(0,b0);r.setPipeline(pF);r.setBindGroup(1,gA);r.draw(3);r.setPipeline(pp);r.setBindGroup(1,bp);r.draw(6,E.n);if(pE){r.setPipeline(pE);r.setBindGroup(1,gE);r.draw(3)}r.end()}
  const N=niv.length;for(let i=0;i<N;i++)cheia(e,niv[i],pd,b0,bd[i]);for(let i=N-1;i>pula;i--)cheia(e,niv[i-1],ps,b0,bs[i],"load");cheia(e,ldr,po,b0,bo);cheia(e,alvo||ctx.getCurrentTexture().createView(),pz,b0,bz);d.queue.submit([e.finish()]);return d.queue.onSubmittedWorkDone()}
 async function mede(){const x=d.createTexture({size:[W,H],format:fmt,usage:T.RENDER_ATTACHMENT}),v=x.createView(),Q=E.pesado||[E.dur*.4,E.dur*.6];for(let n=0,p=0,z=0;;n++){monta(n);await quadro(Q[0],v);const a=performance.now();for(const t of Q)quadro(t,v);await quadro(Q[0],v);const ms=(performance.now()-a)/(Q.length+1);if(p&&ms>p*.93){monta(z);x.destroy();return p<33}if(ms<14||n==ESC.length-1){x.destroy();return ms<33}p=ms;z=n;if(ms>45)n=ESC.length-2}}
 /* desce um nível se faltar quadro; com 3 s seguidos de folga volta a subir. Se cair logo depois de subir, espera o dobro para tentar de novo */
 let s=[],bom=0,quer=8,topo=0,era=0,trava=0;/* desce um nível quando falta quadro. Se não adiantou, volta: a demora era de outra coisa e a imagem só ficava pior */function ritmo(ms){if(ms>1000)return true;if(s.push(ms)<24)return true;const m=s.sort((a,b)=>a-b).slice(0,22).reduce((a,b)=>a+b)/22;s=[];if(m<=18){era=0;if(k>topo&&++bom>=quer){bom=-2;monta(k-1)}return true}if(bom<0)quer=Math.min(64,quer*2);bom=0;if(era&&m>era*.93&&k>topo){era=0;trava=10;monta(k-1);return m<45}era=0;if(trava){trava--;return m<45}if(k<ESC.length-1){era=m;monta(k+1);return true}return m<45}
 monta(0);return{tam(w,h){W=w;H=h;monta(k)},rosto,quadro,mede,ritmo,monta,get escala(){return ESC[k]},get nivel(){return k},niveis:NIV.length,duracao:E.dur,device:d,fmt,solta(){velhas.forEach(x=>x.destroy());velhas=[]},dispose(){fim=true;velhas.forEach(x=>x.destroy());velhas=[];sb.destroy();ub.destroy()}}}
const FX={};
/* peças de luz comuns e valores de fábrica */
const A2_LUZ=/*wgsl*/`
const BR=vec3f(.92,.96,1.);
// aro de luz: miolo fino e halo
fn aro(d:f32,w:f32)->f32{return ga(d,w)+.30*cauda(d,w*4.);}
// ponto de luz com estrela de lente
fn sol(q:vec2f,r:f32,c:vec3f,t:f32)->vec3f{if(r<.3){return vec3f(0.);}let l=length(q);let a=atan2(q.y,q.x);let n=nv(vec2f(a*.16+t*.05,l*.0012-t*.16));let o=gira(q,.785);
 let x=ga(q.y,r*.055+.5)*ga(q.x,r*5.5)+ga(q.x,r*.06+.5)*ga(q.y,r*3.1)+.55*(ga(o.x,r*.03+.4)*ga(o.y,r*2.)+ga(o.y,r*.03+.4)*ga(o.x,r*2.));
 return BR*(ga(l,r*.62)*3.2+x*1.8)+c*(ga(l,r*1.15)*1.5+cauda(l,r*1.9)*.62+cauda(l,r*3.4)*n.r*n.r*.9+x*.8);}
// lança de relâmpago: corpo branco irregular com borda de cor e fiapos. cab, cau = ponta e rabo em px ao longo de A->B
fn lanca(p:vec2f,A:vec2f,B:vec2f,cau:f32,cab:f32,w0:f32,sd:f32,c:vec3f,t:f32)->vec3f{let d=B-A;let L=length(d);let U=d/L;let e=p-A;let x=dot(e,U);let y0=dot(e,vec2f(-U.y,U.x));if(x<cau-40.||x>cab+40.||abs(y0)>150.){return vec3f(0.);}
 let k=(x-cau)/max(cab-cau,1.);let ti=floor(t*24.)*3.7+sd;let zi=(nr(x*.018+ti)*46.+nr(x*.047+ti*1.7)*22.);let y=y0-zi*sm(0.,60.,x)*sm(L+4.,L-70.,x);let se=fract(x*.021+h1(ti))*fract(x*.021+h1(ti));let w=w0*sm(-.02,.16,k)*sm(1.04,.80,k)*(.55+.75*se+.35*ns(vec2f(x*.05,ti)));
 let a=abs(y);let den=sm(1.,-1.,a-w);let br=sm(1.2,-1.2,a-w*.52);let f1=ga(y-w*1.6-7.*nr(x*.03+ti*3.),1.5)*step(.45,ns(vec2f(x*.028,ti+5.)));let f2=ga(y+w*1.9+8.*nr(x*.026+ti*5.),1.2)*step(.5,ns(vec2f(x*.031,ti+9.)));let v=sm(-.05,.05,k)*sm(1.05,.95,k);
 return (c*den*1.5+BR*br*2.2+c*(cauda(max(a-w,0.),9.)*.75+cauda(max(a-w,0.),34.)*.28)+(c*1.4+BR*.5)*(f1+f2))*v;}
fn sobre(o:vec4f,c:vec3f,a:f32)->vec4f{return vec4f(o.rgb*(1.-a)+c*a,1.-(1.-o.a)*(1.-a));}
fn cobre(d:f32)->f32{return sm(.9,-.9,d);}
// corpo de feixe: x corre, y de lado, w = meia largura. c = borda, g = halo
fn feixe(x:f32,y:f32,w:f32,t:f32,sd:f32,c:vec3f,g:vec3f)->vec3f{let n=nv(vec2f((x-t*1450.)*.0010,y*.0095/max(w*.05,1.)+sd*.31));let n2=nv(vec2f((x-t*2100.)*.0023,y*.020/max(w*.05,1.)+sd*.7));let yy=y+(n.g-.5)*w*.55;let d=abs(yy)-w*(.84+.34*n.r);return BR*(ga(yy,w*.60)*1.9+ga(d+2.5,2.4)*.8)+c*(ga(d,w*.50+2.)*1.6+ga(yy-w*.5*(n2.g-.5),w*.7)*n2.b*n2.b*1.2+ga(d-w*(.35+.5*n2.a),1.6)*step(.5,n2.r)*.9)+g*(ga(y,w*2.3)*.42+cauda(y,w*3.2)*.17);}
// fita em espiral em volta de um feixe. devolve luz e quanto ela tapa o que está atrás
fn espira(x:f32,y:f32,R:f32,f:f32,k:f32,th:f32,c:vec3f)->vec4f{let dp=cos(f);let dz=(y-R*sin(f))/sqrt(1.+k*k*R*R*dp*dp)/th;let fr=sm(-.25,.55,dp);return vec4f((c*(ga(dz,1.15)*1.8+ga(dz,2.7)*.30)+mix(c,BR,.6)*ga(dz-.25,.34)*1.5)*mix(.22,1.,fr),ga(dz,1.2)*sm(0.,.6,dp));}
// esfera de energia: miolo claro, pele turbulenta e franja que foge
fn bola(v:vec2f,R:f32,t:f32,c:vec3f,g:vec3f)->vec3f{if(R<1.){return vec3f(0.);}let r=length(v);if(r>R*4.5){return vec3f(0.);}let u0=uni(atan2(v.y,v.x));let n=nv(u0*.12+vec2f(r/R*.10-t*.55,t*.21));let n2=nv(v/R*.16+vec2f(t*.17,-t*.13));let d=r-R*(.93+.20*(n.r-.5)+.10*(n.a-.5));let z=sqrt(max(1.-r*r/(R*R),0.));return BR*sm(R*.10,-R*.22,d)*(1.15+.55*n2.g)+c*(ga(d,R*.13+1.)*1.7+sm(0.,-R*.3,d)*(1.-z)*.8+n.b*n.b*ga(d-R*.12,R*.20)*1.5)+g*(ga(r,R*1.55)*.9+cauda(r,R*1.9)*.28);}
// roda de carroça (distância em px)
fn roda(q:vec2f,R:f32,n:f32,gi:f32)->f32{let r=length(q);let a=atan2(q.y,q.x)+gi;let c=(fract(a/TAU*n+.5)-.5)/n*TAU*r;let ra=max(abs(c)-R*.028*(1.6-.7*r/R),max(R*.14-r,r-R*.90));return min(min(abs(r-R*.92)-R*.072,abs(r-R*.75)-R*.020),min(abs(r-R*.15)-R*.055,ra));}
// língua de fogo: q.x do centro, q.y altura acima da base. devolve luz e cobertura
fn chama(q:vec2f,W:f32,H:f32,t:f32,sd:f32,c0:vec3f,c1:vec3f,c2:vec3f)->vec4f{let k=q.y/H;if(k<-.12||k>1.25||abs(q.x)>W*1.9){return vec4f(0.);}let e=W/260.;let n=nv(vec2f(q.x*.0030/max(e,.25)+sd*.37,q.y*.0019/max(e,.25)+t*.95));let n2=nv(vec2f(q.x*.0075/max(e,.25)+sd*.7,q.y*.0040/max(e,.25)+t*1.75));let x=q.x+W*.42*(n.g-.5)*sat(k*1.6);let co=W*(1.02-.62*sat(k))*sm(-.12,.10,k);let l=1.-abs(x)/max(co,1.);let v=l*1.25+(n.r-.5)*1.25+(n2.r-.5)*.70-k*1.12+.12;let m=sm(.0,.16,v);let cc=mix(mix(c0,c1,sm(.05,.34,v)),c2,sm(.34,.80,v));return vec4f(cc*m*(.55+.9*sat(v)),m*.55);}
// estrela de plasma: grãos que fervem, veios quentes e beira acesa. v = do centro, R = raio, g = giro. c0 escuro, c1 médio, c2 claro. devolve cor e cobertura
fn astro(v:vec2f,R:f32,g:f32,t:f32,c0:vec3f,c1:vec3f,c2:vec3f)->vec4f{let r=length(v)/R;if(r>1.03){return vec4f(0.);}let z=sqrt(max(1.-r*r,0.));let q=v/R/(.62+.55*z)*.5;let u0=q+vec2f(g*.16,g*.04);let w=nv(u0*.55+vec2f(t*.021,-t*.017));let d=(w.rg-.5)*.34;let a=nv(u0*.95+d+vec2f(-t*.030,t*.012));let b=nv(u0*2.1+d*1.7+vec2f(t*.05,t*.035));let e=nv(u0*4.6-d*1.3+vec2f(-t*.09,t*.04));
 let fio=pow(1.-abs(a.g*2.-1.),3.)*.55+pow(1.-abs(b.r*2.-1.),4.)*.45;let k=a.r*.45+b.g*.26+fio*.50+(e.r-.5)*.30-.10;let man=sm(.40,.12,a.r*.6+w.b*.4);
 var c=mix(c0,c1,sm(.10,.52,k));c=mix(c,c2,sm(.48,.92,k));c+=c2*pow(sat(k*1.02),5.)*.9;c*=1.-.62*man;let li=pow(1.-z,2.2);c=c*(.80+.35*z)+c1*li*.9+c2*pow(li,3.)*.9;return vec4f(c,sm(1.012,.992,r));}
// rachaduras no piso a partir de c. al = até onde vão. x = luz, y = distância no plano do chão
fn racha(p:vec2f,c:vec2f,q:f32,al:f32)->vec2f{let w=vec2f(p.x-c.x,(p.y-c.y)*3.7);let L=length(w);if(q<=0.||L>al*1.7+40.){return vec2f(0.,L);}let g=atan2(w.y,w.x);var f=0.;for(var i=0;i<14;i++){let fi=f32(i);let g0=fi*.4488+.25*h1(fi*3.+c.x);let da=(fract((g-g0+.17*(ns(vec2f(L*.013,fi*7.))-.5)+.08*(ns(vec2f(L*.052,fi*3.))-.5))/TAU+.5)-.5)*TAU*L;let M=al*(.7+.9*h1(fi*5.));f+=(ga(da,3.2)*1.4+cauda(da,15.)*.24)*sm(24.,80.,L)*sm(M,M*.45,L);}return vec2f(f*sm(900.*(1.-exp(-q*4.5)),0.,L*.6),L);}
// bola de fogo de explosão: v do centro, q = tempo desde o estouro. cor já multiplicada e cobertura
fn fogo(v:vec2f,q:f32,R1:f32,c0:vec3f,c1:vec3f,c2:vec3f,c3:vec3f)->vec4f{if(q<=0.||q>1.5||length(v)>R1*2.6+60.){return vec4f(0.);}let G=1.-exp(-q*4.5);let w=v/(R1*(.5+.9*G));let w1=nv(w*.19+vec2f(.6,q*.26));let w2=nv(w*.44+vec2f(w1.g*.18,q*.46));let w3=nv(w*1.1+vec2f(.4+w1.r*.12,q*.8));let l=length(vec2f(v.x,v.y/(1.+.30*G*step(v.y,0.))));let R=R1*(.18+.82*G);let k=(R*(.50+.56*w1.r+.32*w2.r+.16*(w3.r-.5))-l)/(R*.34);let f=jan(0.,.03,.30,1.3,q);let m=sm(0.,.10,k)*(1.-.9*sm(.35,1.05,q+.5*(w2.g-.5)));let fi=q2(1.-abs(w3.g*2.-1.));let ca=k+.35*fi+.3*(w2.a-.5);var c=mix(c0,c1,sm(.10,.70,ca));c=mix(c,c2,sm(.8,1.5,ca));c=mix(c,c3,sm(1.6,2.4,ca)*exp(-q*2.4));return vec4f(c*m*f+f*(c1*cauda(max(-k,0.),.40)*.55*(1.-m)+c2*ga(k-.05,.07)*.5*m),f*m*.85);}
fn por(o:vec4f,s:vec4f,f:f32)->vec4f{return vec4f(o.rgb*(1.-s.a*f)+s.rgb*f,1.-(1.-o.a)*(1.-s.a*f));}
// aro que abre: z de 0 a 1
fn abreAro(l:f32,z:f32,r0:f32,r1:f32,w:f32)->f32{if(z<=0.||z>=1.){return 0.;}return jan(0.,.06,.3,1.,z)*aro(l-r0-r1*(1.-pow(1.-z,2.4)),w);}
// aura lisa de Dragon Ball: gota com línguas pontudas inclinadas para cima, miolo transparente. v.y para cima a partir da base
fn aura(v:vec2f,W:f32,H:f32,t:f32,sd:f32,c:vec3f,g:vec3f)->vec4f{let k=v.y/H;if(k<-.12||k>1.5||abs(v.x)>W*2.3+40.){return vec4f(0.);}let la=select(0.,.5,v.x>0.);let n=nv(vec2f(v.x*.0016+sd,v.y*.0013-t*.62));let vx=v.x+W*(.16*sin(k*3.6-t*2.6+sd*6.)*sat(k)+.20*(n.r-.5));let u0=abs(vx)/W;let kk=clamp(k,0.,1.4);
 let base=1.06*pow(sat(1.-kk*.86),.60)*sm(-.12,.20,k);let q1=k-.62*u0;let s1=fract(q1*2.3-t*1.25+la+sd);let s2=fract(q1*4.9-t*2.1+la*1.6+sd*2.3);let li=.40*pow(s1,1.7)*sm(1.,.90,s1)+.17*pow(s2,1.6)*sm(1.,.86,s2);let l=base*(.80+li*(.35+.75*sat(k)))-1.6*max(k-1.02,0.);let d=(u0-l)*W*.82;let e=sm(-.12,.04,k);
 let fi=pow(sat(nv(vec2f(vx*.0070+sd,v.y*.0010-t*1.3)).b),3.);let de=sm(2.5,-2.5,d);return vec4f(e*(vec3f(1.)*ga(d+1.,2.0)*.70+c*(ga(d,5.)*.95+ga(d+14.,18.)*.34)+c*fi*de*.24*sm(-W*.85,0.,d)+g*(cauda(max(d,0.),15.)*.55*(1.-de)+de*.10)),de*.14*e);}
// golpe em meia-lua: v do meio do corte, z = idade de 0 a 1. x corre no fio
fn corte(v:vec2f,an:f32,L:f32,W:f32,cu:f32,z:f32,c:vec3f)->vec4f{if(z<=0.||z>=1.){return vec4f(0.);}let e=gira(v,-an);let x=e.x/L;if(abs(x)>1.05||abs(e.y)>L*.6+60.){return vec4f(0.);}let y=e.y+cu*L*(x*x-.35);let cab=mix(-1.1,1.1,sm(0.,.20,z));let cau=mix(-1.1,1.1,sm(.16,.95,z));let k=sm(cau-.02,cau+.75,x)*step(x,cab);let w=W*pow(max(1.-x*x,0.),.8)*k*sm(1.,.35,z);let d=max(-y-w*.35,y-w);let m=sm(1.2,-1.2,d)*step(.4,w);return vec4f(mix(c,vec3f(1.),.55+.35*sm(0.,-w*.5,d))*m*1.5+c*(ga(d,2.2)*.9+cauda(max(d,0.),9.)*.55)*k*sm(1.,.4,z)*sm(1.05,.8,abs(x)),m*.8);}
// partículas prontas
fn fagulha(n:f32,a:vec3f,b:vec3f,q:f32,O:vec2f,V:f32,gr:f32,D0:f32,c:vec3f)->P{let D=D0*(.35+.95*a.y);if(q<0.||q>D){return nada();}let u0=uni(n*2.4);let v=u0*V*(.10+.90*b.x*b.x);let k=(1.-exp(-q*2.4))/2.4;let o=O+u0*V*.05*b.z+v*k+vec2f(0.,gr*q*q);let w=v*exp(-q*2.4)+vec2f(0.,2.*gr*q);return traco(o,o-w*.042,.6+1.6*b.y*b.y,c*sm(D,D*.25,q)*2.1);}
fn poeira(n:f32,a:vec3f,b:vec3f,t:f32,c:vec3f,f:f32)->P{let L=2.2+1.7*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let s=floor(p0)*3.;let x=1280.*h1(n*1.7+s)+24.*sin(q*7.+n);let y=690.-650.*q*(.4+.7*b.x);let u0=vec2f(9.*cos(q*7.+n),-5.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.5*pow(b.x,3.),c*sin(PI*q)*f*(.6+1.*b.z));}
fn entulho(n:f32,a:vec3f,b:vec3f,q:f32,O:vec2f,V:f32,c:vec3f,br:f32)->P{if(q<0.||q>2.8){return nada();}let an=(a.y-.5)*2.9;let v=vec2f(sin(an)*V*(.30+.80*b.x),-cos(an)*V*(.40+.60*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=O+vec2f(190.*(a.x-.5),0.)+v*k+vec2f(0.,410.*q*q);if(o.y>715.){return nada();}return placa(o,(5.+34.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*9.,.72+.4*a.z,c,2.,1.,n,exp(-q)*br);}
fn vapor(a:vec3f,b:vec3f,q:f32,D0:f32,O:vec2f,E:vec2f,r:f32,c:vec3f,cob:f32,br:f32)->P{let D=D0*(.7+.5*b.x);if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.);let an=(a.y-.5)*3.2;let o=O+vec2f(sin(an)*E.x*(.3+.7*a.z)*k,-cos(an)*E.y*(.3+.7*b.y)*k-26.*q);let z=1.-exp(-q*1.4);return placa(o,r*(.35+.75*z)*(.65+.7*b.z),(a.z-.5)*2.4,1.,c*(.35+.75*b.y),3.,cob*sm(D,D*.3,q)*sm(0.,.06,q),1.+q/D*42.,br*exp(-q*2.)*(.3+.9*b.x));}
`;
function fxa(o){const d={camera:"return vec4f(0.,0.,0.,640.);",clima:"return vec4f(.10,.22,.50,.8);",onda:"return vec4f(0.);",MEST:"return vec4f(0.,0.,1.,0.);",frente_:"return vec4f(0.);"},g=n=>o[n]||d[n];
 return{nome:o.nome,dur:o.dur,n:o.n,pesado:o.pesado,rocha:o.rocha,fumo:o.fumo,tx:o.tx,frente:!!o.frente,code:A2_LUZ+`
fn camera(t:f32)->vec4f{${g("camera")}}
fn clima(t:f32)->vec4f{${g("clima")}}
fn onda(t:f32)->vec4f{${g("onda")}}
fn MEST(i:u32,t:f32)->vec4f{${g("MEST")}}
${o.comum||""}
/*DES*/
fn desenho(q:vec2f,s:R)->vec4f{let k=s.k;let c=s.cor.rgb;let r=length(q);${o.desenho||""}return vec4f(0.);}
fn campo(p:vec2f,t:f32)->vec4f{${o.campo}}
fn frente(p:vec2f,t:f32)->vec4f{${o.frente||d.frente_}}
/*FIM*/
fn parte(i:u32,t:f32)->P{let n=f32(i);let a=h3(n*1.31+.7);let b=h3(n*2.73+5.);${o.parte}
return nada();}`}}
// mistura "por cima" dentro do campo: o = cor já multiplicada, a = cobertura
/* base das Zonas: o campo abre em círculo a partir de quem usou, fica aceso atrás dos retratos e volta para ele no fim */
const ZB=/*wgsl*/`
const AB=.40;const FE=1e5;const FIM_=1e5;const TP=1e5;
fn Rz(t:f32)->f32{let a=sat((t-AB)/1.15);let b=sat((t-FE)/.75);return 1330.*a*a*(3.-2.*a)*(1.-b*b);}
fn frenteZ(p:vec2f,t:f32)->f32{let v=p-POS(1u);return length(v)-Rz(t)+34.*(nv(uni(atan2(v.y,v.x))*.3+vec2f(t*.2,0.)).r-.5)*sat(Rz(t)/200.);}
fn vz(t:f32)->f32{return sm(AB,AB+1.1,t)*sm(FE+.7,FE+.2,t);}
fn dentro(o:vec2f,t:f32)->f32{return sm(0.,60.,Rz(t)-length(o-POS(1u)));}
fn tA(i:u32)->f32{return select(select(.64,.45,i==1u),1.12,i>2u);}
// fecha a conta: cenário com a borda do círculo
fn moldaZ(c:vec3f,d:f32,t:f32,cor:vec3f)->vec4f{let m=sm(5.,-22.,d);let R=Rz(t);let f=step(1.,R)*sm(1325.,1000.,R);let n=nv(vec2f(d*.004,t*.3));let bd=(BR*ga(d,2.6)*1.0+cor*(ga(d,8.)*1.1+cauda(d,22.)*.26+ga(d+30.,34.)*n.b*.45))*f;return vec4f(c*m+bd,m);}
fn estrelas(p:vec2f,cel:f32,cor:f32,t:f32)->f32{let g=floor(p/cel);let h=h3(g.x*1.7+g.y*91.3+cor);let d=length(fract(p/cel)*cel-h.xy*(cel-1.6)-.8);return (ga(d,.7+1.1*h.z*h.z)+.12*cauda(d,1.6)*step(.93,h.z))*step(.62,h.z)*(.35+.65*h.x)*(.65+.35*sin(t*(1.+3.*h.y)+h.x*40.));}
fn selo(q:vec2f,e:vec3f,eq:f32)->vec4f{if(max(abs(q.x),abs(q.y))>1.6){return vec4f(0.);}let b=abs(q)-vec2f(.70);let d=length(max(b,vec2f(0.)))+min(max(b.x,b.y),0.)-.14;let den=sm(.03,-.03,d);let bd=exp(-abs(d+.02)*26.);let ic=max(sm(.04,0.,length(q-vec2f(0.,-.22))-.23),sm(.04,0.,length((q-vec2f(0.,.62))*vec2f(.82,1.))-.42)*step(q.y,.60));let cor=mix(vec3f(.42,.52,.80),vec3f(.95,.30,.30),eq);
 let c=mix(vec3f(.045,.050,.09),vec3f(.085,.032,.045),eq)+ic*(vec3f(.22,.22,.28)+cor*.30);return vec4f(c*den*.95+cor*bd*(1.+e.x*.8)+vec3f(1.,.97,.92)*e.y*den*.75,max(den*.95,bd*.6))*e.z;}
fn mais(q:vec2f,r:f32)->f32{let a=abs(q);return min(max(a.x-r*.30,a.y-r),max(a.y-r*.30,a.x-r));}
`;
function zfa(o){const s=o.sel||"return vec4f(0.,0.,1.,0.);";
return fxa(Object.assign({dur:10,pesado:[1.4,3.,5.8]},o,{MEST:"return vec4f(0.,0.,0.,0.);",
comum:ZB+`fn SEL(i:u32,t:f32)->vec4f{${s}}
fn selos(p:vec2f,t:f32)->vec4f{return vec4f(0.);}`+o.comum}))}
/* Zamasu · Relâmpago Absoluto!!: a auréola sobe, a coluna roxa cai, o casulo de luz se abre em asas, e os raios magenta furam o alvo até o chão explodir em fogo. só o efeito */
FX.za=()=>{const CO=.82,BO=1.50,AB=1.98,R=[2.85,3.20,3.52,3.80],HI=4.16,SO=6.4,FI=7.2,F=x=>x.toFixed(3);
return fxa({nome:"za",dur:FI,n:4300,rocha:1,fumo:1,pesado:[2.3,4.0,4.4],
camera:`let h=puls(t,${HI},2.6);var s=.35*puls(t,${CO},4.)+h*1.5;${R.map(r=>`s+=.42*puls(t,${F(r+.12)},7.);`).join("")}return vec4f(sin(t*97.)*8.*s,cos(t*83.)*7.*s,.035*sm(${AB},${HI},t)*sm(${SO},4.6,t)+.05*h,mix(520.,860.,sm(${R[0]},${HI},t)));`,
clima:`let e=sm(.05,.6,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.30,.16,.34),vec3f(.17,.045,.13),e),.55+.42*e);`,
onda:`let q=t-${HI};if(q<0.||q>1.){return vec4f(0.);}return vec4f(MIRA+vec2f(0.,60.),q*900.,exp(-q*3.));`,
MEST:`let e=sm(.1,.6,t)*sm(${SO+.4},${SO-.3},t);if(i==1u){return vec4f(e,.6*puls(t,.18,6.),1.,0.);}if(i==4u){var h=0.;${R.map(r=>`h+=puls(t,${F(r+.12)},8.);`).join("")}let f=puls(t,${HI},3.);return vec4f(.5,.7*h+f,1.-.9*sm(${HI},${HI+.06},t)*sm(5.7,5.1,t),.10*h+.25*f+.03*sm(2.45,2.75,t)*sm(${HI},${HI-.1},t));}return vec4f(0.,0.,1.-.45*e,0.);`,
comum:`
const RX=vec3f(.46,.20,1.);const LI=vec3f(.86,.66,1.);const MG=vec3f(1.,.07,.74);const VE=vec3f(1.,.035,.02);const LA=vec3f(1.,.30,.035);const AM=vec3f(1.,.74,.20);
fn cW(t:f32)->vec2f{return vec2f(560.,205.+6.*sin(t*1.6)*sm(${AB},${AB+.5},t));}
// 0 = casulo, .5 = ombros abertos com as asas para baixo, 1 = asas abertas
fn abre(t:f32)->f32{let q=t-${AB};return .42*sm(-.16,.06,q)+.58*select(1.-exp(-(q-.12)*6.5)*cos((q-.12)*7.),0.,q<.12);}
// de onde sai e onde chega cada raio
fn rA(j:u32,t:f32)->vec2f{let c=cW(t);return c+array<vec2f,4>(vec2f(300.,-52.),vec2f(-230.,-50.),vec2f(400.,-40.),vec2f(150.,-46.))[j];}
fn rB(j:u32)->vec2f{return MIRA+array<vec2f,4>(vec2f(-38.,22.),vec2f(26.,-26.),vec2f(6.,34.),vec2f(0.,58.))[j];}
fn rT(j:u32)->f32{return array<f32,4>(${R.map(F).join(",")})[j];}
// uma pena: q na base, x ao longo, y para o lado. devolve a distância até a borda (menor que 0 = dentro)
fn pena(q:vec2f,L:f32,W:f32)->f32{let k=clamp(q.x/L,0.,1.);let w=W*mix(1.,.0,pow(k,3.2))*sm(-.12,.10,q.x/L);let y=q.y+W*.30*k*k;return max(abs(y)-w,q.x-L)*.9;}
/* corpo de luz: silhueta lisa como no vídeo. escuro em cima, rosado embaixo, borda acesa. sem rosto, só a forma */
fn asas(p0:vec2f,t:f32)->vec4f{let q0=t-${BO};let on=sm(-.12,.18,q0);if(on<=0.){return vec4f(0.);}let o=abre(t);let c=cW(t);let lado=select(1.,-1.,p0.x<c.x);let p=vec2f((p0.x-c.x)*lado,p0.y-c.y);if(p.x>690.||p.y<-200.||p.y>330.){return vec4f(0.);}
 let ba=sin(t*2.1+.4)*sm(.8,1.,o);let e1=sat(o/.42);let e2=sat((o-.42)/.58);let S=vec2f(16.,-34.);let Wr=mix(mix(vec2f(34.,-66.),vec2f(96.,-66.),e1),vec2f(205.,-64.-8.*ba),e2);let Ti=mix(mix(vec2f(62.,18.),vec2f(116.,16.),e1),vec2f(455.,-66.-24.*ba),e2);
 var dw=1e4;var tom=0.;var pt=0.;
 for(var ca=0;ca<2;ca++){let N=select(17,12,ca==1);for(var j=0;j<N;j++){let u0=f32(j)/f32(N-1);let k=mix(.02,1.,u0);let b=mix(mix(S,Wr,k),mix(Wr,Ti,k),k);let an=mix(mix(1.60,1.50,u0),mix(1.18,.10,pow(u0,1.15))+.08*ba*u0,e2);let L=mix(mix(74.,96.,u0),mix(mix(118.,172.,u0),mix(56.,80.,u0),f32(ca)),e2)*(.94+.12*h1(f32(j)*3.7+f32(ca)));let W=mix(17.,mix(25.,19.,f32(ca)),e2);let q=gira(p-b,-an);if(q.x<-40.||q.x>L+44.||abs(q.y)>W+44.){continue;}let d=pena(q,L,W);
  if(ca==0){dw=min(dw,d);tom=max(tom,sm(2.,-3.,d)*sm(.30,.95,q.x/L));pt=max(pt,sm(1.,-2.,d)*ga(q.y+W*.3,2.2+W*.10)*sm(.35,.8,q.x/L));}else{tom=min(tom,1.-sm(9.,-9.,d)*.94);dw=min(dw,d);}}}
 // peito, capuz de luz e a cauda que afina
 let n=nv(vec2f(p.x*.0042,p.y*.0030-t*.30));let n5=nv(vec2f(p.x*.010,p.y*.0052-t*.75));let y=p.y;let lg=mix(mix(40.,62.,e1),74.,e2);let wd=mix(lg,30.,sm(2.,92.,y))*mix(1.,.36,sm(92.,250.,y))*sm(276.,238.,y);let dc=select(length(vec2f(max(abs(p.x)-wd*(1.+.10*(n5.r-.5)),-60.*step(y,276.)),max(y-276.,0.)))*sign(abs(p.x)-wd*(1.+.10*(n5.r-.5))+1e3*step(276.,y)),1e3,y<-30.);let hd=length((p-vec2f(0.,-52.))*vec2f(1.,.86))-mix(52.,42.,e2);
 let om=length(max(abs(p-vec2f(0.,-26.))-vec2f(mix(30.,60.,e1),14.),vec2f(0.)))-18.;let a0=min(dw,min(hd,om));let hh=sat(.5-.5*(dc-a0)/22.);let d=mix(a0,dc,hh)-22.*hh*(1.-hh)*.6;
 let vis=1.-sm(.0,.18,-q0*.0+max(0.,.12-q0)*1.);let di=sm(-.12,.30,q0+.28*(n.r-.5));let m=sm(1.6,-1.6,d)*di;
 // cor: roxo fechado em cima, V claro no peito, franja rosada
 let fr=sat(max(tom,sm(-6.,46.,y+6.*(n.r-.5)-abs(p.x)*.30*step(abs(p.x),110.))*sm(96.,52.,abs(p.x))));let es=vec3f(.215,.085,.74);let ro=vec3f(.86,.47,1.12);var cor=mix(es,ro,fr*.92)*(.80+.42*n.g);cor=mix(cor,vec3f(.10,.035,.42),sm(34.,8.,length((p-vec2f(0.,-46.))*vec2f(1.,.85)))*.55);cor+=ro*pt*.34;cor+=LI*pow(n5.b,3.)*.45*fr;cor+=BR*ga(p.x,wd*.42+1.)*sm(60.,150.,y)*step(y,270.)*.75;cor+=BR*exp(-length((p-vec2f(0.,34.))*vec2f(1.,1.))*.16)*1.6;
 let bo=ga(d+2.5,4.2)*m;cor+=LI*bo*1.05;let ha=(LI*ga(max(d,0.),5.)*.75+RX*cauda(max(d,0.),12.)*.62)*(1.-m)*sm(43.,12.,d)*di;
 let fi=sm(${SO-.10},${SO-1.0},t+.5*(nv(p*.004).r-.5));let br=ga(t-${SO-.55},.35)*nv(p*.006+vec2f(t*.1,0.)).b;return vec4f(cor*m+ha,m*.96)*on*fi*(1.+vec4f(br,br,br,0.)*1.5);}
// auréola de pé: duas argolas e quatro pontas
fn aureola(v:vec2f,R:f32)->f32{let r=length(v);let a=abs(v);let pt=max(a.x,a.y);let mn=min(a.x,a.y);let w=R*.055*sm(1.52,1.0,pt/R);return ga(r-R,R*.050+.6)+ga(r-R*.60,R*.045+.6)+sm(w+1.,w-1.,mn)*step(R*.60,pt)*step(pt,R*1.5);}`,
campo:`var o=vec4f(0.);
 // chão do inferno: brasa e labaredas baixas no horizonte
 let e=sm(.15,.8,t)*sm(${SO+.3},${SO-.7},t);{let n=nv(vec2f(p.x*.0021+.2,p.y*.004-t*.20));let n2=nv(vec2f(p.x*.0052-.1*t,p.y*.0065-t*.45));let y=abs(560.-p.y)/select(60.,150.,p.y<560.);let l=n.r*.62+n2.r*.55-.40-y*.72;let c=mix(VE*.70,LA*1.2,sm(.10,.42,l))*sm(.0,.13,l)*sm(-.32,.05,y)+VE*.13*sm(1.3,.0,y)*step(p.y,560.)+AM*q2(sm(.30,.62,l))*.8;let ch=sm(556.,600.,p.y);let ra=pow(1.-abs(nv(vec2f(p.x*.0016,p.y*.0052)).g*2.-1.),9.);o=vec4f((c+ch*(VE*.035+LA*ra*.55*(.6+.5*sin(t*2.+p.x*.01))))*e,(.30+.25*sm(1.2,.2,y))*e*step(p.y,560.)+.25*ch*e);}
 // a auréola aparece atrás dele, encolhe e vai para o centro
 {let f=sm(.12,.30,t)*sm(${CO+.03},${CO-.05},t);if(f>0.){let e=sm(.42,${CO-.04},t);let v=p-mix(EU,cW(t),e);let R=mix(118.,20.,e)*(.7+.3*sm(.12,.34,t));let h=aureola(v,R);o=vec4f(o.rgb+(BR*h*1.5+LI*cauda(max(abs(length(v)-R*.8)-R*.2,0.),R*.22)*.30)*f,o.a);}}
 // coluna de luz: o roxo toma a cena e a luz despenca
 {let q=t-${CO};if(q>0.&&t<${AB+.1}){let c=cW(t)+vec2f(0.,50.);let h=sm(0.,.09,q);let f=sm(${AB},${BO-.15},t);let x=p.x-c.x;let v=p-c;let gl=exp(-dot(v,v)/(2.*330.*330.))*h*sm(${AB+.05},${BO},t);o=vec4f(o.rgb*(1.-gl*.8)+vec3f(.40,.035,.62)*gl*(1.05+.35*sin(t*31.)*exp(-q*3.))+vec3f(.72,.10,.95)*exp(-dot(v,v)/(2.*150.*150.))*h*f*.9,max(o.a,gl*.90));
  let n=nv(vec2f(x*.0052,p.y*.0010-t*2.3));let n2=nv(vec2f(x*.014,p.y*.0019-t*3.4));let w=70.*(.82+.18*sm(0.,.25,q))*mix(.55,1.,f)*(1.+.25*puls(t,${CO},7.));let y1=mix(-60.,c.y+46.,h);let ar=sqrt(max(1.-x*x/(w*w*1.9),0.));let pe=sm(y1+26.*ar,y1-60.+30.*ar,p.y);let d=abs(x)*(1.+.40*(n.r-.5)+.22*(n2.g-.5));let li=pow(n2.b,3.);let to=sm(y1-520.,y1-20.,p.y)*.45+.55;
  o=vec4f(o.rgb+((LI*1.1*ga(d,w*.72)+BR*ga(d,w*.46)*1.5)*(.60+.75*n.a)+vec3f(.80,.25,1.)*(ga(d,w*1.05)*.75+cauda(d,w*1.3)*.30)+LI*li*ga(d,w*1.15)*1.5)*pe*f*to,o.a);}}
 // auréola: elipse branca em volta do corpo, metade de trás antes das asas
 let c=cW(t);let q0=t-${BO+.22};let hr=(84.+46.*exp(-max(q0,0.)*6.))*sm(0.,.18,q0);let e0=vec2f(p.x-c.x,(p.y-c.y-126.)*8.5);let dh=length(e0)-hr;let hv=(BR*ga(dh,5.)*1.8+LI*cauda(dh,9.)*.42)*sm(0.,.1,q0)*sm(${SO-.2},${SO-.8},t);
 if(e0.y<0.){o=vec4f(o.rgb+hv*.8,o.a);}
 let s=asas(p,t);o=vec4f(o.rgb*(1.-s.a)+s.rgb,1.-(1.-o.a)*(1.-s.a));if(e0.y>=0.){o=vec4f(o.rgb+hv,o.a);}
 {let f=jan(${AB+.25},${AB+.6},${AB+1.0},${AB+1.5},t);if(f>0.){let x=p.x+(t-${AB})*420.;let y=p.y-250.-60.*(t-${AB})-26.*sin(x*.006);let n=nv(vec2f(x*.00055,y*.0060));let k=sm(.60,.74,n.r+.10*n.g)*ga(y,95.)*f;o=vec4f(o.rgb*(1.-k*.55)+vec3f(.20,.19,.22)*k*.55,max(o.a,k*.45));}}
 // raios: a bola acende na asa, a lança desce
 for(var j=0u;j<4u;j++){let T=rT(j);let q=t-T;if(q<-.34||q>.62){continue;}let A=rA(j,min(t,T));let B=rB(j);let L=length(B-A);let cr=sm(-.34,-.02,q)*sm(.22,.05,q);o=vec4f(o.rgb+sol(p-A,(6.+9.*cr)*cr,MG,t)*cr,o.a);if(q>0.){let cab=L*sm(0.,.12,q)*1.02;let cau=L*sm(.20,.46,q);o=vec4f(o.rgb+lanca(p,A,B,cau,cab,select(15.,24.,j==3u),f32(j)*13.,MG,t)*sm(.50,.36,q)*1.25,o.a);let i0=sm(.10,.13,q)*sm(.55,.14,q);o=vec4f(o.rgb+sol(p-B,24.*i0+.1,mix(MG,LA,.45),t)*i0,o.a);}}
 // explosão: bola de fogo que abre, anel no piso e colunas
 {let q=t-${HI};if(q>0.&&q<2.4){let b=vec2f(1086.,430.);let v=p-b;let r=length(v);let an=atan2(v.y,v.x);let n=nv(uni(an)*.13+vec2f(r*.0007-q*.16,q*.05)).r;let R=210.*(1.-exp(-q*5.));let d=r-R*(.80+.55*(n-.35));let f=exp(-q*2.1);o=vec4f(o.rgb+(AM*ga(d,10.)*1.0+LA*(ga(d,30.)*1.0+cauda(d,60.)*.16))*f*sm(0.,.05,q)+mix(LA,AM,n)*sm(20.,-120.,d)*f*f*1.1,o.a);
   let g=length((p-vec2f(1086.,560.))*vec2f(1.,3.4))-760.*(1.-exp(-q*2.2));o=vec4f(o.rgb+(AM*ga(g,5.)*.7+LA*ga(g,26.)*.45)*exp(-q*2.3),o.a);
   for(var i=0;i<6;i++){let fi=f32(i);let h=h3(fi*3.3+2.);let q1=q-.06*fi-.02;if(q1<0.){continue;}let x0=1086.+(fi-2.6)*64.+30.*h.x;let H=(250.+260.*h.y)*(1.-exp(-q1*6.));let xb=(p.x-x0)/(34.+26.*h.z);let y=(612.-30.*h.z-9.*xb*xb-p.y);let k=y/max(H,1.);if(k<-.05||k>1.1){continue;}let nn=nv(vec2f(p.x*.0065+h.x*3.,p.y*.0022+t*1.15));let n3=nv(vec2f(p.x*.017,p.y*.0042+t*2.0+h.y));let w=(34.+26.*h.z)*(1.-.55*k)*(.65+.8*nn.r)*sm(1.9,.9,q1);let x=p.x-x0-26.*(nn.g-.5)*k*2.;let d=abs(x)-w;let m=sm(6.,-7.,d+26.*k*(n3.r-.3));let cc=mix(VE*.9+LA*.45,AM*1.35,sm(4.,-w*.8,d+16.*(n3.a-.5)))+vec3f(.9)*sm(-w*.45,-w*.95,d)*sm(.75,.0,k);let fo=sm(0.,.05,q1)*sm(1.9,1.0,q1)*sm(1.08,.80,k+.25*(n3.r-.5))*sm(-2.,16.,y);o=vec4f(o.rgb*(1.-m*fo*.7)+cc*m*fo+LA*cauda(max(d,0.),16.)*.30*fo*sm(-.05,.06,k),max(o.a,m*fo*.7));}}}
 return o;`,
parte:`
 // 0 a 767: relâmpagos finos
 if(i<768u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let cin=jan(0.,.12,.5,1.,l);
  if(ch<6u){let c=cW(t);let f=sm(${AB},${AB+.4},t)*sm(${SO-.6},${SO-1.2},t)*step(.35,m.z);let l2=select(-1.,1.,m.x>.5);let A=c+vec2f(l2*(40.+330.*m.y),-40.+30.*m.x);return raio(id,A,A+vec2f(l2*(60.+120.*m.z),30.+90.*m.x),s,.8,1.5,mix(RX,LI,.35)*f*cin*1.6);}
  if(ch<12u){let j=(ch-6u)%4u;let q=t-rT(j)-.10;let f=sm(0.,.03,q)*sm(.55,.1,q);let an=g*2.4+m.x*3.;return raio(id,rB(j),rB(j)+uni(an)*(60.+130.*m.y),s,.85,2.4,mix(MG,LA,m.z*.5)*f*2.2);}
  let q=t-${HI};let f=sm(0.,.05,q)*sm(1.3,.3,q);let an=g*1.57+m.x*2.;return raio(id,MIRA+vec2f(0.,70.),MIRA+vec2f(0.,70.)+uni(an)*(140.+190.*m.y),s,.8,3.,MG*f*cin*2.2);}
 // brasas do vídeo: pontos vermelhos que sobem pela cena toda
 if(i<1300u){if(b.x<.55){return nada();}let L=2.8+2.*a.z;let p0=(t+a.x*9.)/L;let q=fract(p0);let c=floor(p0)*3.;let x=1280.*h1(n*1.7+c)+26.*sin(q*7.+n);let y=640.-560.*q*(.5+.6*b.x);let e=sm(.2,.9,t)*sm(${SO+.4},${SO-.6},t)*sin(PI*q);let v=vec2f(8.*cos(q*7.+n),-6.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+v*(.4+b.z),.6+1.6*pow((b.x-.55)*2.2,3.),mix(VE,LA,b.y*b.y*.6)*e*(.7+1.3*b.z));}
 // luz sugada para o casulo
 if(i<1700u){let q=fract(t*(.9+.6*a.z)+a.x);let f=jan(${CO+.1},${CO+.35},${BO+.1},${BO+.4},t)*sin(PI*q);let an=n*2.4+q*2.;let r=(1.-q)*(1.-q)*(150.+190.*b.x)+6.;let o=cW(t)+uni(an)*r;return traco(o,o+uni(an+.5)*(4.+26.*(1.-q)*b.y),.6+1.2*b.z,mix(RX,LI,b.y)*f*1.6);}
 // a abertura das asas solta penas de luz e pó
 if(i<2200u){let q=t-${AB+.05}-.25*a.x;if(q<0.||q>2.6){return nada();}let l=select(-1.,1.,b.x>.5);let c=cW(t);let k=1.-exp(-q*2.2);let o=c+vec2f(l*(40.+(180.+330.*a.y)*k),-40.+90.*b.y+(30.+110.*a.z)*q);return traco(o,o+vec2f(l*18.*exp(-q*3.),9.+5.*b.z),.6+1.3*b.z*b.z,mix(RX,LI,b.z)*sm(2.6,.6,q)*(1.1+.6*sin(t*20.+n)));}
 // faíscas de cada raio
 if(i<3000u){let j=i%4u;let q=t-rT(j)-.11-.03*a.x;let D=.35+.5*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;let v=uni(an)*(90.+560.*b.x*b.x);let k=(1.-exp(-q*4.))/4.;let o=rB(j)+v*k*1.9+vec2f(0.,190.*q*q);return traco(o,o-v*.055*exp(-q*4.),.7+1.5*b.y,mix(mix(MG,LI,a.z),AM,step(.6,b.z))*sm(D,D*.3,q)*2.4);}
 // debuffs: cristais escuros em volta do alvo; cada raio quebra um
 if(i<3004u){let j=i-3000u;let q=t-1.9-.07*f32(j);let f=sm(0.,.25,q);if(j>2u||t>rT(j)+.12){return nada();}let g=f32(j)*2.094+t*1.3;return placa(MIRA+vec2f(cos(g)*92.,sin(g)*34.-8.),21.*f*(1.+.10*sin(t*30.)),sin(t*2.+f32(j))*.4,.78,vec3f(.9,.05,.6),10.,f,f32(j),0.);}
 if(i<3180u){let j=i%3u;let q=t-rT(j)-.12;if(q<0.||q>1.1){return nada();}let g=f32(j)*2.094+rT(j)*1.3;let o=MIRA+vec2f(cos(g)*92.,sin(g)*34.-8.)+uni(n*2.4)*(260.*a.x+30.)*(1.-exp(-q*3.))/1.5+vec2f(0.,210.*q*q);return placa(o,(3.+7.*a.y*a.y)*sm(1.1,.5,q),n+q*(a.z-.5)*14.,.6,mix(vec3f(.10,.01,.09),MG,step(.6,b.x)),11.,1.,a.x,0.);}
 // explosão final: rochas, faíscas, fumaça com brasa
 if(i<3260u){let j=n-3180.;let q=t-${HI}-.10*a.x*a.x;let D=1.6+.7*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*1.9);let an=(a.y-.5)*3.;let o=vec2f(1086.,500.)+vec2f(sin(an)*(70.+290.*a.z)*k,-cos(an)*(90.+300.*b.y)*k*.9-60.*q+70.*q*q);let z=1.-exp(-q*1.2);return placa(o,(62.+120.*z)*(.7+.6*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.10,.055,.055),vec3f(.24,.13,.10),b.y),3.,.90*sm(D,D*.40,q)*sm(0.,.05,q),1.+q*23.,(1.2+6.5*exp(-q*1.5))*(.35+.9*b.x));}
 if(i<3330u){let q=t-${HI}-.02*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.5;let v=vec2f(sin(an)*(200.+520.*b.x),-cos(an)*(420.+560.*b.y));let k=(1.-exp(-q*1.3))/1.3;var o=vec2f(1086.+70.*(a.x-.5),560.)+v*k+vec2f(0.,390.*q*q);if(o.y>700.){return nada();}let r=(8.+38.*b.z*b.z*b.z)*sm(2.6,1.9,q);return placa(o,r,n+q*(a.z-.5)*9.,.72+.5*a.z,vec3f(.17,.105,.10),2.,1.,n,exp(-q*1.0)*1.2);}
 if(i<4300u){let q=t-${HI}-.05*a.x;let D=.6+1.3*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;var u0=uni(an);u0.y=u0.y*.8-.35;let v=u0*(120.+980.*b.x*b.x);let k=(1.-exp(-q*2.4))/2.4;let o=vec2f(1086.,470.)+v*k+vec2f(0.,160.*q*q);return traco(o,o-v*.05*exp(-q*2.4)-vec2f(0.,4.*q),.7+1.7*b.y*b.y,mix(mix(LA,AM,a.z),mix(MG,LI,.3),step(.80,b.z))*sm(D,D*.25,q)*2.2);}`,
desenho:`if(k.x<10.5){let d=max(abs(q.x)*.9+abs(q.y)*.55,abs(q.y))-.82;let m=sm(.03,-.03,d);let cr=abs(q.x*.7+q.y*.25-.08*sin(q.y*7.));let f=ga(d+.05,.07);return vec4f((vec3f(.035,.004,.045)*(1.+2.*sm(0.,.5,q.x-q.y*.3))+c*(f*1.6+ga(cr,.05)*.8+.10))*m,m)*k.y;}
 if(k.x<11.5){let d=max(-q.y-.5,max(dot(q,vec2f(.87,.45-.3*k.z)),dot(q,vec2f(-.85,.5))))-.42;let m=sm(.05,-.05,d);return vec4f((c*(.5+.8*sm(-.6,.6,q.x))+vec3f(1.,.5,.95)*ga(d+.06,.08)*.9)*m,m);}`,
})};
/* Arale · Toon Force: um soco vira POW! de desenho, a Terra racha ao meio como biscoito e cada inimigo sai carimbado com o POW!. só o efeito */
FX.ar=()=>{const PO=.55,IR=1.12,RA=1.95,AB=2.18,VO=3.55,HT=[3.95,4.17,4.39],SO=6.1,FI=6.8,F=x=>x.toFixed(3);
// letras próprias, gordas e tortas, para o POW! e o BONK!
const letras=()=>{const c=document.createElement("canvas");c.width=1024;c.height=512;const g=c.getContext("2d");const G={P:[[[0,0],[62,-4],[92,14],[96,44],[78,68],[36,72],[38,118],[2,120]],[[34,22],[56,22],[60,44],[35,48]]],O:[[[14,8],[66,0],[98,24],[96,92],[70,120],[22,118],[0,88],[2,30]],[[38,34],[60,32],[64,86],[40,88]]],W:[[[0,4],[32,0],[42,66],[58,20],[82,20],[96,64],[108,0],[140,2],[116,122],[84,120],[70,74],[56,122],[24,120]]],"!":[[[8,-6],[44,-10],[36,76],[14,76]],[[10,88],[38,86],[40,118],[12,120]]]};
 const linha=(t,x0,y0,e)=>{let x=x0;[...t].forEach((l,i)=>{const z=G[l],w=Math.max(...z[0].map(p=>p[0]));g.save();g.translate(x+w*e/2,y0+(i%2?-7:7)*e*.6);g.rotate((i%2?.07:-.09));g.scale(e,e);g.translate(-w/2,-60);const k=new Path2D;z.forEach(a=>{a.forEach((p,j)=>j?k.lineTo(...p):k.moveTo(...p));k.closePath()});g.lineJoin="round";g.strokeStyle="#f00";g.lineWidth=26;g.stroke(k);g.fillStyle="#f00";g.fill(k,l=="!"?"nonzero":"evenodd");g.fillStyle="#0f0";g.globalCompositeOperation="lighter";g.fill(k,l=="!"?"nonzero":"evenodd");g.restore();x+=w*e+9*e})};
 if(UL.espelho){g.translate(706,0);g.scale(-1,1)}linha("POW!",60,130,1.75);return c};
return fxa({nome:"ar",dur:FI,n:1500,rocha:0,fumo:0,tx:[letras],pesado:[.8,2.6,4.6],
camera:`var s=1.1*puls(t,${PO},4.)+.55*sm(${IR+.3},${RA},t)*step(t,${AB})*.35+1.0*puls(t,${AB},3.2);${HT.map(h=>`s+=.6*puls(t,${F(h)},6.);`).join("")}return vec4f(sin(t*97.)*8.*s,cos(t*83.)*8.*s,.03*puls(t,${PO},4.)+.05*sm(${IR+.3},${AB},t)*step(t,${AB})+.03*puls(t,${AB},3.),640.);`,
clima:`let e=sm(.05,.45,t)*sm(${SO+.4},${SO-.3},t);return vec4f(vec3f(.30,.17,.42),.85*e);`,
onda:`let q=t-${PO};if(q>0.&&q<.6){return vec4f(EU+vec2f(20.,70.),q*1500.,exp(-q*4.)*1.4);}return vec4f(0.);`,
MEST:`if(i==1u){return vec4f(.6*sm(.1,.4,t),.6*puls(t,${PO},6.),1.,0.);}if(i>2u){let h=t-array<f32,3>(${HT.map(F).join(",")})[i-3u];return vec4f(0.,puls(h,0.,7.),1.,.16*puls(h,0.,5.));}return vec4f(0.,0.,1.,0.);`,
comum:`
const RO=vec3f(1.,.18,.58);const AM=vec3f(1.,.84,.05);const CI=vec3f(.10,.80,1.);const TI=vec3f(.012,.008,.030);const BC=vec3f(1.,.98,.92);
// retícula de gibi: pontos que crescem com f
fn ret(p:vec2f,f:f32,e:f32)->f32{let q=gira(p,.5)/e;let c=fract(q)-.5;return sm(.06,-.06,length(c)-.70*sqrt(sat(f)));}
// estrela de impacto com pontas desiguais (distância em px)
fn estouro(p:vec2f,n:f32,ro:f32,ri:f32,sd:f32)->f32{let a=(atan2(p.y,p.x)/TAU+.5)*n;let i=floor(a);let f=a-i;let l0=ro*(.72+.38*h1(i+sd));let k=abs(f-.5)*2.;let r=length(p);let R=mix(l0,ri*(.92+.16*h1(i*3.+sd)),pow(k,.82));return (r-R)*.62;}
fn nuvemT(p:vec2f,r:f32,sd:f32)->f32{var d=length(p*vec2f(.9,1.15))-r*.62;for(var i=0;i<7;i++){let a=f32(i)*.8976+sd;d=min(d,length(p-uni(a)*r*vec2f(.70,.50))-r*(.30+.12*h1(f32(i)+sd*3.)));}return d;}
fn est5(p:vec2f,r:f32)->f32{let a=atan2(p.x,-p.y);let s=TAU/5.;let k=abs(fract(a/s+.5)-.5)*s;let q=length(p)*vec2f(cos(k),sin(k));let A=vec2f(r,0.);let B=.50*r*vec2f(cos(s*.5),sin(s*.5));let e=B-A;let w=q-A;return (w.x*e.y-w.y*e.x)/length(e);}
fn zig(y:f32)->f32{let u0=y*7.+3.;let i=floor(u0);let f=u0-i;let A=(h1(i*3.7+2.)-.5)+.55*(i%2.*2.-1.);let i1=i+1.;let B=(h1(i1*3.7+2.)-.5)+.55*(i1%2.*2.-1.);return .30*y*-1.+.115*mix(A,B,f);}
// planeta de desenho: contorno, dois tons, retícula na sombra, continentes chapados
fn terra(q:vec2f,t:f32,px:f32)->vec3f{let r=length(q);let z=sqrt(max(1.-r*r,0.));let n=gira(vec2f(q.x,z),t*.25+.7);let v=vec3f(n.x,q.y,n.y);let y=v.y*.97+v.z*.24;let lo=atan2(v.x,v.z*.97-v.y*.24);let la=asin(clamp(y,-1.,1.));let c=nv(vec2f(lo*.105+.31,la*.17+.22)).r*.72+nv(vec2f(lo*.26+.7,la*.42)).g*.28;let ld=(c-.53)*3.2;let te=sm(-.02,.02,ld);let co=ga(ld,.055);var o=mix(vec3f(.045,.46,.98),vec3f(.13,.70,.26),te);let gx=abs(fract(lo/TAU*12.)-.5);let gy=abs(fract(la/PI*6.)-.5);o=mix(o,vec3f(.55,.88,1.),(sm(.480,.488,gx)*step(abs(la),1.2)+sm(.476,.486,gy))*.45*(1.-te));o=mix(o,TI,co*.92);let nu=sm(.60,.63,nv(vec2f(lo*.15+t*.012,la*.42+.6)).g);o=mix(o,BC,nu*.95);let l=dot(vec3f(q,z),normalize(vec3f(-.52,-.55,.66)));let so=sm(.12,.05,l);o*=mix(1.,.50,so);o=mix(o,o*.45,ret(q*px,sat((.38-l)*1.5)*.8,9.)*(1.-so)*step(l,.38));let br=sm(.07,.05,length((q-vec2f(-.43,-.50))*vec2f(1.,1.5))-.13);return mix(o,BC,br*.9);}
// miolo da rachadura: camadas de terra marrom e centro quente
fn miolo(x:f32,y:f32,w:f32)->vec3f{let k=sat(1.-abs(x)/max(w,.001));let e=step(.5,fract((1.-k)*4.2+.18*nr(y*9.)));var c=mix(vec3f(.36,.17,.055),vec3f(.22,.090,.030),e);c=mix(c,vec3f(1.,.42,.04),sm(.70,.74,k+.06*nr(y*14.)));return mix(c,AM*1.15,sm(.88,.91,k+.05*nr(y*11.)));}
// Terra inteira ou rachada. q em raios, ab = abertura, tr = quanto a rachadura desceu
fn rachaAr(q0:vec2f,ab:f32,tr:f32,t:f32,px:f32)->vec4f{let ct=vec2f(.0,1.02);var o=vec4f(0.);let gi=ab*.30;
 // fundo da rachadura
 if(ab>.003){let zz=q0.x-zig(q0.y);let w=ab*.62*sm(1.15,-1.0,q0.y)+.02;let di=length(q0*vec2f(1.,1.))-.985;let m=sm(1.,-1.,di*px)*step(abs(zz),w*1.4);o=sobre(o,miolo(zz,q0.y,w),m);}
 for(var s=0;s<2;s++){let l=f32(s)*2.-1.;var q=gira(q0-ct,-l*gi)+ct;q.x-=l*ab*.05;let r=(length(q)-1.)*px;let zc=(q.x-zig(q.y))*l;let corte=-zc*px*.93;let mt=select(1.,sm(0.,.02,tr*2.4-(q.y+1.1)),ab<.003);let dd=select(r,max(r,corte),ab>.003);if(dd>16.){continue;}if(ab<.003&&s==1){break;}
  o=sobre(o,TI,cobre(dd-8.));var c=terra(q,t,px);if(ab>.003){c=mix(c,vec3f(.42,.20,.07),sm(17.,15.,-corte)*step(0.,-corte));c=mix(c,TI,cobre(abs(corte+16.)-2.));}else{let g=abs(q.x-zig(q.y))*px;let ga_=(3.+7.*mt)*mt;c=mix(c,TI,cobre(g-ga_)*mt);}
  o=sobre(o,c,cobre(dd));}
 return o;}`,
campo:`var o=vec4f(0.);
 // soco: poeira de desenho, linhas de força e a estrela do POW!
 let q=t-${PO};if(q>-.35&&t<${IR+.45}){let c=vec2f(330.,410.);let v=p-c;let r=length(v);let a=atan2(v.y,v.x);
  if(q<0.){let k=sm(-.35,0.,q);let l=ns(vec2f(a*9.,floor(t*20.)*3.));let f=sm(.62,.70,l)*sm(90.+170.*(1.-k),130.+170.*(1.-k),r)*sm(620.,420.,r)*k;o=sobre(o,BC,f*.75);}
  else{let e=elast(q);let li=sm(.60,.64,ns(vec2f(a*11.,floor(t*16.)*5.)))*sm(250.*e,330.*e,r)*sm(${IR+.3},${IR},t);o=sobre(o,mix(AM,BC,.5),li*.55*sm(900.,500.,r));let w=1.+.05*sin(t*38.)*exp(-q*3.);let u0=gira(v,-.12+.05*sin(t*9.))*vec2f(1./w,w)/max(e,.02);
   let d2=estouro(u0-vec2f(10.,14.),17.,285.,170.,3.)*e;let d1=estouro(u0,17.,268.,158.,3.)*e;let d0=estouro(gira(u0,.2),13.,205.,125.,9.)*e;o=sobre(o,TI,cobre(d2-13.)*.9);o=sobre(o,TI,cobre(d1-9.));var cr=RO;cr=mix(cr,RO*.55,ret(p,sat((r/e-150.)/190.),13.)*.85);o=sobre(o,cr,cobre(d1));o=sobre(o,TI,cobre(d0-7.));var ca=mix(AM,vec3f(1.,.52,.02),ret(p,sat((v.y+90.)/260.)*.75,11.)*.9);ca=mix(ca,BC,sm(90.,60.,r/e));o=sobre(o,ca,cobre(d0));}}
 // nuvenzinhas que pulam do soco
 if(q>0.&&q<.95){for(var i=0;i<8;i++){let h=h3(f32(i)*4.7+1.);let an=-.25-.36*f32(i)*1.05+.0;let k=1.-exp(-q*4.2);let c0=vec2f(330.,430.)+uni(an)*vec2f(330.,215.)*(.65+.5*h.x)*k+vec2f(0.,-30.*q);let R=(26.+26.*h.y)*sm(0.,.12,q)*sm(.95,.6,q);if(R<1.){continue;}let d=nuvemT(p-c0,R*1.5,h.z*6.);if(d<8.){o=sobre(o,TI,cobre(d-5.));let so=nuvemT(p-c0+vec2f(R*.28,R*.34),R*1.5,h.z*6.);o=sobre(o,mix(BC,vec3f(.70,.66,.92),cobre(-so)),cobre(d));}}}
 // íris de desenho: abre no espaço, fecha de volta na arena
 let ab0=sm(${IR},${IR+.42},t);let fe=sm(${VO},${VO+.36},t);if(ab0>0.&&fe<1.){let c=mix(vec2f(330.,410.),mix(vec2f(640.,350.),MIRA,fe),select(ab0,1.,fe>0.));let R=920.*ab0*ab0*(1.-fe);let d=length(p-c)-R;var e=vec4f(0.);
  if(d<14.){let sc=p*.018;let ce=floor(sc);let h=h2(ce+7.);let off=(vec2f(h2(ce+3.),h2(ce+11.))-.5)*.5;let ds=est5((fract(sc)-.5-off)/.018,3.+9.*h*h);let nb=nv(p*.0011+vec2f(.2,t*.004));var fu=mix(vec3f(.022,.018,.130),vec3f(.060,.030,.26),sm(.42,.46,nb.r));fu=mix(fu,vec3f(.13,.045,.34),sm(.60,.63,nb.r));fu=mix(fu,mix(BC,AM,step(.6,h2(ce+19.))),cobre(ds)*step(.80,h)*(.6+.4*sin(t*5.+h*40.)));let al=sm(640.,330.,length(p-vec2f(640.,352.)));e=vec4f(fu*al,al);
   let cv=vec2f(640.,352.);let v=p-cv;let a=atan2(v.y,v.x);let r=length(v);let qa=t-${AB};let la=sm(.58,.63,ns(vec2f(a*13.,floor(t*15.)*5.)))*sm(285.,350.,r)*sm(0.,.05,qa)*sm(1.1,.5,qa);e=sobre(e,mix(AM,BC,.4),la*.42);
   let am=elast((t-${IR+.12})*.9);let tre=sm(${IR+.5},${RA},t)*step(t,${AB});let jx=vec2f(sin(t*88.),cos(t*71.))*6.*tre;let sq=1.+.07*sin(t*22.)*exp(-max(qa,0.)*2.6)*step(0.,qa)+.10*sm(${RA+.1},${AB},t)*step(qa,0.);let px=226.*max(am,.01);let ab=select(0.,.30*(1.-exp(-qa*5.)*cos(qa*14.))+.02,qa>0.);let tr=sm(${RA},${AB-.03},t);let uq=(v-jx)/px*vec2f(1./sq,sq);let gl=(length(uq)-1.)*px;if(gl>0.){e=sobre(e,vec3f(.16,.50,1.),sm(46.,44.,gl)*.30);e=sobre(e,vec3f(.35,.72,1.),sm(24.,22.,gl)*.40);}let te=rachaAr(uq,ab,tr,t,px);e=vec4f(e.rgb*(1.-te.a)+te.rgb,1.);
   // CRAC: estouro atrás da rachadura
   if(qa>0.&&qa<.5){let d3=estouro(v-vec2f(-40.,-200.),12.,150.,78.,5.)*elast(qa*1.6);let k=sm(.5,.32,qa);if(k>0.){let z=(v-vec2f(-40.,-215.))/max(elast(qa*1.5)*k,.02);let d4=estouro(z,12.,118.,66.,5.);e=sobre(e,TI,cobre(d4-7.));e=sobre(e,mix(AM,BC,cobre(estouro(z,12.,66.,34.,5.))),cobre(d4));}}
  }
  o=sobre(o,TI,cobre(d-13.));o=vec4f(mix(o.rgb,e.rgb,cobre(d)),max(o.a,cobre(d)));}
 return o;`,
frente:`var o=vec4f(0.);
 {let q=t-${PO};let ir=length(p-mix(vec2f(330.,410.),vec2f(640.,350.),sm(${IR},${IR+.42},t)))-920.*sm(${IR},${IR+.42},t)*sm(${IR},${IR+.42},t);if(q>.05&&t<${IR+.42}){let c=vec2f(330.,410.);let e2=elast(q-.05);let tq=gira(p-c-vec2f(0.,-4.),.13+.04*sin(t*13.)*exp(-q*2.))/(max(e2,.02)*1.02);let uv=(tq/vec2f(1024.,512.)*1.72+vec2f(.415,.262));if(e2>.03&&all(uv>vec2f(0.))&&uv.x<1.&&uv.y<.5){let m=textureSampleLevel(tx0,sl,uv,0.);let sb=textureSampleLevel(tx0,sl,uv-vec2f(.012,.022),0.);o=sobre(o,TI,sm(.4,.6,sb.r));o=sobre(o,TI,sm(.4,.6,m.r));let g0=sat((uv.y-.05)/.36);o=sobre(o,mix(BC,mix(CI,vec3f(.05,.35,.95),ret(p,g0,9.)),step(.35,g0)),sm(.4,.6,m.g));}o*=select(1.,sm(10.,14.,ir),t>1.12);}}
 // cada inimigo leva o carimbo: estouro, POW!, estrelas tontas e a contagem de 3
 for(var i=0u;i<3u;i++){let T=array<f32,3>(${HT.map(F).join(",")})[i];let q=t-T;if(q<=0.){continue;}let c=POS(3u+i);let v=p-c;if(abs(v.x)>190.||abs(v.y)>150.){continue;}let cl=array<vec3f,3>(RO,AM,CI)[i];let fi=sm(${SO+.3},${SO-.1},t);
  if(q<.42){let e=elast(q*1.5)*sm(.42,.28,q);let z=gira(v,f32(i)*.7)/max(e,.02);let d=estouro(z,13.,128.,70.,f32(i)*5.)*max(e,.05);o=sobre(o,TI,cobre(d-7.));o=sobre(o,mix(cl,BC,cobre(estouro(gira(z,.3),11.,78.,42.,f32(i)*3.)*max(e,.05))),cobre(d));}
  let e=elast((q-.10)*1.1)*fi;if(e>.02){let an=-.13+.16*exp(-q*3.)*sin(q*30.)+.03*sin(t*4.+f32(i));let bt=1.+.05*sin(t*7.+f32(i)*2.);let z=gira(v,an)/(e*bt);let ds=estouro(z,12.,72.,45.,f32(i)*7.+2.)*e;o=sobre(o,TI,cobre(ds-5.));let de=estouro(gira(z,.25),10.,52.,33.,f32(i)*3.+1.)*e;o=sobre(o,mix(cl,cl*.55,ret(p,sat((length(z)-34.)/40.),6.)*.8),cobre(ds));o=sobre(o,mix(AM,BC,select(0.,.85,i==1u)),cobre(de));
   let uv=z/vec2f(1024.,512.)*5.1+vec2f(.345,.262);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<.5){let m=textureSampleLevel(tx0,sl,uv,1.5);let sb=textureSampleLevel(tx0,sl,uv-vec2f(.012,.026),1.5);o=sobre(o,TI,sm(.35,.65,sb.r));o=sobre(o,TI,sm(.35,.65,m.r));let g0=sat((uv.y-.05)/.36);o=sobre(o,mix(BC,array<vec3f,3>(CI,RO,RO)[i]*mix(1.,.8,step(.68,g0)),step(.36,g0)),sm(.35,.65,m.g));}
   for(var j=0;j<3;j++){let g=f32(j)*2.094+t*3.4+f32(i);let s0=c+vec2f(cos(g)*70.,-58.+sin(g)*13.);let R=(9.+4.*sin(g))*e;let d=est5(gira(p-s0,sin(t*5.+f32(j))*.4),R*1.25);if(sin(g)>-.35||abs(p.y-c.y+6.)>34.){o=sobre(o,TI,cobre(d-3.6));o=sobre(o,mix(AM,BC,step(p.x-s0.x+p.y-s0.y,-R*.35)*.7),cobre(d));}}
   for(var j=0;j<3;j++){let ej=elast(q-.45-.11*f32(j))*fi;if(ej>.02){let d=length(p-c-vec2f((f32(j)-1.)*24.,62.))-7.5*ej;o=sobre(o,TI,cobre(d-3.6));o=sobre(o,cl,cobre(d));}}}}
 return o;`,
parte:`
 // estrelinhas, bolinhas e lascas de biscoito, tudo com contorno
 if(i<60u){let q=t-${PO}-.03*a.x;let D=.55+.35*b.x;if(q<0.||q>D){return nada();}let an=-PI*a.y*1.1+.15;let k=(1.-exp(-q*3.4))/3.4;let o=vec2f(330.,420.)+uni(an)*(500.+900.*b.y)*k+vec2f(0.,520.*q*q);return placa(o,(8.+15.*b.z)*sm(D,D*.6,q),q*(a.z-.5)*18.,1.,select(select(RO,CI,a.z>.4),AM,b.z>.45),select(10.,11.,a.x>.72),1.,0.,0.);}
 if(i<150u){let q=t-${AB}-.05*a.x;let D=1.35;if(q<0.||q>D||t>${VO+.12}){return nada();}let y=(a.y*2.-1.)*.9;let l=select(-1.,1.,b.x>.5);let v0=vec2f(l*(60.+420.*b.y),-(120.+520.*b.z)+y*160.);let k=(1.-exp(-q*1.6))/1.6;let o=vec2f(640.,352.)+vec2f(-68.*y,226.*y)+v0*k+vec2f(0.,330.*q*q);return placa(o,(6.+20.*a.z*a.z)*sm(0.,.06,q),n+q*(a.x-.5)*16.,.82,mix(vec3f(.38,.18,.06),vec3f(.18,.62,.30),step(.72,b.x*1.7%1.)),12.,1.,n,0.);}
 if(i<240u){let j=i%3u;let q=t-array<f32,3>(${HT.map(F).join(",")})[j]-.02*a.x;let D=.5+.3*b.x;if(q<0.||q>D){return nada();}let an=n*2.4;let k=(1.-exp(-q*4.))/4.;let o=POS(3u+j)+uni(an)*(240.+560.*b.y)*k+vec2f(0.,360.*q*q);return placa(o,(4.+9.*b.z)*sm(D,D*.55,q),q*14.*(a.z-.5),1.,array<vec3f,3>(RO,AM,CI)[(j+u32(a.x*3.))%3u],select(10.,11.,a.z>.6),1.,0.,0.);}
 // confete em traço, luz de verdade
 if(i<900u){let q=t-select(${PO},${AB},a.x>.45)-.02*b.x;let D=.4+.6*a.y;let es=a.x>.45;if(q<0.||q>D||(es&&t>${VO})){return nada();}let an=n*2.4;let v=uni(an)*(200.+1000.*b.y*b.y);let k=(1.-exp(-q*3.))/3.;let o=select(vec2f(330.,410.),vec2f(640.,352.)+uni(an)*120.,es)+v*k;return traco(o,o-v*.04*exp(-q*3.),1.1+1.5*b.z,select(select(RO,CI,b.z>.5),AM,a.z>.4)*sm(D,D*.4,q)*1.3);}`,
desenho:`let px=s.l.z;if(k.x<10.5){let d=est5(q*px*.74,px*.74*.98);let m=cobre(d-3.2);let f=cobre(d);return vec4f(mix(TI,mix(c,BC,step(q.x+q.y,-.35)*.65),f)*m,m);}
 if(k.x<11.5){let d=(r-.72)*px;let m=cobre(d-3.);let f=cobre(d);return vec4f(mix(TI,mix(c,BC,cobre((length(q+vec2f(.22,.24))-.2)*px)),f)*m,m);}
 if(k.x<12.5){let a=(atan2(q.y,q.x)/TAU+.5)*6.;let g=floor(a);let R=mix(.55+.38*h1(g+k.z),.55+.38*h1((g+1.)%6.+k.z),fract(a));let d=(r-R)*px;let m=cobre(d-3.);let w=gira(q,s.l.x);return vec4f(mix(TI,c*mix(.60,1.25,step(w.x*.5+w.y,-.02)),cobre(d))*m,m);}`,
})};
/* Gohan Ultimate · Sem Truques!: o potencial se solta, o véu de luz se ergue na frente do time, segura os três disparos no choque e devolve tudo. só o efeito */
FX.gu=()=>{const CA=.30,SO_=1.45,VE=1.62,TI=2.50,TO=2.78,VI=3.72,BA=4.02,SO=5.9,FI=6.7;
return fxa({nome:"gu",dur:FI,n:4400,pesado:[1.2,3.3,4.2],
camera:`let s=.8*puls(t,${SO_},4.)+.45*jan(${TO},${TO+.1},${VI-.1},${VI},t)+1.1*puls(t,${VI},4.)+.9*puls(t,${BA},3.6);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,.05*sm(${CA},${SO_-.1},t)*sm(${SO_+.5},${SO_},t)+.055*sm(${TO},${VI},t)*sm(${BA+.3},${VI+.1},t),mix(200.,420.,sm(${SO_},${TI},t)));`,
clima:`let e=sm(.05,.6,t)*sm(${SO+.5},${SO-.4},t);let d=jan(${TI-.2},${TO+.2},${VI},${BA},t);return vec4f(mix(vec3f(.085,.19,.47),vec3f(.17,.10,.40),d*.75),.92*e);`,
onda:`let q=t-${SO_};if(q>0.&&q<.9){return vec4f(EU,q*1150.,exp(-q*3.));}let r=t-${BA};if(r>0.&&r<.9){return vec4f(MIRA,r*1000.,exp(-r*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i<3u){let v=sm(${VE+.2},${VE+.7},t);return vec4f(e*.5+v*e*.5,select(0.,.8*puls(t,${SO_},5.),i==1u)+.35*puls(t,${VI},5.),1.,0.);}let j=f32(i-3u);let q=t-${BA}-.05*j;return vec4f(.4*jan(${TI-.4},${TI},${TI+.3},${VI},t),puls(q,0.,4.5),1.-.25*e,.17*puls(q,0.,4.));`,
comum:`
const AZ=vec3f(.045,.36,1.);const CI=vec3f(.16,.82,1.);const OU=vec3f(1.,.74,.26);const VM=vec3f(1.,.022,.14);const MA=vec3f(1.,.07,.52);const VX=vec3f(.46,.11,1.);
// o véu é um arco: centro à esquerda, corre de cima a baixo na frente dos três aliados
const VC=vec2f(-250.,350.);const VR=610.;
fn vA(a:f32)->vec2f{return VC+VR*uni(a);}
fn hY(j:u32)->f32{return 200.+150.*f32(j);}
// ponto do véu onde cada disparo bate
fn hB(j:u32)->vec2f{let y=hY(j)-350.;return vec2f(VC.x+sqrt(VR*VR-y*y),350.+y);}
fn chega(t:f32,j:u32)->f32{return sm(${TI}+.05*f32(j),${TO}+.05*f32(j),t);}
fn tens(t:f32)->f32{return jan(${TO},${TO+.12},${VI},${VI+.10},t);}
fn volta(t:f32)->f32{return sm(${VI+.02},${BA},t);}
fn hex2(p:vec2f)->vec3f{let s=vec2f(1.,1.7320508);let a=(fract(p/s+.5)-.5)*s;let b=(fract((p-s*.5)/s+.5)-.5)*s;let g=select(b,a,dot(a,a)<dot(b,b));let q=abs(g);return vec3f(.5-max(dot(q,s*.5),q.x),p-g);}
fn hs(p:vec2f)->f32{return h2(floor(p*2.+.5)+7.);}`,
campo:`var c=vec3f(0.);var al=0.;
 // concentração: feixes de luz torcidos entram no corpo, aros finos se fecham
 {let v=p-EU;let r=length(v);let a=atan2(v.y,v.x);let f=sm(${CA},${SO_-.1},t);let w=jan(${CA},${CA+.3},${SO_-.12},${SO_},t);
  if(t<${SO_+1.7}&&r<620.){
   if(w>0.){let u0=r/(90.+130.*f);let d=uni(a);let z=nv(d*.13*(1.+.25*u0)+vec2f(-t*.21,t*.17));let e=sin(3.*a+u0*4.6+6.5*t+.9*z.r);let k=u0-.66+.14*e-.26*(z.g-.5);c+=w*(ga(k,.24)*z.b*z.b*mix(AZ,CI,sm(-.5,.5,cos(a*2.+3.*t)))*.85+(CI*ga(r-62.-16.*e,2.)+OU*ga(r-48.+11.*e,1.6)*.8)*z.r*1.7);
    for(var i=0;i<3;i++){let fi=f32(i);let h=fract(.78*t+fi*.333);let o=gira(v,1.9*fi+t*(.8+.3*fi))*vec2f(2.7-.7*fi,1.);let rr=length(o);let R=30.+(230.+30.*fi)*(1.-h);c+=w*jan(0.,.2,.75,1.,h)*(aro(rr-R,1.7)*.45+ga(rr-R+10.,.9)*.4)*select(CI,OU,i==1)*(.55+.45*sin(a*3.+fi*2.));}}
   let q=t-${SO_};let g=8.+26.*f*step(q,0.)+44.*exp(-max(q,0.)*3.)*step(0.,q)+(5.+2.*sin(t*9.))*step(0.,q);let on=sm(${CA},${CA+.3},t)*sm(${SO_+1.6},${SO_+.6},t)*(1.-.8*ga(q+.05,.045));c+=sol(v,g*on,AZ,t)*on;
   // a soltura: chama branca do Dragon Ball, curta, só no instante
   if(q>-.08&&q<.75){let am=sm(-.08,.05,q)*sm(.75,.25,q);let y=(EU.y+92.-p.y)/(290.*(.7+.3*sm(0.,.15,q)));let x=v.x/118.;if(y>-.1&&y<1.3){let n=nv(vec2f(x*.16+.3,y*.23+t*.85));let n3=nv(vec2f(x*.42,y*.36+t*1.5));let l=.92*pow(sat(1.-y),.62)*sm(-.10,.16,y)+.34*(n.r-.5)*(.4+y)+.17*(n3.a-.5);let d=abs(x)-l;c+=am*((BR*ga(d+.05,.055)*1.0+CI*ga(d+.02,.13)*.75)+AZ*cauda(max(d,0.),.16)*.55+AZ*sm(.0,-.6,d)*.22+BR*pow(n3.b,4.)*sm(.05,-.25,d)*.8);al=max(al,.12*am*sm(.05,-.2,d));}}
   if(q>0.){for(var i=0;i<3;i++){let fi=f32(i);let k=(q-.10*fi)*1.15;let R=40.+760.*(1.-pow(1.-sat(k),2.2));let rr=length(v*vec2f(1.,1.+.0*fi));c+=jan(0.,.06,.3,1.,k)*(aro(rr-R,2.6)*.8+ga(rr-R+18.,1.2)*.5)*select(CI,OU,i==1);}}}}
 // o véu
 let q=t-${VE};let on=sm(0.,.35,q)*sm(${SO+.2},${SO-.7},t);
 if(on>0.){let e=p-VC;let r=length(e);let a=atan2(e.y,e.x);var de=0.;for(var j=0u;j<3u;j++){let b=hB(j);let y=p.y-b.y;de+=ga(y,46.)*tens(t)*(9.+4.*sin(t*47.+f32(j)));}
  let vi=ga(a,.62);let ab=sm(0.,.18,q*1.05-abs(a)*.62);let R=VR-de+3.5*sin(a*14.-t*3.)*.6;let d=r-R;
  // dobras da cortina, por trás do fio de luz
  if(d<14.&&d>-240.&&ab>0.){let k=-d/240.;let s=a*9.+.0;let n=nv(vec2f(a*.55+t*.045,k*.14-t*.05));let n2=nv(vec2f(a*1.7-t*.07,k*.09+.4));let fo=pow(.5+.5*sin(s*5.+n.r*9.+t*1.4+k*2.),5.);let f2=pow(.5+.5*sin(s*11.-n2.g*8.-t*2.1),9.);let fa=pow(sat(1.-k),1.7)*sm(14.,-6.,d);
   let bo=.5+.5*sin(k*7.-t*1.2+n.g*5.);var cc=mix(AZ,CI,fo*.8+.2*n.r)*(.16+.75*fo*n2.a+.45*f2)+OU*pow(n2.b,6.)*.30*bo+VX*.22*n.g*n.g;c+=cc*fa*ab*on*(.55+.45*vi)*1.15;al=max(al,.20*fa*ab*on);
   // malha de células que acende onde o véu apanha
   let hq=vec2f(a*VR,d)/30.;let h=hex2(hq);let li=sm(.085,.0,h.x);let id=hs(h.yz);var lu=.10+.22*step(.80,id)*(.5+.5*sin(t*3.+id*30.));let on2=ga(q*1.5-abs(a)*1.1-.15,.17);lu+=on2*.9;for(var j=0u;j<3u;j++){let b=hB(j);let l=length(p-b);let ti=t-${TO};let ond=.5+.5*sin(l*.10-t*26.);lu+=tens(t)*exp(-l*.013)*(.55+.75*ond)+puls(t,${VI},4.)*ga(l-560.*(t-${VI}),50.)*step(${VI},t)*1.4;}
   let fd=sm(12.,-4.,d)*pow(sat(1.-k*1.25),1.3);c+=(CI*li*lu*1.1+AZ*sm(.0,.5,h.x)*lu*.22+BR*li*lu*lu*.5)*fd*ab*on;}
  // fio de luz e reflexos do vidro
  let n9=nv(vec2f(a*.7-t*.12,.3)).r;c+=(BR*ga(d,2.0)*1.5+CI*ga(d,7.)*.8+AZ*cauda(d,22.)*.50+OU*ga(d-7.-3.*sin(a*22.+t*4.),1.4)*.85+CI*ga(d+13.+5.*sin(a*17.-t*3.),1.3)*.6)*ab*on*(.45+.75*vi)*(.75+.6*n9);
  let pu=fract(t*.55);for(var j=0;j<2;j++){let s=select(-1.,1.,j==0);c+=(BR*1.7+CI)*ga(d,4.)*ga(a-s*(.95-1.9*pu)*.85,.075)*on*ab;}
  if(q<.7){for(var j=0;j<2;j++){let s=select(-1.,1.,j==0);let g=vA(s*min(q*1.65,1.0));c+=sol(p-g,15.*sm(.68,.45,q),CI,t);}}
  // selo de REFLEXO em cada aliado: dois arcos que giram ao contrário
  for(var j=0u;j<3u;j++){let v=p-POS(j);let l=length(v);if(l>110.){continue;}let g=atan2(v.y,v.x);let e2=sm(.45+.08*f32(j),.75+.08*f32(j),q)*on;let s1=sm(.1,.35,cos(g*2.-t*3.4));let s2=sm(.1,.35,cos(g*2.+t*2.6+1.));let pl=1.+.5*puls(t,${VI},5.);c+=e2*pl*(CI*(ga(l-67.,1.9)*s1*1.2+cauda(l-67.,6.)*.22*s1)+OU*ga(l-75.,1.3)*s2*.95+BR*ga(l-67.,1.0)*s1*.6);}}
 // disparos: vêm vermelhos, travam no véu, voltam azuis em espiral
 for(var j=0u;j<3u;j++){let fj=f32(j);let B=hB(j);let A=POS(3u+j)-vec2f(52.,0.);let ca=jan(${TI-.55},${TI},${TI+.15},${TI+.35},t);if(ca>0.){c+=sol(p-A,13.*ca*(1.+.15*sin(t*50.)),VM,t)*ca;}
  let k=chega(t,j);let tn=tens(t);let vo=volta(t);let y=p.y-B.y;let x=p.x;
  if(k>0.&&t<${VI+.16}&&abs(y)<150.){let x0=mix(A.x,B.x+7.,k);let ma=sm(150.,70.,abs(y))*sm(-10.,14.,x-x0)*sm(A.x+30.,A.x-30.,x)*sm(${VI+.16},${VI},t);let n=nv(vec2f((x+t*1300.)*.0011,y*.012+fj*.3));let ap=sm(0.,120.,x-x0);let w=(7.5+3.*n.r+2.5*tn)*(.45+.55*ap)+4.5*tn*exp(-(x-x0)*.012);let yy=y+(n.g-.5)*5.;let d=abs(yy)-w;
   c+=ma*(BR*(ga(yy,w*.55)*2.+ga(d+2.,2.)*.6)+VM*(ga(d,w*.7)*1.7+ga(y,w*2.7)*.65+cauda(y,w*3.6)*.16)+MA*ga(d-6.,3.)*.6);
   let ph=x*.036+t*17.+fj*2.;for(var s=0;s<2;s++){let f=ph+f32(s)*PI;let dp=cos(f);let yr=(21.+7.*tn)*sin(f)*ap;let dz=(y-yr)/sqrt(1.+.55*dp*dp)/(2.4+1.5*sm(-1.,1.,dp));c+=ma*mix(.18,1.,sm(-.3,.4,dp))*(select(VM,MA,s==1)*ga(dz,1.6)*1.1+BR*ga(dz,.55)*.55);}
   // choque
   let v=p-B-vec2f(6.,0.);let l=length(v);c+=sol(v,(19.+5.*sin(t*61.+fj*2.))*tn,mix(MA,CI,.35),t)*tn*sm(150.,70.,abs(y));let g=atan2(v.y,v.x);let cr=y*y*.0055+.12*abs(y)*(n.b-.4);c+=tn*(MA*ga(v.x-cr-8.,4.5)*1.0+BR*ga(v.x-cr-3.,1.8)*.8+VX*ga(v.x-cr-20.,9.)*.6)*ga(y,54.);let nn=nv(gira(v,t*.7)*.0042+vec2f(.4,t*.13));let dc=length(v*vec2f(1.6,1.))-(44.+9.*sin(t*39.+fj))+(nn.r-.5)*26.;c+=tn*(VX*ga(dc,11.)*.75+MA*ga(dc,2.6)*1.2)*sm(-12.,14.,v.x);}
  if(vo>0.&&t<${BA+.55}&&abs(y)<170.){let hd=mix(B.x,A.x+44.,vo);let tl=mix(B.x-10.,A.x+60.,sm(${BA+.05},${BA+.50},t));let ma=sm(170.,80.,abs(y))*sm(10.,-12.,x-hd)*sm(-14.,16.,x-tl);let n=nv(vec2f((x-t*1500.)*.0010,y*.011+fj*.3));let ap=sm(0.,90.,hd-x);let w=(11.+4.*n.r)*(.35+.65*ap);let yy=y+(n.g-.5)*6.;let d=abs(yy)-w;
   c+=ma*(BR*(ga(yy,w*.58)*2.2+ga(d+2.,2.2)*.8)+AZ*(ga(d,w*.7)*1.8+ga(y,w*2.8)*.8+cauda(y,w*4.)*.2)+CI*ga(d,w*.3)*.6);let ph=x*.031-t*18.+fj*2.;for(var s=0;s<2;s++){let f=ph+f32(s)*1.9;let dp=cos(f);let yr=33.*sin(f)*ap;let th=select(4.6,2.6,s==1);let dz=(y-yr)/sqrt(1.+1.05*dp*dp)/th;c*=1.-.75*ma*ga(dz,1.2)*sm(0.,.6,dp);c+=ma*mix(.2,1.,sm(-.3,.4,dp))*(select(OU,CI,s==1)*(ga(dz,1.2)*1.7+ga(dz,2.8)*.25)+BR*ga(dz-.2,.4)*.8);}
   c+=sol(p-vec2f(hd,B.y),17.*step(vo,.995),CI,t)*sm(170.,80.,abs(y));}
  // cada inimigo recebe: aro de choque e coroa rasgada
  let z=t-${BA}-.05*fj;if(z>0.&&z<1.7){let v=p-POS(3u+j);let l=length(v);let g=atan2(v.y,v.x);if(l<260.){let f=jan(0.,.05,.35,1.6,z);let R=20.+92.*(1.-exp(-z*4.));let nn=nv(uni(g)*.15+vec2f(l*.0009-z*.14,z*.1+fj*.3)).r;let d=l-R*(.80+.45*nn);c+=f*(mix(AZ,OU,sm(-.3,.5,sin(2.*g+z*4.+nn*3.)))*(ga(d,16.)*.75+ga(d,4.)*1.5)+BR*ga(d+4.,1.5)*.6);let R2=30.+330.*(1.-pow(1.-sat(z*1.2),2.4));c+=jan(0.,.06,.25,.85,z)*(aro(length(v*vec2f(1.5,1.))-R2,1.9)*CI*.7);c+=sol(v,30.*exp(-z*6.),CI,t)*sm(.7,.2,z);}}}
 return vec4f(c,al);`,
parte:`
 if(i<1056u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.2+g*.37);let s=g*41.+floor(t*6.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.1,.5,1.,l);
  if(ch<7u){let f=jan(${CA+.1},${CA+.7},${SO_-.1},${SO_},t)+jan(${SO_-.02},${SO_+.04},${SO_+.25},${SO_+.7},t);let an=g*2.4+m.x*2.;return raio(id,EU+uni(an)*16.,EU+uni(an+.2*sin(t*8.))*(50.+(60.+220.*m.y)*sm(${CA},${SO_},t)),s,.85,1.1+1.6*m.z,select(CI,OU,m.z>.72)*f*ci*1.7);}
  if(ch<13u){let j=(ch-7u)%3u;let f=tens(t);let B=hB(j);let sg=select(-1.,1.,ch>9u);let a0=atan2(B.y-VC.y,B.x-VC.x);let e=vA(a0+sg*(.09+.16*m.x));return raio(id,B,e+vec2f(-10.+30.*m.y,0.),s,.5,1.9,mix(CI,MA,step(.55,m.z))*f*ci*2.);}
  if(ch<16u){let j=ch-13u;let f=sm(${TI-.2},${TO},t)*sm(${VI+.1},${VI},t);let x0=hB(j).x+40.+500.*m.x;return raio(id,vec2f(x0,hY(j)-14.*sin(x0)),vec2f(x0+90.+130.*m.y,hY(j)+(m.z-.5)*90.),s,.7,1.2,mix(VM,MA,m.x)*f*ci*1.5);}
  let j=(ch-16u)%3u;let z=t-${BA}-.05*f32(j);let f=sm(0.,.04,z)*sm(1.1,.25,z);let an=g*1.9+m.x*3.;return raio(id,POS(3u+j),POS(3u+j)+uni(an)*(70.+150.*m.y),s,.85,2.3,select(CI,OU,m.z>.6)*f*ci*2.2);}
 // luz que entra no corpo
 if(i<1500u){let q=fract(t*(.55+.7*a.z)+a.x);let f=jan(${CA},${CA+.5},${SO_-.15},${SO_},t)*sin(PI*q);let an=n*2.4+q*.5;let r=(1.-q)*(130.+330.*b.x)+8.;let o=EU+uni(an)*r;return traco(o,o+uni(an+.09)*(3.+34.*b.y*b.y),.5+1.3*b.z*b.z,select(select(CI,AZ,b.z>.6),OU,a.y>.78)*f*1.7);}
 // soltura
 if(i<2000u){let q=t-${SO_}-.05*a.x;let D=.5+.9*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;let v=uni(an)*(130.+880.*b.x*b.x);let k=(1.-exp(-q*2.6))/2.6;let o=EU+v*k-vec2f(0.,50.*q*q);return traco(o,o-v*.05*exp(-q*2.6),.6+1.5*b.y*b.y,select(select(CI,BR,b.z>.6),OU,a.z>.7)*sm(D,D*.25,q)*1.9);}
 // pó que corre ao longo do véu
 if(i<2700u){let q=fract(t*(.22+.25*a.z)+a.x);let s=select(-1.,1.,b.x>.5);let an=s*(1.02*q)-(.0);let f=sm(${VE+.1},${VE+.6},t)*sm(${SO+.1},${SO-.7},t)*sin(PI*q);let R=VR+4.-90.*b.y*b.y*b.y+9.*sin(n+t*3.);let o=VC+R*uni(an);let d=vec2f(-sin(an),cos(an))*s;return traco(o,o+d*(3.+20.*b.z*b.z),.5+1.1*a.y*a.y,select(CI,OU,b.z>.80)*f*(1.+.7*sin(t*13.+n)));}
 // fagulhas do choque, escorrem pelo véu e pulam para fora
 if(i<3500u){let j=i%3u;let q=fract(t*(1.5+1.3*a.z)+a.x);let f=tens(t)*(1.-q);let g=(b.x*2.-1.);let B=hB(j)+vec2f(7.,0.);let v=vec2f(40.+210.*b.y*(1.-abs(g)*.5),g*260.);let o=B+v*(1.-(1.-q)*(1.-q))*.62+vec2f(0.,50.*q*q);return traco(o,o-v*.10*(1.-q),.6+1.3*b.z*b.z,select(select(MA,BR,a.y>.6),OU,b.z>.7)*f*2.3);}
 // riscos que acompanham os disparos
 if(i<3800u){let j=i%3u;let q=fract(t*(1.6+1.2*a.z)+a.x);let id=chega(t,j)*sm(${VI+.1},${VI},t);let vo=sm(${VI},${VI+.12},t)*sm(${BA+.4},${BA+.1},t);let x=select(1030.-(1030.-hB(j).x)*q,hB(j).x+(1030.-hB(j).x)*q,vo>0.);let y=hY(j)+(b.x-.5)*70.;let f=(id+vo)*sin(PI*q);let L=20.+70.*b.y;return traco(vec2f(x,y),vec2f(x+select(L,-L,vo>0.),y),.5+.8*b.z,select(select(VM,MA,b.z>.5),select(CI,OU,b.z>.7),vo>0.)*f*1.3);}
 let j=i%3u;let q=t-${BA}-.05*f32(j)-.04*a.x;let D=.45+.95*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;let v=(uni(an)+vec2f(.55,0.))*(90.+620.*b.x*b.x);let k=(1.-exp(-q*2.8))/2.8;let o=POS(3u+j)+v*k+vec2f(0.,130.*q*q);return traco(o,o-v*.05*exp(-q*2.8),.6+1.5*b.y*b.y,select(select(CI,AZ,b.z>.7),select(OU,VM,a.z>.85),a.z>.6)*sm(D,D*.25,q)*2.);`
})};
/* Sayaka · OKTAVIA (Última Lágrima): a lágrima se forma, pende, cai e bate na gema; a corrupção mancha o azul de dentro, vaza em tentáculos, pinga e vira poça; o coração vermelho bate e tudo estoura.
   gema: arte do próprio jogo (azul e corrompida) em ARTE_GEMA. só o efeito */
FX.ok=()=>{const LU=.12,GE=.45,FO=.62,CA=1.22,TO=1.80,CO=1.98,BU=4.30,VO=4.95,CH=5.55,SO=6.1,FI=6.7;
return fxa({nome:"ok",dur:FI,n:4900,fumo:1,tx:[ARTE_GEMA],pesado:[1.9,3.4,4.5],
camera:`let ba=bat(t);let s=.30*puls(t,${TO},6.)+.30*ba*sm(2.4,3.6,t)+.25*sm(${BU-.45},${BU},t)*step(t,${BU})+1.8*puls(t,${BU},3.)+.4*puls(t,${CH},5.);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,0.,640.);`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.3},t);let c=sm(${CO},3.3,t);let v=sm(${BU},${BU+.4},t);return vec4f(mix(mix(vec3f(.030,.115,.33),vec3f(.085,.022,.105),c),vec3f(.030,.075,.27),v)*(1.+.35*bat(t)*c*(1.-v)),.95*e);`,
onda:`let q=t-${BU};if(q>0.&&q<1.){return vec4f(G0,q*1050.,1.4*exp(-q*2.4));}let r=t-${TO};if(r>0.&&r<.7){return vec4f(640.,207.,r*620.,.5*exp(-r*5.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.2},t);if(i==1u){return vec4f(e,.7*puls(t,${LU},6.)+1.1*puls(t,${CH},3.2),1.,.05*puls(t,${CH},4.));}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const AZ=vec3f(.045,.27,1.);const CI=vec3f(.12,.76,1.);const GE=vec3f(.76,.95,1.);const MG=vec3f(1.,.035,.30);const RO=vec3f(.30,.05,.85);
const G0=vec2f(640.,372.);const TG=350.; // centro da gema e lado do quadro da arte
fn fec(t:f32)->f32{return .72*sm(.50,1.02,t)*sm(${CO+.95},${CO+.12},t);}
fn foy(t:f32)->f32{return mix(138.,322.,sm(${CA+.10},${TO+.02},t));}
// batida do coração da corrupção: dois toques que aceleram
fn bat(t:f32)->f32{let q=t-2.35;if(q<0.||t>${BU}){return 0.;}let f=q*1.25+q*q*.22;let k=fract(f);return (exp(-k*9.)+.65*exp(-abs(k-.24)*22.)*step(.2,k))*sm(0.,.5,q);}
fn esc(t:f32)->f32{return mix(1.,.50,sm(${BU},${BU+.35},t))*mix(1.,.42,sm(${VO},${CH},t))*sm(${GE},${GE+.4},t)*(1.+.018*bat(t)-.10*sm(${BU-.20},${BU-.02},t)*step(t,${BU}));}
fn onde(t:f32)->vec2f{let e=sm(${VO},${CH},t);return mix(G0,EU,e)+vec2f(0.,-120.*sin(PI*e)+5.*sin(t*1.7))+vec2f(sin(t*91.),cos(t*79.))*3.2*sm(3.2,${BU},t)*step(t,${BU});}
fn luzP(t:f32)->vec2f{let e=sm(${LU},${GE+.12},t);return mix(EU,G0,e)+vec2f(0.,-90.*sin(PI*e));}
fn gotaY(t:f32)->f32{let k=sat((t-${CA})/${(TO-CA).toFixed(3)});return 74.+9.*sm(${FO+.2},${CA},t)+(207.-83.)*k*k;}
// tentáculo j: k de 0 (gema) a 1 (ponta)
fn cres(j:f32,t:f32)->f32{let h=h1(j*7.3+2.);let q=sat((t-${CO+.10}-.75*h)/(1.25+.6*h1(j*3.)));return (1.-pow(1.-q,2.4))*(1.-.16*sm(${BU-.35},${BU-.02},t));}
fn tent(j:f32,k:f32,t:f32)->vec2f{let h=h3(j*3.7+1.);let R=(235.+400.*h.z)*cres(j,t)*(1.+.05*bat(t));let an=j*2.39996+h.x*.5+(h.y-.5)*1.5*k+sin(k*(4.5+3.*h.x)-t*(1.5+.8*h.y)+j)*.34*k+sin(k*12.-t*2.6+j*2.)*.08*k;return G0+vec2f(cos(an)*1.18,sin(an)*.80)*R*k+vec2f(0.,46.*k*k*(h.z-.25)*cres(j,t));}
fn ramo(m:f32,k:f32,t:f32)->vec2f{let j=floor(m/2.);let h=h3(m*5.9+4.);let kb=.34+.42*h.x;let A=tent(j,kb,t);let d=normalize(tent(j,kb+.05,t)-tent(j,kb-.05,t)+vec2f(.001));let L=(70.+130.*h.y)*sat((cres(j,t)-.45)*1.9);let a=(select(-1.,1.,h.z>.5))*(.65+.5*h.x)+.5*sin(k*5.-t*2.1+m)*k;return A+gira(d,a*(.5+.5*k))*L*k;}`,
campo:`var o=vec4f(0.);let ce=onde(t);let v=p-ce;let r=length(v);let cor=sm(${CO},3.2,t)*sm(${BU+.1},${BU},t);let on=sm(${GE},${GE+.35},t)*sm(${BU+.1},${BU},t);let ba=bat(t);
 // luz da gema no ar: azul no começo, vermelha quando apodrece; feixes suaves
 {let g=atan2(v.y,v.x);let ra=ns(vec2f(g*5.+3.,t*.5))*.6+ns(vec2f(g*13.,t*.8+4.))*.4;let c1=mix(CI*.55+AZ*.6,MG*.75+RO*.35,cor);o=vec4f(o.rgb+c1*(ga(r,230.)*.20+ga(r,150.)*.14+exp(-r*.0055)*ra*ra*.30)*on*(1.+.9*ba*cor)*(1.-.35*cor),0.);}
 // piso: poça de luz azul, depois a poça preta que cresce e reflete o coração
 if(p.y>470.){let oP=o;let w=vec2f((p.x-640.),(p.y-606.)*4.4);let l=length(w);o=vec4f(o.rgb+mix(CI*.7+AZ*.4,MG*.55,cor)*(ga(l,250.)*.22+ga(l,110.)*.16)*on,o.a);
  let k=sm(2.55,4.05,t)*sm(${SO},${BU+.35},t);if(k>0.){let g=atan2(w.y,w.x);let n=nv(uni(g)*.21+vec2f(t*.012,.3));let R=(70.+330.*k)*(.80+.42*n.r);let d=l-R;let on2=.5+.5*sin(l*.085-t*6.);let m=sm(5.,-5.,d);var c=vec3f(.004,.003,.010)+RO*.10*pow(on2,6.)*sm(R,R*.3,l);c+=MG*ga(w.x+9.*sin(p.y*.35+t*4.),46.)*(.35+.9*ba)*.55*cor;c+=(CI*.35+GE*.20)*ga(d+7.,6.)*(.35+.65*sat(-w.y/max(l,1.)));o=sobre(o,c,m*.96);o=vec4f(o.rgb+AZ*ga(d-2.,3.5)*.35,o.a);}
  // anel da gota no piso
  let q=t-${TO}-.08;if(q>0.&&q<1.2){o=vec4f(o.rgb+CI*aro(l-40.-420.*(1.-exp(-q*2.4)),5.)*exp(-q*3.)*.6,o.a);}o=mix(oP,o,sm(470.,470.+48.,p.y));}
 // luz que sai dela e vai até o centro
 {let f=sm(${LU},${LU+.06},t)*sm(${GE+.35},${GE+.1},t);if(f>0.){o=vec4f(o.rgb+sol(p-luzP(t),15.*f,CI,t)*f,o.a);}}
 // halo da batida: um aro vermelho por toque
 {let q=t-2.35;if(q>0.&&t<${BU}){let f=q*1.25+q*q*.22;let k=fract(f);o=vec4f(o.rgb+MG*aro(length(v*vec2f(1.15,1.))-90.-340.*k,3.)*(1.-k)*(1.-k)*.55*sm(0.,.6,q),o.a);}}
 // estouro
 {let q=t-${BU};if(q>0.&&q<1.8){let w=p-G0;let l=length(w);let g=atan2(w.y,w.x);let n=nv(uni(g)*.15+vec2f(l*.0007-q*.16,q*.06));let R=330.*(1.-exp(-q*4.4));let d=l-R*(.78+.46*n.r);let f=jan(0.,.03,.2,1.25,q);o=vec4f(o.rgb+f*(mix(AZ*1.2,MG,sm(-.1,.7,sin(2.*g+n.a*5.)))*(ga(d,26.)*.75+ga(d,5.)*1.3)+GE*ga(d+7.,1.8)*.8+GE*ga(l,70.)*exp(-q*7.)*2.2+CI*ga(l,190.)*exp(-q*4.)*.9),o.a);for(var i=0;i<4;i++){let z=(q-.09*f32(i))*1.05;let RR=50.+800.*(1.-pow(1.-sat(z),2.3));o=vec4f(o.rgb+jan(0.,.05,.3,1.,z)*(aro(length(w*vec2f(1.,1.14))-RR,2.6)*.75)*select(CI,MG*.9,i==1),o.a);}}}
 // chegada: a gema negra entra nela
 {let q=t-${CH};if(q>0.&&q<1.){let w=p-EU;o=vec4f(o.rgb+sol(w,26.*exp(-q*5.),AZ,t)*sm(.8,.3,q)+(CI*aro(length(w)-46.-300.*(1.-exp(-q*3.4)),2.8)+MG*ga(length(w)-36.-210.*(1.-exp(-q*3.4)),3.)*.6)*exp(-q*3.2),o.a);}}
 return o;`,
frente:`var o=vec4f(0.);let ba=bat(t);
 // a lágrima: vidro líquido, com fio, brilho e a gema refletida de ponta-cabeça
 if(t>${FO}&&t<${TO+.02}){let cr=sm(${FO},${CA-.05},t);let y=gotaY(t);let vel=sat((t-${CA})/${(TO-CA).toFixed(3)});let R=27.*pow(cr,.8)*(1.-.12*vel);let q=p-vec2f(640.+1.2*sin(t*7.)*(1.-vel),y);if(abs(q.x)<170.&&abs(q.y)<190.){let L=(2.05+.9*vel+.08*sin(t*9.)*(1.-vel))*R;let u0=sat(-q.y/L);let w=select(sqrt(max(R*R-q.y*q.y,0.)),R*pow(1.-u0,1.45)*(1.+.28*u0),q.y<0.);let d=select(length(q)-R,(abs(q.x)-w)*.86,q.y<0.);let den=sm(.9,-.9,d)*step(-L,q.y);let e0=vec2f(q.x/max(w,1.),q.y/select(R,L,q.y<0.));let z=sqrt(max(1.-dot(e0,e0),0.));let bo=pow(1.-z,2.2);
   // o que se vê através dela: a sala e a gema viradas de ponta-cabeça
   let rf=vec2f(.5-e0.x*.30*(1.+bo),.52-e0.y*.30*(1.+bo));let sa=textureSampleLevel(arena,sl,rf,2.).rgb;let gx=vec2f(.25-e0.x*.27*(1.+.6*bo),.44-e0.y*.62*(1.+.6*bo));let ge0=textureSampleLevel(tx0,sl,clamp(gx,vec2f(.004,.004),vec2f(.496,.996)),1.);
   var c=vec3f(.012,.075,.26)+dot(sa,vec3f(.4,.4,.2))*vec3f(.10,.42,.85)*.9;c=mix(c,ge0.rgb*vec3f(.55,.95,1.25),ge0.a*.60*sm(1.,.5,length(e0)));c+=CI*bo*.75+AZ*.35*sm(-.4,1.,e0.y)*z;
   let ca=ga(length((e0-vec2f(.10,.60))*vec2f(1.,1.9)),.30);c+=GE*ca*1.15+CI*ca*.5;c+=GE*(ga(length((e0-vec2f(-.42,-.05))*vec2f(1.6,.85)),.17)*2.6+ga(length(e0-vec2f(.44,.42)),.085)*1.3+ga(length(e0-vec2f(-.24,.44)),.055)*.9);c+=(CI*.6+GE*.8)*ga(d+1.3,1.25)*(.35+.65*sm(-.7,.6,-e0.x+e0.y*.4));
   o=sobre(o,c,den*.97);o=vec4f(o.rgb+AZ*cauda(max(d,0.),16.)*.55*(1.-den)*sm(170.,40.,length(q))*cr+CI*cauda(max(d,0.),4.5)*.30*(1.-den)*cr+GE*(ga(q.y+.05*R,1.1)*ga(q.x,95.)*.30)*cr,o.a);}
  // fio que a segura antes de soltar e o risco da queda
  let fi=sm(1.,0.,vel*5.);o=vec4f(o.rgb+(CI*.6+GE*.4)*ga(p.x-640.-1.5*sin(p.y*.1+t*6.),1.3)*step(p.y,y-36.)*sm(-30.,60.,p.y)*fi*cr*.45+(CI*.8)*ga(p.x-640.,2.2+3.*vel)*step(p.y,y)*sm(y-170.*vel-2.,y,p.y)*sm(y-20.,y-60.,p.y)*vel*.8,o.a);}
 // a gema
 let e=esc(t);if(e<.01||t>${CH+.03}){return o;}let ce=onde(t);let uv=(p-ce)/(TG*e)+.5;let v=(uv-.5)*vec2f(1.,1.);if(any(uv<vec2f(-1.1))||any(uv>vec2f(2.1))){return o;}
 var A=vec4f(0.);var B=vec4f(0.);if(all(uv>vec2f(.004))&&all(uv<vec2f(.996))){A=textureSampleLevel(tx0,sl,vec2f(uv.x*.5,uv.y),0.);B=textureSampleLevel(tx0,sl,vec2f(uv.x*.5+.5,uv.y),0.);}
 let vi=sm(.02,.20,A.b-A.r)*A.a;let ap=sm(${BU},${BU+.02},t);let nn=nv(uv*.27+vec2f(.11,.05-t*.018));let n2=nv(uv*.62+vec2f(t*.02,.4));
 // mancha: nasce onde a gota bateu, escorre e fecha por baixo
 let pr=sat((t-${CO-.10})/1.40);let k=pr*1.38-uv.y*1.08-.06+(nn.r-.5)*.62+(n2.a-.5)*.16-.30*abs(uv.x-.5)+ap*3.;let m=sm(-.02,.05,k);
 let av=pow(A.rgb,vec3f(1.75));var c=mix(mix(av*1.08,av*vec3f(.34,.58,.92),vi*.85),pow(B.rgb,vec3f(1.35))*1.0,m);
 // azul vivo por dentro: cáustica e feixe de brilho que passa
 let ca=pow(1.-abs(nv(uv*.33+vec2f(t*.03,-t*.045)).g*2.-1.),7.);c+=vi*(1.-m)*(CI*ca*.20+GE*ga(uv.x+uv.y*.35-fract(t*.42)*2.2+.35,.040)*.16+AZ*ga(length(uv-vec2f(.5,.55)),.15)*.30);
 // onda de luz quando a gota bate
 {let q=t-${TO};if(q>0.&&q<.8){c+=A.a*(CI*.8+GE*.35)*ga(uv.y-.05-1.5*q,.045)*exp(-q*2.5);}}
 // corrupção: tinta girando, veias acesas, borda que queima e coração
 let cv=vi*m*(1.-ap);let ti=nv(uv*.45+uni(nn.g*6.+t*.5)*.05);let ve=pow(1.-abs(nv(uv*.36+vec2f(.6,.13)+(nn.rg-.5)*.03).b*0.+abs(nv(uv*.40+vec2f(.6,.13)).r*2.-1.)*1.),14.);c=mix(c,c*vec3f(.55,.35,.6),cv*sm(.45,.75,ti.a)*.8);c+=cv*(MG*ve*(.30+.9*ba)+RO*pow(ti.b,8.)*.16);
 let q0=(p-ce-vec2f(0.,6.)*e)/e;let lr=length(q0*vec2f(1.05,.80));c+=cv*(MG*(ga(lr,50.)*(.16+.75*ba)+ga(lr,22.)*(.35+1.2*ba))+vec3f(1.,.72,.80)*ga(lr,9.)*(.45+1.5*ba));
 c+=vi*(MG*.9+AZ*.7)*ga(k,.035)*1.5*step(.01,pr)*(1.-ap)+vi*GE*ga(k+.02,.010)*.5*step(.01,pr)*(1.-ap);
 // trincas antes do estouro
 {let ra=sm(3.45,${BU-.04},t)*(1.-ap);if(ra>0.){let g=uv*7.+vec2f(20.);let i0=floor(g);var f1=9.;var f2=9.;for(var x=-1;x<2;x++){for(var y=-1;y<2;y++){let c0=i0+vec2f(f32(x),f32(y));let l=length(g-c0-.15-.7*vec2f(h2(c0+3.),h2(c0+17.)));if(l<f1){f2=f1;f1=l;}else if(l<f2){f2=l;}}}let al=sm(ra*.60,ra*.60-.16,length(uv-vec2f(.5,.42)));let li=sm(.075,.0,f2-f1)*al*vi;c+=li*(MG*1.3+vec3f(1.,.8,.85)*1.1)*(.6+.7*ra+.8*ba);}}
 // reflexos do ouro acompanham a luz
 let ouro=A.a*(1.-vi);c+=ouro*(MG*.30*m*(1.-ap)*(.4+ba)*sm(.3,.9,uv.y)+CI*.16*(1.-m)*sm(.8,.1,uv.y));c+=ouro*pow(max(c.r,0.),3.)*.35;
 o=sobre(o,c/max(A.a,.02),A.a);
 // depois do estouro: a gema negra com um anel de água e borda acesa
 if(ap>0.){let l=length(p-ce);let hh=ga(l,120.*e/.5)*sm(330.*e/.5,150.*e/.5,l);let f=sm(${CH+.05},${CH-.12},t);o=vec4f(o.rgb+(AZ*hh*.42)*f*(1.-A.a),o.a);let w=vec2f((p.x-ce.x),(p.y-ce.y-8.*e)*3.4);let g=atan2(w.y,w.x);let rr=length(w)-168.*e-5.*sin(g*3.+t*4.);let fr=step(0.,w.y);let vis=mix(1.-A.a,1.,fr);o=vec4f(o.rgb+(CI*ga(rr,5.)*.9+GE*ga(rr,1.7)*.8+AZ*cauda(rr,15.)*.35)*(.45+.55*sin(g*2.-t*5.))*vis*f*sm(.05,.3,t-${BU}),o.a);}
 return o;`,
parte:`
 // fumaça escura que vaza
 if(i<64u){let L=1.7+.8*a.z;let q0=t-${CO+.25}-1.7*a.x;if(q0<0.||q0>L||t>${BU+.7}){return nada();}let k=1.-exp(-q0*1.3);let an=n*2.4;let o=G0+vec2f(cos(an)*1.35,sin(an)*.8)*(40.+300.*b.x*k)+vec2f(0.,-46.*q0);return placa(o,(36.+88.*k)*(.7+.6*b.z),(a.y-.5)*2.5+q0*.25,1.,mix(vec3f(.012,.006,.030),vec3f(.055,.018,.085),b.y),3.,.52*sm(L,L*.35,q0)*sm(0.,.25,q0)*sm(${BU+.6},${BU},t),1.+q0*22.,0.);}
 // tentáculos: 30 troncos de 40 pedaços e 60 galhos de 18
 let vi=sm(${BU+.02},${BU-.03},t);
 if(i<1264u){if(vi<=0.){return nada();}let id=i-64u;let j=f32(id/40u);let s=f32(id%40u);let c=cres(j,t);if(c<.02){return nada();}let k0=(s+.0)/40.;let k1=(s+1.12)/40.;let A=tent(j,k0,t);let B=tent(j,k1,t);let d=B-A;let L=length(d);let km=k0+.012;let bu=pow(.5+.5*sin(km*(19.+7.*h1(j))-t*4.6+j*3.),5.);let w=((14.+9.*h1(j*5.))*pow(1.-km*.97,.85)+1.1)*(.62+.40*c)*(1.+.85*bu*(1.-km*.4));return placa((A+B)*.5,w,atan2(d.y,d.x),(L*.5)/w,select(AZ,MG*.8,h1(j*11.)>.62),10.,vi,km,j);}
 if(i<2344u){if(vi<=0.){return nada();}let id=i-1264u;let m=f32(id/18u);let s=f32(id%18u);let j=floor(m/2.);let c=sat((cres(j,t)-.45)*1.9);if(c<.02){return nada();}let k0=s/18.;let A=ramo(m,k0,t);let B=ramo(m,k0+1.12/18.,t);let d=B-A;let L=length(d);let bu=pow(.5+.5*sin(k0*9.-t*4.6+m*2.),5.);let w=((6.5+4.*h1(m*5.))*pow(1.-k0*.95,.9)+.8)*(.5+.5*c)*(1.+.8*bu);return placa((A+B)*.5,w,atan2(d.y,d.x),(L*.5)/w,select(AZ,MG*.8,h1(j*11.)>.62),10.,vi,k0,m+40.);}
 // corrente azul e vermelha que corre por dentro de um em cada três
 if(i<2824u){if(vi<=0.){return nada();}let id=i-2344u;let j=f32(id/40u)*2.5;let jj=floor(j);let s=f32(id%40u);let k0=s/40.;let c=cres(jj,t);if(c<.05){return nada();}let of0=vec2f(nr(k0*23.+floor(t*13.)*3.+jj),nr(k0*21.+floor(t*13.)*5.+jj+9.))*9.*k0;let pu=pow(.5+.5*sin(k0*8.-t*7.+jj),3.);return P(vec4f(tent(jj,k0,t)+of0,tent(jj,k0+1./40.,t)+of0),vec4f(mix(AZ*1.5,CI,pu)*(.35+1.5*pu)*sm(0.,.12,k0)*(1.-k0*.6)*c,1.5*(1.-.6*k0)),vec4f(1.,0.,0.,0.));}
 // pingos pretos da base
 if(i<2884u){let L=.62;let p0=t/L+a.x;let q=fract(p0);let c=floor(p0);let t0=t-q*L;if(t0<2.45||t>${BU}||h1(n*3.+c)>.55){return nada();}let x=640.+(h1(n+c*7.)-.5)*150.;let y=500.+30.*q+150.*q*q;if(y>602.){return nada();}return placa(vec2f(x,y),3.+3.4*h1(n*5.+c),1.5708,1.3+2.0*q,AZ,12.,1.,0.,0.);}
 // luz que monta a gema
 if(i<3250u){let q=t-${LU+.1}-.30*a.x;let D=.55;if(q<0.||q>D){return nada();}let k=q/D;let an=n*2.4;let r=(1.-k)*(1.-k)*(120.+280.*b.x);let o=G0+uni(an+k*2.)*vec2f(.72,1.)*(r+90.*(1.-k)*0.+6.);return traco(o,o+uni(an+k*2.+.25)*(2.+30.*b.y*(1.-k)),.6+1.4*b.z*b.z,mix(AZ,GE,b.y)*sin(PI*k)*1.6);}
 // coroa de respingos da gota
 if(i<3470u){let q=t-${TO}-.02*a.x;let D=.55+.55*a.y;if(q<0.||q>D){return nada();}let an=-PI*b.x;let v=vec2f(cos(an)*(70.+230.*a.z),sin(an)*(120.+260.*b.y));let o=vec2f(640.,209.)+v*q+vec2f(0.,620.*q*q);let w=v+vec2f(0.,1240.*q);return traco(o,o-w*.022,.9+2.2*b.z*b.z,mix(CI,GE,b.y)*sm(D,D*.4,q)*1.7);}
 // pó azul suspenso
 if(i<3700u){let q=fract(t*(.16+.14*a.z)+a.x);let f=jan(${GE},${GE+.5},2.3,3.2,t)*sin(PI*q);let an=n*2.4+t*.25;let R=130.+330.*b.x;let o=G0+vec2f(cos(an)*R*1.2,sin(an)*R*.75-60.*q);return traco(o,o+vec2f(1.,-1.5),.7+1.6*b.y*b.y,mix(CI,GE,b.z)*f*1.2);}
 // estouro: cacos de vidro, tinta e luz
 if(i<3920u){let q=t-${BU}-.02*a.x;let D=2.;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(140.+900.*b.x*b.x);let k=(1.-exp(-q*1.7))/1.7;let o=G0+vec2f((a.y-.5)*110.,(a.z-.5)*200.)+v*k+vec2f(0.,190.*q*q);let ne=step(.55,a.x*3.%1.);return placa(o,(6.+27.*b.y*b.y*b.y)*sm(D,D*.55,q),n+q*(a.z-.5)*11.,.35+.65*abs(cos(n+q*6.*(a.x-.3))),mix(mix(AZ*.7,CI,a.y),vec3f(.05,.018,.13),ne),11.,.90,a.x,ne);}
 if(i<4120u){let q=t-${BU}-.01*a.x;let D=.7+.7*a.y;if(q<0.||q>D){return nada();}let j=f32(i%30u);let k0=b.x;let A=tent(j,k0,${BU-.03});let v=(A-G0)*(.6+1.2*b.y)+uni(n*2.4)*120.;let k=(1.-exp(-q*2.6))/2.6;let o=A+v*k*1.5+vec2f(0.,340.*q*q);let w=v*exp(-q*2.6)+vec2f(0.,300.*q);return placa(o,(3.+13.*b.z*b.z)*sm(D,D*.4,q),atan2(w.y,w.x),1.+min(length(w)*.0022,1.6),AZ,12.,1.,0.,0.);}
 if(i<4640u){let q=t-${BU}-.05*a.x;let D=.6+1.4*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(110.+1050.*b.x*b.x);let k=(1.-exp(-q*2.2))/2.2;let o=G0+v*k+vec2f(0.,60.*q*q);return traco(o,o-v*.05*exp(-q*2.2),.7+1.7*b.y*b.y,select(select(AZ*1.7,CI,a.z>.4),select(GE,MG,b.z>.85),b.z>.65)*sm(D,D*.25,q)*(1.2+.8*sin(t*21.+n)));}
 // rastro da gema até ela
 let q1=fract(t*(1.3+.8*a.z)+a.x);let t0=t-q1*.6;if(t0<${VO}||t0>${CH}){return nada();}let o=onde(t0)+uni(n*2.4)*(6.+40.*b.x)*(.4+q1)+vec2f(0.,30.*q1);return traco(o,o+uni(n)*3.,.7+1.6*b.y*b.y,mix(AZ*1.5,GE,b.z*b.z)*(1.-q1)*1.7);`,
desenho:`if(k.x<10.5){let y=q.y;let m=sm(1.,.80,abs(y));let br=.5+.5*sin(k.z*46.+k.w*3.);let nx=pow(abs(y),3.);var o=vec3f(.0045,.0030,.012);o+=vec3f(.22,.42,.85)*ga(y+.44,.15)*(.18+.55*br*br);o+=c*nx*sm(.99,.86,abs(y))*(.50+.35*(1.-k.z));o+=MG*ga(y-.62,.16)*.22*(1.-k.z);return vec4f(o*m,m)*k.y;}
 if(k.x<11.5){let d=max(-q.y-.55,max(dot(q,vec2f(.87,.45-.35*k.z)),dot(q,vec2f(-.85,.5+.2*k.z))))-.42;let m=sm(.04,-.04,d);let l=sm(-.7,.7,q.x-q.y);return vec4f((c*(.18+.80*l*l)+mix(GE,MG*.8+RO*.5,k.w*.6)*ga(d+.05,.055)*.95+GE*ga(q.x+q.y*.6-.2,.05)*.4*(1.-k.w))*m,m*mix(.35+.4*l,.92,k.w))*k.y;}
 if(k.x<12.5){let w=sqrt(max(1.-q.x*q.x,0.))*(.72+.28*q.x);let d=abs(q.y)-w;let m=sm(.06,-.06,d);let y=q.y/max(w,.05);return vec4f((vec3f(.005,.003,.013)+vec3f(.22,.42,.85)*ga(y+.45,.20)*.55*sm(-1.,.2,q.x)+c*pow(abs(y),4.)*.55)*m,m)*k.y;}`
})};
/* Sayaka · Concerto da Bruxa! (Rodas da Fúria + Último Acorde): três rodas de ferro em brasa caem, quicam no piso e batem no alvo; juntam-se numa só, içada por correntes, que toma impulso e despenca.
   roda: arte do próprio jogo, 16 quadros de giro, em ARTE_RODA. só o efeito */
FX.say=()=>{const H=[1.78,2.28,2.78],CJ=3.22,JU=3.86,IC=4.62,HI=5.02,SO=6.5,FI=7.2,F=x=>x.toFixed(3);
return fxa({nome:"say",dur:FI,n:5600,rocha:1,fumo:1,tx:[ARTE_RODA],pesado:[2.5,4.2,5.2],
camera:`var s=2.3*puls(t,${HI},2.5);${H.map(h=>`s+=.42*puls(t,${F(h-.36)},7.)+.75*puls(t,${F(h)},6.);`).join("")}s+=.22*sm(${JU},${IC},t)*step(t,${HI});return vec4f(sin(t*97.)*7.*s,cos(t*83.)*9.*s,.03*sm(.4,2.,t)*sm(${HI+1.6},${HI+.6},t)+.05*puls(t,${HI},2.6)+.035*sm(${JU},${IC},t)*step(t,${HI}),mix(520.,1000.,sm(1.4,3.,t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.6},${SO-.4},t);return vec4f(mix(vec3f(.27,.060,.10),vec3f(.30,.075,.055),sm(${H[0]},${JU},t))*(1.+.35*puls(t,${HI},2.)),.95*e);`,
onda:`let q=t-${HI};if(q>0.&&q<1.){return vec4f(CB.x,470.,q*1000.,1.5*exp(-q*2.4));}${H.map(h=>`{let r=t-${F(h)};if(r>0.&&r<.4){return vec4f(MIRA,r*800.,.7*exp(-r*6.));}}`).join("")}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(2.6,2.0,t),.6*puls(t,.2,5.),1.,0.);}if(i==4u){var h=0.;${H.map(h=>`h+=puls(t,${F(h)},6.);`).join("")}let f=puls(t,${HI},3.);return vec4f(.4*e,.8*h+1.2*f,1.-.75*sm(${HI},${HI+.04},t)*sm(${SO+.1},${SO-.6},t),.12*h+.26*f+.02*sm(${IC},${HI},t)*step(t,${HI}));}return vec4f(0.,0.,1.-.45*e,0.);`,
comum:`
const LA=vec3f(1.,.34,.045);const AM=vec3f(1.,.72,.26);const CL=vec3f(1.,.94,.78);const VM=vec3f(1.,.05,.10);const FE=vec3f(.16,.095,.075);
const CB=vec2f(1062.,0.);const PISO=560.;const RG=182.;
fn hT(i:f32)->f32{return ${F(H[0])}+${F(H[1]-H[0])}*i;}
fn rR(i:f32)->f32{return 66.+7.*i;}
fn junta(t:f32)->f32{return sm(${CJ},${JU},t);}
// centro da roda grande: sobe um palmo tomando impulso e despenca
fn hub(t:f32)->vec2f{let u0=sat((t-${IC})/${(HI-IC).toFixed(3)});let q=t-${HI};let k=select(0.,exp(-q*4.5)*abs(sin(q*11.))*26.,q>0.);return vec2f(CB.x+select(0.,6.*sin(t*2.3)*sm(${CJ},${JU},t),q<0.),mix(262.-30.*sm(${JU+.05},${IC},t),PISO-RG+8.,u0*u0*u0)-k);}
fn rI(i:f32,t:f32)->f32{return (t-hT(i)+1.08)/1.08;}
fn rod(i:f32,t:f32)->vec2f{let s=rI(i,t);let R=rR(i);if(s<=1.){let k=max(s,0.);let x=190.+900.*k*k;let a=PISO-R;var y:f32;if(k<.667){y=mix(96.+34.*i,a,(k/.667)*(k/.667));}else{let v=(k-.667)/.333;y=mix(a,350.,v)-170.*sin(PI*v)*(1.-.35*v);}return vec2f(x,y);}
 let b=i*2.094-1.57+2.2*(s-1.)+5.*junta(t)*junta(t);let q=hub(t)+uni(b)*152.*(1.-junta(t));let e=sat((s-1.)/.50);let e2=1.-(1.-e)*(1.-e)*(1.-e);return mix(vec2f(1090.,350.),q,e2)+vec2f(0.,-70.*sin(PI*e2)*0.);}
fn rA(i:f32,t:f32)->f32{return rI(i,t)*11.+i*1.7+4.*junta(t)*junta(t);}
fn gA(t:f32)->f32{let u0=max(t-${CJ},0.);let q=max(t-${HI},0.);return 2.2*u0+3.2*q2(sat((t-${JU})/${(IC-JU).toFixed(2)}))*(min(t,${IC})-${JU})+9.*max(min(t,${HI})-${IC},0.)+ (1.-exp(-q*2.4))*1.1;}
fn eR(t:f32)->f32{return RG*sm(${CJ+.05},${JU},t)*(1.+.05*ga(t-${JU},.08));}
// roda da arte: p relativo ao centro, R raio, a ângulo (só cresce). devolve cor já multiplicada e cobertura
fn arte(p:vec2f,R:f32,a:f32)->vec4f{let w=R*2.23;if(R<2.||max(abs(p.x),abs(p.y))>w*.5){return vec4f(0.);}let f=a/(PI/96.);let i=floor(f);let q=gira(p,-(f-i)*(PI/96.))/w+.5;if(any(q<vec2f(.004))||any(q>vec2f(.996))){return vec4f(0.);}let n=u32(i)%16u;return textureSampleLevel(tx0,sl,(vec2f(f32(n%4u),f32(n/4u))+q)*.25,0.);}
// ferro em brasa: contraste, luz de baixo, aro e cubo quentes
fn ferro(p:vec2f,R:f32,a:f32,h:f32,t:f32)->vec4f{let c=arte(p,R,a);if(c.a<=.003){return vec4f(0.);}let b=c.rgb/c.a;let l=dot(b,vec3f(.3,.55,.15));let r=length(p)/R;let n=nv(p/R*.12+uni(-a)*.13);var o=pow(b,vec3f(1.55))*(.60+.42*sm(-.9,.9,p.y/R))*1.0;let br=q2(sat(l*1.15))*(ga(r-.90,.10)+.9*ga(r-.22,.16)+.45*ga(r-.55,.25));o+=(LA*br*.62+AM*br*br*.42)*h*(.55+.9*n.r);o+=CL*pow(sat(l*1.02),9.)*.30;return vec4f(o*c.a,c.a);}
// elo de corrente: x de lado, s ao longo (em elos)
fn elo(x:f32,s:f32)->vec4f{let i=floor(s);let f=fract(s)-.5;let par=step(.5,fract(i*.5));var d=0.;var y=0.;if(par<.5){let q=vec2f(x,f*21.);let e=vec2f(abs(q.x),max(abs(q.y)-5.5,0.));let l=length(e);d=abs(l-6.6)-2.7;y=(l-6.6)/2.7*sign(q.x);}else{d=max(abs(x)-2.8,abs(f*21.)-13.);y=x/2.8;}let lu=.30+.95*sm(.9,-.7,y)+.9*ga(y+.35,.22);return vec4f(vec3f(.62,.36,.20)*lu,sm(.8,-.8,d));}`,
campo:`var o=vec4f(0.);let ju=junta(t);let hb=hub(t);let RG2=eR(t);let vg=sm(${CJ+.05},${JU-.1},t)*sm(${SO+.1},${SO-.6},t);
 // brilho quente do piso sob cada roda
 if(p.y>440.){let oP=o;for(var i=0;i<3;i++){let fi=f32(i);let s=rI(fi,t);if(s<0.||ju>=1.){continue;}let c=rod(fi,t);let h=sat(1.-(PISO-c.y-rR(fi))/360.);let w=vec2f(p.x-c.x,(p.y-PISO-6.)*4.6);let l=length(w);o=vec4f(o.rgb+(LA*ga(l,120.)*.62+AM*ga(l,46.)*.5)*h*h*sm(0.,.15,s)*(1.-ju),o.a+.0);}
  let w=vec2f(p.x-hb.x,(p.y-PISO-10.)*4.2);let l=length(w);let h=sat(1.-(PISO-hb.y-RG)/420.);o=vec4f(o.rgb+(LA*ga(l,330.)*.50+AM*ga(l,130.)*.35)*vg*(.25+.75*h*h),o.a);o=mix(oP,o,sm(440.,440.+48.,p.y));}
 // marcas em brasa onde as rodas quicaram
 if(p.y>520.){for(var i=0;i<3;i++){let q=t-hT(f32(i))+.36;if(q<0.){continue;}let w=vec2f(p.x-590.+26.*(f32(i)-1.),(p.y-PISO-4.)*4.4);let g=atan2(w.y,w.x);let n=nv(uni(g)*.2+vec2f(f32(i)*.3,.1));let l=length(w);let d=l-46.*(.85+.32*n.r);o=sobre(o,vec3f(.012,.006,.005),sm(10.,-26.,d)*.34*exp(-q*.45)*sm(${SO},${SO-1.},t));o=vec4f(o.rgb+(LA*ga(d,9.)*1.3+AM*sm(4.,-30.,d)*.8)*exp(-q*1.5),o.a);}
  // rachaduras de magma da queda final
  let q=t-${HI};if(q>0.){let w=vec2f(p.x-CB.x,(p.y-PISO-8.)*3.6);let R=length(w);let g=atan2(w.y,w.x);var f=0.;for(var i=0;i<13;i++){let fi=f32(i);let g0=fi*.4833+.26*h1(fi*3.);let da=(fract((g-g0+.17*(ns(vec2f(R*.014,fi*7.))-.5)+.08*(ns(vec2f(R*.055,fi*3.))-.5))/TAU+.5)-.5)*TAU*R;let L=300.+420.*h1(fi*5.);f+=(ga(da,3.4)*1.4+cauda(da,14.)*.24)*sm(24.,70.,R)*sm(L,L*.45,R);}let k=sm(900.*(1.-exp(-q*5.)),0.,R*.6)*exp(-q*.55)*sm(${SO+.2},${SO-.9},t);let n=nv(vec2f(p.x*.002,(p.y-500.)*.008));o=sobre(o,vec3f(.010,.005,.005),sm(150.,60.,R*(.8+.5*n.r))*.75*sm(0.,.05,q)*sm(${SO+.1},${SO-1.},t));o=vec4f(o.rgb+(LA*f*1.05+AM*f*f*.24)*k*(.75+.4*n.g),o.a);}}
 // reflexo das rodas no piso encerado
 if(p.y>PISO){let m=vec2f(p.x+3.*sin(p.y*.35+t*3.),2.*PISO-p.y-(p.y-PISO)*.25);let fa=.42*sm(730.,PISO,p.y);for(var i=0;i<3;i++){let fi=f32(i);if(rI(fi,t)<0.||ju>=1.){continue;}let R=rR(fi)*(1.-ju);let c=ferro(m-rod(fi,t),R,rA(fi,t),1.,t);o=vec4f(o.rgb*(1.-c.a*fa)+c.rgb*fa,o.a+c.a*fa*.4);}if(RG2>4.){let c=ferro(m-hb,RG2,gA(t),1.,t);o=vec4f(o.rgb*(1.-c.a*fa)+c.rgb*fa*vg,o.a+c.a*fa*.4*vg);}}
 // correntes: descem do alto, vibram quando ela toma impulso e chicoteiam na queda
 if(vg>0.){let q=max(t-${HI},0.);for(var j=0;j<2;j++){let d=f32(j)*2.-1.;let hk=hb+vec2f(d*RG2*.70,-RG2*.60);let y=hk.y-p.y;if(y<-14.){continue;}let f=y/370.;let vib=sm(${JU},${IC},t)*step(t,${HI})*5.*sin(t*88.+f*9.);let x0=hk.x+d*(f*44.+(1.-ju)*56.*sin(f*PI))+(vib+step(.001,q)*58.*sin(q*15.-f*3.)*exp(-q*3.4))*sin(sat(f)*PI);let sl=d*44./370.;let x=(p.x-x0)/sqrt(1.+sl*sl);if(abs(x)>60.){continue;}let c=elo(x,y/20.);let qu=exp(-max(y,0.)*.012);let cor=c.rgb*(.30+.40*sm(600.,0.,y))+LA*c.a*qu*.75+AM*c.a*ga(fract(y*.0045+t*2.2*step(t,${HI})*sm(${JU},${IC},t))-.5,.04)*1.3*sm(${JU},${JU+.2},t);o=sobre(o,cor,c.a*vg*sm(0.,.4,sat((t-${CJ})*1.6)-f*.5+.4));o=vec4f(o.rgb+LA*cauda(max(abs(x)-9.,0.),7.)*.16*vg*(qu+.2),o.a);
   let g=length(p-hk);o=sobre(o,FE*.8+LA*.35*sm(4.,-6.,(p-hk).y),cobre(abs(g-13.)-5.)*vg);o=vec4f(o.rgb+AM*ga(g,8.)*1.0*vg,o.a);}}
 // rastro de ar quente das rodas em queda
 for(var i=0;i<3;i++){let fi=f32(i);let s=rI(fi,t);if(s<.05||s>1.15){continue;}for(var k=1;k<6;k++){let dt=.020*f32(k);let c=rod(fi,t-dt);let v=p-c;let R=rR(fi);let r=length(v);if(r>R*1.6){continue;}o=vec4f(o.rgb+(LA*ga(r-R*.93,7.)*.34+LA*ga(r,R*.8)*.05)*(1.-f32(k)/6.),o.a);}}
 // rodas: a de cada tempo, com borrão do movimento
 for(var i=0;i<3;i++){let fi=f32(i);let s=rI(fi,t);if(s<0.||ju>=1.){continue;}let R=rR(fi)*(1.-ju)*elast(s*1.6);let ap=sm(0.,.06,s);let ve=sm(1.25,1.0,s);for(var g=2;g>=0;g--){let dt=f32(g)*.011;let c=ferro(p-rod(fi,t-dt),R,rA(fi,t-dt),1.+.9*puls(t,hT(fi),4.),t);let w=select(ve*(.42-.12*f32(g)),1.,g==0)*ap;o=vec4f(o.rgb*(1.-c.a*w)+c.rgb*w,1.-(1.-o.a)*(1.-c.a*w));}
  let v=p-rod(fi,t);let r=length(v);o=vec4f(o.rgb+((LA*cauda(max(r-R*.92,0.),26.)*.24*sm(R*.86,R*1.0,r)+AM*ga(r,R*.17)*.8+CL*ga(r,R*.075)*1.2)*sm(R*3.,R*1.2,r)+sol(v,R*.13,LA,t)*.30)*ap*(1.-ju),o.a);}
 // roda grande
 if(RG2>4.){let ve=sm(${IC+.1},${HI-.02},t)*step(t,${HI+.02});for(var g=2;g>=0;g--){if(g>0&&ve<=0.){continue;}let dt=f32(g)*.014;let c=ferro(p-hub(t-dt),RG2,gA(t-dt),1.+.5*sm(${JU},${IC},t)*step(t,${HI})+1.3*puls(t,${HI},1.5),t);let w=select(ve*.34,1.,g==0)*vg;o=vec4f(o.rgb*(1.-c.a*w)+c.rgb*w,1.-(1.-o.a)*(1.-c.a*w));}
  let v=p-hb;let r=length(v);let g=atan2(v.y,v.x);let ca=1.+.35*sm(${JU},${IC},t)*step(t,${HI})+.6*puls(t,${HI},1.8);o=vec4f(o.rgb+((LA*cauda(max(r-RG2*.92,0.),38.)*.20*sm(RG2*.86,RG2,r)*sm(RG2*2.6,RG2*1.2,r)+AM*ga(r,RG2*.13)*.65+CL*ga(r,RG2*.055)*1.3)*ca+sol(v,RG2*.10,LA,t)*.35*ca)*vg,o.a);
  // riscos de luz no aro quando ela acelera
  let im=sm(${JU+.05},${IC},t)*sm(${HI+.05},${HI},t);if(im>0.){let l=pow(ns(vec2f(g*7.-t*19.,floor(r*.12))),3.);o=vec4f(o.rgb+(AM*l*ga(r-RG2*1.08,11.)*.9+LA*l*ga(r-RG2*1.02,24.)*.45)*im,o.a);}}
 // o acorde: cinco cordas de luz esticadas até a roda, que vibram e estouram
 {let im=sm(${JU+.02},${JU+.30},t)*sm(${HI+.06},${HI},t);if(im>0.&&p.x<hb.x){for(var i=0;i<5;i++){let fi=f32(i);let x=(p.x-196.)/(hb.x-196.);if(x<0.){continue;}let y0=mix(350.+(fi-2.)*9.,hb.y+(fi-2.)*46.,x);let am=(6.+10.*sm(${JU},${IC},t))*sin(PI*x)*sin(t*(70.+13.*fi)+fi*2.)*sin(x*PI*(2.+fi));let d=p.y-y0-am;let pu=ga(fract(x*1.-t*1.7+fi*.2)-.5,.05);o=vec4f(o.rgb+(AM*ga(d,1.3)*.75+LA*cauda(d,6.)*.16+CL*ga(d,1.6)*pu*1.6)*im*sm(1.,.80,x)*sm(0.,.05,x),o.a);}}}
 // batidas
 for(var i=0;i<3;i++){let fi=f32(i);let T=hT(fi);for(var k=0;k<2;k++){let q=t-select(T-.36,T,k==1);if(q<0.||q>.8){continue;}let c=select(vec2f(590.+26.*(fi-1.),PISO-4.),vec2f(1090.,350.),k==1);let v=(p-c)*select(vec2f(1.,1.9),vec2f(1.),k==1);let r=length(v);let m=select(.75,1.,k==1);o=vec4f(o.rgb+(sol(p-c,30.*m*exp(-q*8.),LA,t)*sm(.6,.25,q)+(AM*aro(r-24.-300.*m*(1.-exp(-q*4.2)),3.)*.9+LA*ga(r-16.-240.*m*(1.-exp(-q*4.2)),12.)*.45)*exp(-q*4.5)+LA*ga(r,90.*m)*exp(-q*9.)*1.3),o.a);}}
 // queda final: luz, parede de fogo e aros no piso com a pauta gravada
 {let q=t-${HI};if(q>0.&&q<2.4){let b=vec2f(CB.x,PISO-8.);let v=p-b;let r=length(v);let g=atan2(v.y,v.x);let n=nv(uni(g)*.15+vec2f(r*.0008-q*.18,q*.06));let R=300.*(1.-exp(-q*4.6));let d=r-R*(.72+.52*n.r);let f=jan(0.,.03,.18,1.0,q);o=vec4f(o.rgb+f*(AM*ga(d,7.)*1.2+LA*(ga(d,30.)*.95+cauda(d,50.)*.18)+CL*ga(r,80.)*exp(-q*9.)*1.5+LA*ga(r,220.)*exp(-q*5.)*1.0),o.a);
   let w=vec2f(p.x-CB.x,(p.y-PISO-6.)*3.7);let l=length(w);let a=atan2(w.y,w.x);let fr=select(.35,1.,w.y>0.);for(var i=0;i<3;i++){let z=(q-.12*f32(i))/1.5;if(z<0.||z>1.){continue;}let RR=90.+(700.+90.*f32(i))*(1.-pow(1.-z,2.6));let y=(l-RR)/9.;if(abs(y)<4.){var li=0.;for(var k=-2;k<3;k++){li+=ga(y-f32(k)*1.0,.12);}let u0=a/TAU*(34.+8.*f32(i))+t*.8;let h=h1(floor(u0)*3.+f32(i));let no=sm(.55,.35,length(vec2f((fract(u0)-.5)*2.6,y-floor(h*5.)+2.)))*step(.45,h);o=vec4f(o.rgb+(AM*li*.62+CL*no*1.3+LA*exp(-y*y*.25)*.20)*(1.-z)*(1.-z)*1.5*fr*sm(-.0,.06,z),o.a);}}
   let z2=q*1.05;let RR=60.+900.*(1.-pow(1.-sat(z2),2.3));o=vec4f(o.rgb+jan(0.,.05,.25,1.,z2)*aro(length((p-vec2f(CB.x,430.))*vec2f(1.,1.1))-RR,3.)*.65*AM,o.a);}}
 return o;`,
parte:`
 // raios de calor na batida final
 if(i<384u){let ch=i/48u;let id=i%48u;let g=f32(ch);let q=t-${HI};let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let f=sm(0.,.04,q)*sm(.9,.15,q)*jan(0.,.1,.5,1.,l);let an=-PI*m.x;return raio(id,vec2f(CB.x,540.),vec2f(CB.x,540.)+vec2f(cos(an)*(180.+260.*m.y),sin(an)*(110.+200.*m.z)),s,.8,2.6,mix(LA,AM,m.z)*f*2.);}
 // faíscas dos quiques no piso
 if(i<1284u){let j=f32(i%3u);let q=t-hT(j)+.36-.02*a.x;let D=.45+.75*a.y;if(q<0.||q>D){return nada();}let an=-PI*(.06+.88*b.x);let sp=90.+760.*b.y*b.y;let v=vec2f(cos(an)*sp+70.,sin(an)*sp*.95);let k=(1.-exp(-q*1.8))/1.8;var o=vec2f(590.+26.*(j-1.),PISO-6.)+v*k+vec2f(0.,520.*q*q);var w=v*exp(-q*1.8)+vec2f(0.,1040.*q);if(o.y>PISO+30.*b.z){let ex=(o.y-PISO-30.*b.z)*.35;o.y=PISO+30.*b.z-ex;w.y=-w.y*.35;}return traco(o,o-w*.028,.7+1.5*b.z*b.z,mix(LA,CL,b.y*b.y)*sm(D,D*.25,q)*2.2);}
 // faíscas das batidas no alvo
 if(i<2184u){let j=f32(i%3u);let q=t-hT(j)-.02*a.x;let D=.35+.7*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(120.+760.*b.x*b.x)+vec2f(120.,-90.);let k=(1.-exp(-q*2.6))/2.6;let o=vec2f(1090.,350.)+v*k+vec2f(0.,430.*q*q);let w=v*exp(-q*2.6)+vec2f(0.,860.*q);return traco(o,o-w*.032,.7+1.6*b.y*b.y,mix(LA,CL,b.z*b.z)*sm(D,D*.25,q)*2.2);}
 // brasas arrancadas do aro enquanto giram
 if(i<2900u){let j=f32(i%3u);let L=.35+.35*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let c=floor(p0)*3.;let t0=t-q*L;let s=rI(j,t0);if(s<0.||t0>${JU-.2}){return nada();}let g=TAU*h1(n+c);let R=rR(j)*.98*(1.-junta(t0));let u0=uni(g);let ta=vec2f(-u0.y,u0.x)*-1.;let v=ta*(120.+260.*b.x)+u0*50.;let tt=q*L;let o=rod(j,t0)+u0*R+v*tt+vec2f(0.,300.*tt*tt);return traco(o,o-(v+vec2f(0.,600.*tt))*.03,.5+1.2*b.y*b.y,mix(LA,AM,b.z)*(1.-q)*1.8);}
 if(i<3500u){let L=.4+.45*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let c=floor(p0)*3.;let t0=t-q*L;if(t0<${JU-.1}||t0>${HI}){return nada();}let f=.35+1.*sm(${JU},${IC},t0);let g=TAU*h1(n+c);let u0=uni(g);let ta=vec2f(u0.y,-u0.x);let v=(ta*(220.+520.*b.x)+u0*90.)*f;let tt=q*L;let o=hub(t0)+u0*RG*.99+v*tt+vec2f(0.,260.*tt*tt);return traco(o,o-(v+vec2f(0.,520.*tt))*.032,.6+1.6*b.y*b.y,mix(LA,CL,b.z*b.z)*(1.-q)*1.9*f);}
 // linhas de queda
 if(i<3580u){let u0=sm(${IC+.05},${HI-.02},t)*step(t,${HI+.03});if(u0<=0.){return nada();}let x=CB.x+(b.x-.5)*430.;let y=hub(t).y-90.-330.*a.y;return traco(vec2f(x,y),vec2f(x,y-(60.+190.*b.y)*u0),.7+1.1*b.z,mix(LA,CL,a.z)*u0*1.1);}
 // fumaça: quiques, batidas e a queda
 if(i<3640u){let j=f32(i%3u);let q=t-hT(j)+.34-.05*a.x;let D=.9+.4*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*3.);return placa(vec2f(590.+(a.y-.5)*230.*k,PISO-8.-(18.+60.*b.y)*k),(16.+52.*k)*(.65+.7*b.z),(a.z-.5)*2.4,1.,vec3f(.20,.15,.14),3.,.60*sm(D,D*.3,q)*sm(0.,.05,q),1.+q*44.,2.2*exp(-q*5.));}
 if(i<3700u){let j=f32(i%3u);let q=t-hT(j)-.05*a.x;let D=.8+.4*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*3.);let an=n*2.4;return placa(vec2f(1090.,350.)+uni(an)*vec2f(110.,80.)*k*a.z-vec2f(0.,40.*q),(18.+56.*k)*(.65+.7*b.z),an,1.,vec3f(.13,.09,.085),3.,.55*sm(D,D*.3,q)*sm(0.,.05,q),1.+q*46.,2.6*exp(-q*4.5));}
 if(i<3790u){let q=t-${HI}-.14*a.x*a.x;let D=1.5+.8*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.2);let l=(a.y-.5)*2.;let o=vec2f(CB.x+l*(90.+430.*a.z)*k,PISO-14.-(30.+170.*b.y*(1.-.5*abs(l)))*k-26.*q);let z=1.-exp(-q*1.4);return placa(o,(40.+104.*z)*(.65+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.055,.033,.030),vec3f(.19,.12,.10),b.y),3.,.50*sm(D,D*.3,q)*sm(0.,.05,q),1.+q*24.,(.5+4.2*exp(-q*2.4))*(.3+.9*b.x));}
 // piso arrancado
 if(i<3870u){let q=t-${HI}-.02*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.8;let v=vec2f(sin(an)*(220.+620.*b.x),-cos(an)*(330.+620.*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=vec2f(CB.x+240.*(a.x-.5),PISO)+v*k+vec2f(0.,430.*q*q);if(o.y>715.){return nada();}return placa(o,(6.+36.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*9.,.72+.4*a.z,vec3f(.20,.11,.085),2.,1.,n,exp(-q*1.1)*1.0);}
 // chuva de faíscas da queda
 if(i<5100u){let q=t-${HI}-.05*a.x;let D=.6+1.5*a.y;if(q<0.||q>D){return nada();}let an=-PI*b.x;let sp=130.+1250.*b.y*b.y;let v=vec2f(cos(an)*sp,sin(an)*sp*.85-60.);let k=(1.-exp(-q*2.))/2.;var o=vec2f(CB.x+(a.z-.5)*200.,PISO-10.)+v*k+vec2f(0.,360.*q*q);var w=v*exp(-q*2.)+vec2f(0.,720.*q);let fl=PISO+60.*b.z;if(o.y>fl){o.y=fl-(o.y-fl)*.3;w.y=-w.y*.3;}return traco(o,o-w*.036,.7+1.9*b.z*b.z,mix(mix(LA,AM,a.z),CL,step(.82,b.z))*sm(D,D*.25,q)*2.2);}
 // brasas no ar
 let L=2.+1.6*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let c=floor(p0)*3.;if(t-q*L<.4){return nada();}let x=1280.*h1(n*1.7+c)+22.*sin(q*7.+n);let y=660.-620.*q*(.4+.7*b.x);let u0=vec2f(9.*cos(q*7.+n),-5.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.4*pow(b.x,3.),mix(LA,AM,b.y)*sin(PI*q)*sm(${FI-.1},${SO-.4},t)*(.35+.9*sm(${HI},${HI+.4},t))*(.6+1.1*b.z));`
})};
/* Eren · Tatakae: o pulso vermelho, a faísca que risca o céu e o raio dourado que racha tudo; as nuvens giram acesas, o vapor rasga em arcos e o rugido abre o chão. só o efeito */
FX.et=()=>{const FA=.95,RA=1.22,EX=2.30,RU=3.45,SO=5.9,FI=6.7;
return fxa({nome:"et",dur:FI,n:3700,rocha:1,fumo:1,pesado:[1.7,2.5,3.6],
camera:`let s=.35*(puls(t,.25,7.)+puls(t,.62,7.))+1.4*puls(t,${RA},3.2)+.38*sm(${RA},${RA+.1},t)*step(t,${EX})+1.9*puls(t,${EX},2.6)+.9*jan(${RU},${RU+.05},${RU+.5},${RU+1.0},t);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*8.*s,.05*sm(${RA},${EX},t)*sm(${EX+.6},${EX},t)+.04*puls(t,${EX},3.),260.);`,
clima:`let e=sm(.05,.4,t)*sm(${SO+.5},${SO-.5},t);let k=sm(${RA-.02},${RA+.05},t);let b=puls(t,.25,5.)+puls(t,.62,5.);return vec4f(mix(vec3f(.20+.40*b,.02,.025),vec3f(.40,.33,.045)*(1.+.25*sin(t*41.)*step(t,${EX})),k),.93*e);`,
onda:`let q=t-${EX};if(q>0.&&q<1.){return vec4f(EU,q*1100.,1.4*exp(-q*2.4));}let r=t-${RU};if(r>0.&&r<1.2){return vec4f(EU,fract(r*2.6)*900.,.9*(1.-fract(r*2.6))*sm(1.2,.6,r));}let z=t-${RA};if(z>0.&&z<.7){return vec4f(EU,z*1000.,exp(-z*4.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e,.8*puls(t,.25,6.)+.9*puls(t,.62,6.),1.-.95*sm(${RA},${RA+.04},t)*sm(4.9,4.2,t),0.);}if(i<3u){return vec4f(0.,0.,1.-.4*e,0.);}return vec4f(0.,0.,1.-.3*e,.05*puls(t,${EX},2.)+.05*jan(${RU},${RU+.1},${RU+.6},${RU+1.},t));`,
comum:`
const OU=vec3f(1.,.56,.045);const LA=vec3f(1.,.33,.02);const VD=vec3f(.42,.62,.04);const VM=vec3f(1.,.03,.02);const CL=vec3f(1.,.94,.70);
const PE=vec2f(190.,470.);`,
campo:`var o=vec4f(0.);let v=p-EU;let r=length(v);let a=atan2(v.y,v.x);
 // batidas vermelhas
 for(var i=0;i<2;i++){let q=t-array<f32,2>(.25,.62)[i];if(q>0.&&q<.7){let R=34.+330.*(1.-exp(-q*4.));let n=nv(uni(a)*.15+vec2f(q*.1,0.)).r;o=vec4f(o.rgb+(VM*ga(r-R*(.85+.3*n),14.)*1.3+VM*ga(r,120.)*.9*exp(-q*5.)+vec3f(1.,.4,.3)*ga(r-R*(.85+.3*n),3.)*.8)*exp(-q*4.5),o.a);}}
 // céu de nuvens douradas girando em volta da coluna, preso ao alto
 {let e=sm(${FA},${RA+.12},t)*sm(${SO},${SO-1.4},t);if(e>0.&&p.y<420.){let w=vec2f((p.x-190.)*.72,(p.y+70.)*2.5);let R=length(w);let g=atan2(w.y,w.x)+1.9/(1.+R*.0042)-t*.34;let q=uni(g)*(.20+R*.00052);let n=nv(q+vec2f(.31,.2));let n2=nv(q*2.3+vec2f(t*.02,.5));let d=n.r*.66+n2.r*.40;let su=nv(q+vec2f(.31,.2)+normalize(-w)*.012).r*.66+n2.r*.40;let lu=sat((d-su)*5.+.42);let cor=mix(vec3f(.020,.030,.004),vec3f(.66,.42,.030),sm(.32,.74,d)*lu)+OU*pow(lu,3.)*sm(.5,.8,d)*.75;let fo=exp(-R*.0021);let am=sm(420.,120.,p.y+40.*(n.g-.5))*e;let fl=1.+.35*sin(t*53.)*step(t,${EX})+1.6*puls(t,${EX},3.);o=sobre(o,(cor*(.20+1.5*fo)+OU*fo*fo*.5)*fl,am*.93);}}
 // faísca que risca o céu
 {let q=t-${FA};if(q>0.&&q<.30){let A=vec2f(760.,-30.);let B=vec2f(196.,330.);let L=length(B-A);o=vec4f(o.rgb+lanca(p,A,B,L*sm(.12,.30,q),L*sm(0.,.20,q),5.,3.,mix(OU,LA,.4),t)*1.1,o.a);}}
 // o raio: lanças grossas que trocam a cada instante, com a coluna por trás
 {let q=t-${RA};if(q>0.&&t<${EX+.5}){let f=sm(0.,.04,q)*sm(${EX+.45},${EX+.05},t);let x=p.x-190.;let n=nv(vec2f(x*.0040,p.y*.0009-t*2.1));let n2=nv(vec2f(x*.011,p.y*.0017-t*3.3));let w=(40.+34.*exp(-q*6.)+36.*sm(${EX-.4},${EX},t))*(1.+.12*sin(t*61.));let d=abs(x)*(1.+.5*(n.r-.5));let pe=sm(520.,470.,p.y);o=vec4f(o.rgb+((CL*ga(d,w*.42)*1.3+OU*(ga(d,w)*.95+cauda(d,w*1.4)*.36)+LA*ga(d,w*1.9)*.35)*(.45+.8*n.a)+CL*n2.b*n2.b*n2.b*ga(d,w*1.3)*.8)*pe*f,o.a);
   for(var i=0;i<5;i++){let fi=f32(i);let l=fract(t*3.1+fi*.2);let c=floor(t*3.1+fi*.2)+fi*7.;let h=h3(c*3.7+1.);let A=vec2f(190.+(h.x-.5)*760.,-40.);let B=select(vec2f(190.+(h.y-.5)*30.,350.),vec2f(190.+(h.y-.42)*620.,545.),i>2);let L=length(B-A);o=vec4f(o.rgb+lanca(p,A,B,L*sm(.40,.95,l),L*sm(0.,.10,l)*1.05,10.+9.*h.z,c*13.,mix(OU,LA,.35+.4*h.x),t)*sm(1.,.5,l)*f*1.05,o.a);}
   o=vec4f(o.rgb+sol(p-vec2f(190.,350.),(34.+10.*sin(t*47.))*f,OU,t)*f,o.a);}}
 // rachaduras de luz no piso
 if(p.y>470.&&t>${RA}){let w=vec2f((p.x-190.),(p.y-520.)*3.1);let R=length(w);let g=atan2(w.y,w.x);var f=0.;for(var i=0;i<9;i++){let fi=f32(i);let g0=fi*.698+.35*h1(fi*3.);let da=(fract((g-g0+.22*(ns(vec2f(R*.013,fi*7.))-.5)+.10*(ns(vec2f(R*.05,fi*3.))-.5))/TAU+.5)-.5)*TAU*R;f+=(ga(da,3.2)*1.3+cauda(da,13.)*.22)*sm(30.,80.,R);}let al=760.*(1.-exp(-max(t-${RA},0.)*3.))*(.55+.45*sm(${EX},${EX+.3},t));let k=sm(al,al*.6,R)*sm(${SO},${SO-1.8},t)*sm(470.,486.,p.y);o=vec4f(o.rgb+(OU*f*.85+CL*f*f*.16)*k,o.a+.12*k);}
 // a transformação: domo de ouro que se rasga
 {let q=t-${EX};if(q>0.&&q<2.){let n=nv(uni(a)*.14+vec2f(r*.0008-q*.18,q*.06));let R=310.*(1.-exp(-q*4.));let d=r-R*(.80+.42*n.r);let f=jan(0.,.03,.25,1.5,q);let n2=nv(v*.0020+vec2f(q*.1,q*.25));o=vec4f(o.rgb+f*(OU*(ga(d,28.)*.9+ga(d,6.)*1.5)+LA*cauda(d,50.)*.25+CL*ga(d+8.,2.)*.9+CL*ga(r,120.)*exp(-q*4.5)*2.6+OU*ga(r,230.)*exp(-q*3.)*1.3+LA*sm(0.,-120.,d)*n2.b*n2.b*.8),max(o.a,.3*f*sm(0.,-60.,d)));for(var i=0;i<3;i++){let z=(q-.09*f32(i))*1.05;let RR=50.+820.*(1.-pow(1.-sat(z),2.3));o=vec4f(o.rgb+jan(0.,.05,.3,1.,z)*aro(length(v*vec2f(1.,1.15))-RR,3.)*.75*select(OU,CL,i==1),o.a);}}}
 // rugido: frentes de pressão com fio de luz
 {let q=t-${RU};if(q>0.&&q<1.5){for(var i=0;i<7;i++){let z=(q-.11*f32(i))/.85;if(z<0.||z>1.){continue;}let R=70.+980.*pow(z,.85);let w=v*vec2f(1.,1.12);let d=length(w)-R-16.*(ns(vec2f(a*6.+f32(i)*3.,t*7.))-.5);let di=sm(-1.7,.2,-abs(a+.05));o=vec4f(o.rgb+(CL*ga(d,2.2)*.8+OU*(ga(d+7.,7.)*.30)+OU*pow(ns(vec2f(a*40.+f32(i)*9.,z*3.)),4.)*ga(d+26.,26.)*.55)*sin(PI*pow(z,.6))*di,o.a);}}}
 return o;`,
frente:`var c=vec3f(0.);
 // vapor branco em arcos finos, como no quadro final do vídeo
 if(t>${EX}&&t<${SO+.2}&&p.x<760.){for(var i=0;i<9;i++){let fi=f32(i);let L=.85+.4*h1(fi*3.);let k=(t-${EX}+fi*.31)/L;let c0=floor(k);if(t-fract(k)*L<${EX}){continue;}let q=fract(k);let h=h3(fi*5.1+c0*3.3);let ce=vec2f(190.+(h.x-.5)*240.,360.+(h.y-.5)*200.);let R=70.+190.*h.z;let v=(p-ce)*vec2f(1.,1.35);let r=length(v);if(abs(r-R)>40.){continue;}let g=atan2(v.y,v.x);let g0=h.x*TAU;let s=select(-1.,1.,h.y>.5);let da=fract((g-g0)*s/TAU);let hd=q*1.15;let u0=(hd-da)/.60;if(u0<0.||u0>1.){continue;}let w=4.6*pow(sin(PI*pow(u0,.55)),1.3)*(.6+.6*h.z);let n=nv(vec2f(g*.35,r*.004)+h.xy);let d=abs(r-R+22.*(n.r-.5))-w*(.6+.8*n.a);c+=(vec3f(.95,.93,.86)*sm(3.,-3.,d)*.70+CL*cauda(max(d,0.),5.)*.35)*(1.-u0)*sm(1.,.75,q)*sm(${SO},${SO-1.},t);}}
 return vec4f(c,0.);`,
parte:`
 if(i<960u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.1,.5,1.,l);let an=g*2.4+m.x*2.5;
  if(ch<12u){let f=jan(${RA},${RA+.05},${EX+.1},${EX+.6},t);let y=350.*m.y;return raio(id,vec2f(190.,y),vec2f(190.,y)+vec2f(select(-1.,1.,ch%2u==0u)*(120.+430.*m.x),(m.z-.35)*260.),s,.85,2.+2.6*m.z,mix(OU,LA,m.x*.7)*f*ci*2.1);}
  let f=jan(${EX},${EX+.05},${EX+1.2},${EX+2.6},t)*step(.35,m.z);return raio(id,EU+uni(an)*40.,EU+uni(an+.4)*(130.+260.*m.y),s,.9,2.3,mix(OU,LA,m.x)*f*ci*1.9);}
 // pontos brancos flutuando antes do raio
 if(i<1160u){let q=fract(t*(.25+.2*a.z)+a.x);let f=jan(.7,1.,${EX},${EX+1.},t)*sin(PI*q);let o=vec2f(1280.*b.x,60.+560.*b.y-90.*q)+8.*uni(t*2.+n);return traco(o,o+vec2f(1.,-2.),.8+1.5*a.y*a.y,CL*f*1.1);}
 if(i<1400u){let q=fract(t*(1.1+.8*a.z)+a.x);let f=jan(.55,.8,${RA-.05},${RA},t)*sin(PI*q);let an=n*2.4;let r=(1.-q)*(1.-q)*(110.+260.*b.x)+14.;let o=EU+uni(an)*r;return traco(o,o+uni(an+.3)*(3.+24.*b.y*(1.-q)),.6+1.1*b.z,mix(VM,LA,b.y)*f*1.7);}
 // pedras: a cratera e a explosão
 if(i<1500u){let T=select(${RA},${EX},a.x>.35);let q=t-T-.04*b.z;if(q<0.){return nada();}let an=(a.y-.38)*2.6;let v=vec2f(sin(an)*(180.+640.*b.x),-cos(an)*(380.+620.*b.y));let k=(1.-exp(-q*1.25))/1.25;let o=vec2f(190.+130.*(a.x-.5),555.)+v*k+vec2f(0.,370.*q*q);if(o.y>715.){return nada();}return placa(o,(7.+44.*b.z*b.z*b.z)*sm(3.,2.2,q),n+q*(a.z-.5)*9.,.72+.4*a.z,vec3f(.20,.16,.08),2.,1.,n,.55*exp(-q*1.2));}
 // vapor em golfadas
 if(i<1590u){let j=n-1500.;let q=t-${EX}-1.5*pow(a.x,1.3);let D=1.5+.7*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*1.9);let an=(a.y-.42)*2.3;let o=vec2f(190.,470.)+vec2f(sin(an)*(70.+330.*a.z)*k,-cos(an)*(90.+360.*b.y)*k-26.*q);let z=1.-exp(-q*1.2);return placa(o,(40.+112.*z)*(.65+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.20,.15,.07),vec3f(.62,.50,.30),b.y),3.,.50*sm(D,D*.3,q)*sm(0.,.08,q)*sm(${SO+.3},${SO-.5},t),1.+q*27.,1.1*exp(-q*3.));}
 if(i<2600u){let T=select(${RA},${EX},a.z>.4);let q=t-T-.05*a.x;let D=.6+1.3*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(130.+1150.*b.x*b.x);let k=(1.-exp(-q*2.3))/2.3;let o=EU+v*k+vec2f(0.,150.*q*q);return traco(o,o-v*.055*exp(-q*2.3)-vec2f(0.,3.),.7+1.8*b.y*b.y,select(select(OU,LA,b.z>.45),CL,b.z>.75)*sm(D,D*.25,q)*2.1);}
 // brasas que sobem até o fim
 let L=2.+1.6*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let c=floor(p0)*3.;if(t-q*L<${RA}){return nada();}let x=1000.*pow(h1(n*1.7+c),1.6)-40.+24.*sin(q*7.+n);let y=650.-600.*q*(.5+.6*b.x);let u0=vec2f(9.*cos(q*7.+n),-6.-11.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.4+b.z),.6+1.4*b.x*b.x,mix(LA,OU,b.y)*sin(PI*q)*sm(${FI-.1},${SO-.5},t)*(.7+1.2*b.z));`
})};
/* Eren · volta à forma humana: o corpo de titã se desfaz em jatos de vapor branco, sobem as últimas brasas e fica só o calor. só o efeito */
FX.ev=()=>{const VA=.35,SO=4.0,FI=4.8;
return fxa({nome:"ev",dur:FI,n:1500,fumo:1,pesado:[1.2,2.0],
camera:`let s=.8*puls(t,${VA},4.)+.16*jan(${VA},${VA+.1},1.8,2.6,t);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,.03*puls(t,${VA},3.),260.);`,
clima:`let e=sm(.05,.4,t)*sm(${SO+.5},${SO-.6},t);return vec4f(mix(vec3f(.26,.17,.09),vec3f(.20,.22,.21),sm(${VA},${VA+.6},t)),.86*e);`,
onda:`let q=t-${VA};if(q>0.&&q<.9){return vec4f(EU,q*900.,.9*exp(-q*3.));}return vec4f(0.);`,
MEST:`if(i==1u){return vec4f(.9*sm(2.4,3.0,t)*sm(${FI-.2},${SO},t),.5*puls(t,2.7,2.6),1.-.88*sm(${VA},${VA+.12},t)*sm(3.1,2.3,t),0.);}return vec4f(0.,0.,1.-.25*sm(.1,.5,t)*sm(${SO+.4},${SO-.4},t),0.);`,
comum:`const LA=vec3f(1.,.36,.05);const OU=vec3f(1.,.72,.26);const BC=vec3f(.90,.92,.90);const PE=vec2f(190.,418.);`,
campo:`var c=vec3f(0.);var al=0.;let v=p-PE;let r=length(v);
 // jatos: leque de vapor sob pressão, com estrias que correm para fora
 let f=sm(${VA},${VA+.14},t)*sm(3.4,2.1,t);if(f>0.&&r<620.){let g=atan2(v.x,-v.y);for(var i=0;i<9;i++){let fi=f32(i);let g0=(fi-4.)*.27+.06*sin(t*1.7+fi*2.)+.08*(h1(fi)-.5);let da=g-g0;if(abs(da)>.6||cos(da)<0.){continue;}let L=(330.+290.*h1(fi*3.1))*(1.-exp(-max(t-${VA}-.05*h1(fi*7.),0.)*5.));let x=r*cos(da);let y=r*sin(da);let k=x/L;if(k>1.15){continue;}let w=6.+(15.+34.*k)*(.7+.5*h1(fi*5.));let n=nv(vec2f(x*.0017-t*1.25+fi*.3,y*.0060/(.5+k)+fi*.21));let n2=nv(vec2f(x*.0040-t*2.4,y*.014+fi*.4));let e=1.-abs(y)/w;let d=e*1.1+(n.r-.5)*1.1+(n2.r-.5)*.6;let m=sm(.05,.62,d)*sm(0.,.05,k)*sm(1.12,.45,k+.3*(n.g-.5));let lu=.42+.75*n.a*sm(-.8,.9,y/w)+.25*n2.b;c=mix(c,BC*lu,m*.62*f);al=1.-(1.-al)*(1.-m*.62*f);}}
 // boca quente: rasgo aceso que esfria
 {let q=t-${VA};let k=exp(-max(q,0.)*1.4)*sm(0.,.25,t)*sm(${SO},2.4,t);let n=nv(v*.0040+vec2f(0.,t*.3));let ri=pow(1.-abs(nv(v*.0021+vec2f(.2,.6)).g*2.-1.),8.);c+=(LA*ga(r,58.)*1.0+OU*ga(r,24.)*1.2+LA*ri*ga(r,130.)*1.6)*k*(.7+.5*n.r);
  if(q>0.&&q<1.){c+=(OU*aro(length(v*vec2f(1.,1.1))-40.-560.*(1.-exp(-q*3.)),2.6)*.6+BC*ga(length(v*vec2f(1.,1.1))-20.-500.*(1.-exp(-q*3.)),1.3)*.6)*exp(-q*3.4);}}
 // respiro final em volta dele
 {let k=jan(2.5,3.0,${SO-.2},${SO+.4},t);let l=length(p-EU);c+=k*(vec3f(.55,.75,.62)*(ga(l-66.-5.*sin(t*3.),2.)*.5+cauda(l-66.,16.)*.12));}
 return vec4f(c,al);`,
parte:`
 if(i<150u){if(i%2u==1u){return nada();}let q=t-${VA}-2.1*pow(a.x,1.25);let D=1.5+.8*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.);let an=(a.y-.5)*2.5;let o=PE+vec2f(sin(an)*(60.+350.*a.z)*k,-cos(an)*(60.+400.*b.y)*k-46.*q+30.);let z=1.-exp(-q*1.25);return placa(o,(24.+96.*z)*(.6+.8*b.z),(a.z-.5)*2.6+q*.2,1.,mix(vec3f(.26,.27,.28),vec3f(.66,.68,.68),b.y),3.,.34*sm(D,D*.2,q)*sm(0.,.10,q),1.+q*26.,.9*exp(-q*3.4)*sm(1.5,.4,t));}
 // fiapos que escorrem no chão
 if(i<190u){let q=t-${VA}-.9*a.x;let D=1.9;if(q<0.||q>D){return nada();}let k=1.-exp(-q*1.5);let l=select(-1.,1.,a.y>.4);return placa(vec2f(190.+l*(60.+520.*b.x)*k,560.+40.*b.y-20.*k),(34.+70.*k)*(.6+.7*b.z),(a.z-.5)*2.,1.5,vec3f(.36,.37,.38),3.,.26*sm(D,D*.3,q)*sm(0.,.1,q),1.+q*24.,0.);}
 if(i<700u){let q=t-${VA}-.05*a.x;let D=.5+1.1*a.y;if(q<0.||q>D){return nada();}var u0=uni(n*2.4);u0.y=-abs(u0.y)*.9-.05;let v=u0*(120.+820.*b.x*b.x);let k=(1.-exp(-q*2.6))/2.6;let o=PE+v*k+vec2f(0.,120.*q*q);return traco(o,o-v*.05*exp(-q*2.6),.6+1.5*b.y*b.y,select(select(LA,OU,b.z>.45),BC*1.2,b.z>.75)*sm(D,D*.25,q)*1.9);}
 let L=1.5+1.3*a.z;let q=(t-${VA}-2.2*a.x)/L;if(q<0.||q>1.||b.z<.35){return nada();}let g=(b.x-.5)*2.3;let R=(60.+430.*b.y)*(1.-exp(-q*2.2));let o=PE+vec2f(sin(g)*R+16.*sin(q*9.+n),-cos(g)*R-60.*q);return traco(o,o+vec2f(6.*cos(q*9.+n),-8.),.6+1.6*pow(b.z,3.),mix(LA,OU,b.y)*sin(PI*q)*1.9);`
})};
/* Eren · Fúria Descontrolada: a pele racha em brasa, o rugido empurra a arena, a investida em chamas acerta o alvo e o fogo corre pelo chão até estourar em todos os outros. só o efeito */
FX.er=()=>{const IG=.35,RU=1.35,DA=2.35,HI=2.60,SO=5.9,FI=6.8,TA=[2.98,3.08,2.84,2.92],AL=[0,2,3,5],F=x=>x.toFixed(3);
return fxa({nome:"er",dur:FI,n:4300,rocha:1,fumo:1,pesado:[1.8,2.8,3.2],
camera:`let s=.5*puls(t,${IG},5.)+.75*jan(${RU},${RU+.05},${RU+.7},${RU+.95},t)+1.9*puls(t,${HI},2.8)+.7*puls(t,2.95,3.);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.045*jan(${IG},${RU},${DA},${HI},t)+.05*puls(t,${HI},3.),mix(230.,1000.,sm(${DA},${HI},t)*sm(4.4,3.,t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.24,.075,.03),vec3f(.34,.085,.022),sm(${HI},${HI+.3},t)),.93*e);`,
onda:`let q=t-${HI};if(q>0.&&q<1.){return vec4f(1086.,370.,q*1050.,1.4*exp(-q*2.6));}let r=t-${RU};if(r>0.&&r<.95){return vec4f(EU,fract(r*3.2)*880.,1.1*(1.-fract(r*3.2))*sm(.95,.5,r));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);let ru=jan(${RU},${RU+.1},${RU+.7},${RU+1.},t);if(i==1u){return vec4f(.3*e,.4*puls(t,${IG},6.),1.,.02*ru);}if(i==4u){return vec4f(.4*e,1.2*puls(t,${HI},4.),1.-.9*sm(${HI},${HI+.05},t)*sm(5.2,4.6,t),.05*ru+.25*puls(t,${HI},2.8));}let T=array<f32,6>(${F(TA[0])},99.,${F(TA[1])},${F(TA[2])},99.,${F(TA[3])})[i];return vec4f(0.,.9*puls(t,T,4.5),1.,.03*ru+.16*puls(t,T,3.4));`,
comum:`
const LA=vec3f(1.,.27,.025);const VM=vec3f(1.,.045,.012);const AM=vec3f(1.,.74,.20);const CL=vec3f(1.,.95,.76);const CI=vec3f(.14,.80,1.);
fn vai(t:f32)->f32{return pow(sat((t-${DA})/${(HI-DA).toFixed(3)}),1.6);}
fn cab(t:f32)->vec2f{return mix(vec2f(196.,350.),vec2f(1086.,362.),vai(t));}
fn ou(j:u32)->vec2f{return POS(array<u32,4>(${AL.map(x=>x+"u").join(",")})[j]);}
fn oT(j:u32)->f32{return array<f32,4>(${TA.map(F).join(",")})[j];}`,
campo:`var o=vec4f(0.);let v=p-EU;let r=length(v);let a=atan2(v.y,v.x);
 // corpo em brasa: placas escuras com lava nas frestas e fogo que sai delas
 {let f=sm(.15,${IG+.5},t)*sm(${DA+.06},${DA},t);if(f>0.&&abs(v.x)<230.){
  let fl=chama(vec2f(v.x,EU.y+78.-p.y),86.,250.*sm(${IG},${IG+.4},t)*(1.+.35*puls(t,${IG},4.)+.25*jan(${RU},${RU+.1},${RU+.7},${RU+.9},t))+1.,t,1.,VM*.9,LA*1.4,AM*1.6);o=sobre(o,fl.rgb/max(fl.a,.01)*.62,fl.a*f);
  if(r<150.){let n=nv(v*.0021+vec2f(.33,.71));let n2=nv(v*.0050+vec2f(.1,.4));let ri=pow(1.-abs(n.g*2.-1.),9.)+.8*pow(1.-abs(n2.r*2.-1.),12.);let bo=r-(74.+34.*(n2.g-.5));let m=sm(7.,-10.,bo)*f;let pu=.75+.35*sin(t*9.)+1.2*puls(t,${IG},4.)+.9*jan(${RU},${RU+.1},${RU+.7},${RU+.9},t);let ab=sm(.0,.4,f*1.3-r*.004);var c=vec3f(.030,.012,.010)*(.5+n2.a);c+=(LA*sm(.12,.55,ri)*1.5+AM*sm(.45,.95,ri)*1.8+VM*sm(.0,.3,ri)*.35)*pu*ab;o=sobre(o,c,m*.90);o=vec4f(o.rgb+LA*ga(bo,7.)*.7*f*pu,o.a);}}}
 // rugido: arcos de pressão em leque, borda de fogo e risco ciano
 {let q=t-${RU};if(q>0.&&q<1.35){let co=p-vec2f(214.,344.);let rr=length(co*vec2f(1.,1.18));let g=atan2(co.y*1.18,co.x);let le=sm(1.05,.55,abs(g));for(var i=0;i<8;i++){let z=(q-.095*f32(i))/.72;if(z<0.||z>1.){continue;}let R=50.+1050.*pow(z,.9);let n=nv(vec2f(g*.30+f32(i)*.21,z*.25)).r;let d=rr-R-26.*(n-.5);let k=sin(PI*pow(z,.55))*le;o=vec4f(o.rgb+(CL*ga(d,2.6)*1.0+AM*ga(d+6.,6.)*.7+LA*ga(d+22.,20.)*.55*(.4+n)+CI*ga(d-9.,1.6)*.75+LA*pow(ns(vec2f(g*46.+f32(i)*7.,z*2.)),4.)*ga(d+44.,40.)*.9)*k,o.a);}
   let l=pow(ns(vec2f(g*24.,rr*.004-t*9.)),4.);o=vec4f(o.rgb+(AM*l*.8+CL*ga(rr,34.)*1.5+LA*cauda(rr,60.)*.4)*le*sm(.95,.6,q)*sm(620.,60.,rr),o.a);}}
 // investida: cometa de fogo
 {let k=vai(t);if(t>${DA}&&t<${HI+.42}){let h=cab(t);let x=h.x-p.x;let y=p.y-h.y;let L=max(h.x-190.,1.);let u0=x/L;let f=sm(${HI+.42},${HI+.04},t);if(x>-70.&&u0<1.05&&abs(y)<190.){let w=mix(74.,14.,sat(u0))*sm(-70.,20.,x);let n=nv(vec2f(p.x*.0016+t*2.6,y*.0065));let n2=nv(vec2f(p.x*.0038+t*4.3,y*.015));let e=1.-abs(y)/w+(n.r-.5)*1.15+(n2.r-.5)*.6;let m=sm(0.,.2,e)*sm(1.05,.8,u0);let c=mix(mix(VM*1.1,LA*1.6,sm(.05,.4,e)),AM*1.8,sm(.4,.85,e))+CL*sm(.85,1.35,e)*1.3;o=sobre(o,c,m*.9*f);o=vec4f(o.rgb+LA*cauda(max(abs(y)-w,0.),26.)*.35*f*sm(1.05,.7,u0),o.a);}o=vec4f(o.rgb+sol(p-h,30.*f*step(k,.995),AM,t)*.8,o.a);}}
 // garras: três rasgos de fogo no alvo
 {let q=t-${HI-.02};if(q>0.&&q<.55){for(var i=0;i<3;i++){let w=gira(p-vec2f(1086.,362.)-vec2f((f32(i)-1.)*46.,(f32(i)-1.)*-12.),-.95);let L=190.;let k=(w.x/L+1.)*.5;if(k<0.||k>1.){continue;}let yy=w.y+18.*sin(PI*k);let W=9.*pow(sin(PI*k),.7);let ap=sm(0.,.1,q*1.0-k*.09);o=vec4f(o.rgb+(CL*sm(W+1.,W-2.,abs(yy))*1.6+LA*cauda(max(abs(yy)-W,0.),7.)*1.1)*ap*sm(.55,.12,q),o.a);}}}
 // explosão no alvo
 {let q=t-${HI};if(q>0.&&q<2.){let w=p-vec2f(1086.,372.);let l=length(w);let g=atan2(w.y,w.x);let n=nv(uni(g)*.14+vec2f(l*.0008-q*.17,q*.06));let R=235.*(1.-exp(-q*4.6));let d=l-R*(.80+.46*n.r);let f=jan(0.,.03,.2,1.2,q);o=vec4f(o.rgb+f*(AM*ga(d,7.)*1.4+LA*(ga(d,26.)*1.1+cauda(d,48.)*.2)+CL*ga(d+8.,2.)*.8+CL*ga(l,96.)*exp(-q*6.)*2.4+AM*ga(l,170.)*exp(-q*4.)*1.4),max(o.a,.35*f*sm(0.,-60.,d)));for(var i=0;i<2;i++){let z=(q-.1*f32(i))*1.1;let RR=40.+700.*(1.-pow(1.-sat(z),2.3));o=vec4f(o.rgb+jan(0.,.05,.25,1.,z)*aro(length(w*vec2f(1.2,1.))-RR,2.8)*.7*select(LA*1.2,AM,i==1),o.a);}}}
 // piso: lava que corre pelas rachaduras a partir do alvo
 if(p.y>466.&&t>${HI}){let w=vec2f(p.x-1086.,(p.y-540.)*3.);let R=length(w);let al=1500.*(1.-exp(-(t-${HI})*2.4));let g=atan2(w.y,w.x);var f=0.;for(var i=0;i<11;i++){let fi=f32(i);let g0=fi*.571+.3*h1(fi*3.);let da=(fract((g-g0+.20*(ns(vec2f(R*.010,fi*7.))-.5)+.09*(ns(vec2f(R*.042,fi*3.))-.5))/TAU+.5)-.5)*TAU*R;f+=(ga(da,4.)*1.4+cauda(da,16.)*.25)*sm(30.,90.,R);}let n=nv(vec2f(p.x*.0011,(p.y-430.)*.0034)+vec2f(0.,-t*.02));let po=pow(1.-abs(n.g*2.-1.),7.);let k=sm(al,al*.75,R)*sm(${SO+.2},${SO-1.6},t)*sm(466.,526.,p.y);let pu=.8+.3*sin(t*5.+p.x*.013);o=vec4f(o.rgb*(1.-.15*k)+(LA*f*.95+AM*f*f*.18+LA*po*.75+VM*.10)*k*pu,o.a+.18*k);let fr=ga(R-al,60.)*exp(-(t-${HI})*1.6);o=vec4f(o.rgb+(AM*.8+LA)*fr*.6*sm(466.,526.,p.y),o.a);}
 // colunas de fogo em cada um dos outros, e fogo baixo no alvo
 for(var j=0u;j<4u;j++){let q=t-oT(j);if(q<0.||q>2.3){continue;}let c=ou(j);let w=p-c;if(abs(w.x)>170.){continue;}let f=sm(2.2,1.2,q);let H=(215.+90.*exp(-q*3.))*sm(0.,.12,q)*sm(2.3,.9,q)+1.;let fl=chama(vec2f(w.x,c.y+54.-p.y),60.+24.*exp(-q*4.),H,t,f32(j)*1.7+2.,VM,LA*1.45,AM*1.6);o=sobre(o,fl.rgb/max(fl.a,.01)*.60,fl.a*f*.95);let l=length(w);let R=20.+120.*(1.-exp(-q*5.));o=vec4f(o.rgb+(sol(w,24.*exp(-q*7.),AM,t)*sm(.6,.2,q)*sm(168.,70.,abs(w.x))+(LA*ga(l-R,8.)+AM*ga(l-R,2.4))*exp(-q*4.)),o.a);}
 {let q=t-${HI}-.1;if(q>0.&&q<3.){let w=p-vec2f(1086.,560.);let fl=chama(vec2f(w.x,-w.y),150.,170.*sm(0.,.3,q)*sm(3.,1.4,q)+1.,t,7.,VM,LA*1.4,AM*1.5);o=sobre(o,fl.rgb/max(fl.a,.01)*.55,fl.a*sm(2.9,1.8,q)*.9);}}
 return o;`,
parte:`
 if(i<672u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.1,.5,1.,l);let an=g*2.4+m.x*2.5;
  if(ch<6u){let f=jan(${IG},${IG+.3},${DA-.05},${DA},t);return raio(id,EU+uni(an)*50.,EU+uni(an+.4)*(90.+110.*m.y),s,.85,1.7,mix(LA,AM,m.z)*f*ci*1.8);}
  let q=t-${HI};let f=sm(0.,.04,q)*sm(1.,.2,q);return raio(id,vec2f(1086.,372.),vec2f(1086.,372.)+uni(an)*(140.+230.*m.y),s,.85,2.6,mix(LA,AM,m.z)*f*ci*2.);}
 // brasas que saltam do corpo
 if(i<1200u){let L=.6+.7*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let c=floor(p0)*3.;let t1_=t-q*L;if(t1_<${IG}||t1_>${DA}){return nada();}let g=(h1(n+c)-.5)*2.6;let v=vec2f(sin(g)*(90.+230.*b.x),-cos(g)*(120.+340.*b.y));let s=q*L;let o=EU+vec2f((h1(n*3.+c)-.5)*110.,(h1(n*7.+c)-.5)*110.)+v*s*(1.-.3*s)+vec2f(14.*sin(s*13.+n),60.*s*s);return traco(o,o-v*.035,.6+1.4*b.z*b.z,mix(LA,AM,b.y)*sin(PI*q)*1.8);}
 // ar arrastado pelo rugido
 if(i<1800u){let q=t-${RU}-.75*a.x;let D=.5+.3*a.y;if(q<0.||q>D){return nada();}let g=(b.x-.5)*1.9;let R=60.+1300.*q*(.7+.5*b.y);let U=vec2f(cos(g),sin(g)*.8);let o=vec2f(214.,344.)+U*R;return traco(o,o-U*(18.+80.*b.z*b.z),.6+1.2*b.y*b.y,select(select(LA,AM,b.z>.5),CI,a.z>.82)*sin(PI*q/D)*1.4);}
 // rastro da investida
 if(i<2300u){let e=a.x;let T=${DA}+${(HI-DA).toFixed(3)}*pow(e,.625);let q=t-T;let D=.4+.8*a.y;if(q<0.||q>D){return nada();}let o0=mix(vec2f(196.,350.),vec2f(1086.,362.),e);let v=vec2f(-60.+320.*b.x,(b.y-.5)*330.-60.);let k=(1.-exp(-q*3.))/3.;let o=o0+vec2f(0.,(b.z-.5)*70.)+v*k+vec2f(0.,-40.*q);return traco(o,o+vec2f(14.,0.)*exp(-q*3.)+v*.02,.7+1.6*b.z*b.z,mix(LA,AM,b.y)*sm(D,D*.2,q)*1.9);}
 // fumaça e fogo rolando no alvo
 if(i<2370u){let q=t-${HI}-.12*a.x*a.x;let D=1.5+.7*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.);let an=(a.y-.5)*3.2;let o=vec2f(1086.,470.)+vec2f(sin(an)*(50.+270.*a.z)*k,-cos(an)*(70.+300.*b.y)*k-40.*q);let z=1.-exp(-q*1.3);return placa(o,(50.+110.*z)*(.65+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.07,.040,.035),vec3f(.20,.12,.10),b.y),3.,.88*sm(D,D*.35,q)*sm(0.,.05,q),1.+q*25.,(.8+6.*exp(-q*1.8))*(.35+.9*b.x));}
 // fumaça pequena nos outros
 if(i<2450u){let j=i%4u;let q=t-oT(j)-.4*a.x;let D=1.1+.4*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.4);let o=ou(j)+vec2f((a.y-.5)*110.*k,20.-(50.+90.*b.y)*k-30.*q);return placa(o,(18.+44.*k)*(.65+.7*b.z),(a.z-.5)*2.4,1.,vec3f(.13,.08,.07),3.,.70*sm(D,D*.3,q)*sm(0.,.06,q),1.+q*36.,3.2*exp(-q*2.6));}
 if(i<2510u){let q=t-${HI}-.03*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.6;let v=vec2f(sin(an)*(200.+560.*b.x),-cos(an)*(380.+560.*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=vec2f(1086.+90.*(a.x-.5),560.)+v*k+vec2f(0.,390.*q*q);if(o.y>712.){return nada();}return placa(o,(6.+36.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*9.,.74+.4*a.z,vec3f(.17,.10,.075),2.,1.,n,exp(-q*1.0)*1.1);}
 if(i<3300u){let q=t-${HI}-.05*a.x;let D=.5+1.2*a.y;if(q<0.||q>D){return nada();}var u0=uni(n*2.4);u0.y=u0.y*.85-.2;let v=u0*(130.+1050.*b.x*b.x);let k=(1.-exp(-q*2.4))/2.4;let o=vec2f(1086.,372.)+v*k+vec2f(0.,170.*q*q);return traco(o,o-v*.055*exp(-q*2.4),.7+1.7*b.y*b.y,select(select(LA,AM,a.z>.4),CL,b.z>.75)*sm(D,D*.25,q)*2.1);}
 if(i<3800u){let j=i%4u;let q=t-oT(j)-.05*a.x;let D=.4+.6*a.y;if(q<0.||q>D){return nada();}var u0=uni(n*2.4);u0.y=u0.y*.8-.4;let v=u0*(90.+470.*b.x*b.x);let k=(1.-exp(-q*3.))/3.;let o=ou(j)+v*k+vec2f(0.,180.*q*q);return traco(o,o-v*.05*exp(-q*3.),.6+1.3*b.y*b.y,select(LA,AM,b.z>.5)*sm(D,D*.25,q)*2.);}
 let L=1.8+1.5*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let c=floor(p0)*3.;if(t-q*L<${HI}||b.x<.3){return nada();}let x=1280.*h1(n*1.7+c)+22.*sin(q*7.+n);let y=650.-560.*q*(.4+.7*b.x);let u0=vec2f(9.*cos(q*7.+n),-6.-11.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.4+b.z),.6+1.4*pow(b.x,3.),mix(LA,AM,b.y)*sin(PI*q)*sm(${FI-.1},${SO-.5},t)*(.7+1.2*b.z));`
})};
/* Mini Vegeta · Super Galick Gun!: a aura de pontas amarelas joga os debuffs fora, a esfera branca cresce na mão e o cone roxo, com a espiral em volta, empurra até varrer tudo em ondas. só o efeito */
FX.mv=()=>{const AU=.20,PU=.92,CA=1.35,TI=2.72,CH=3.08,BO=4.22,SO=6.2,FI=7.0;
return fxa({nome:"mv",dur:FI,n:4300,rocha:1,pesado:[2.5,3.6,4.5],
camera:`let s=.6*puls(t,${AU},5.)+.7*puls(t,${PU},5.)+.35*sm(${CA+.4},${TI},t)*step(t,${TI})+1.2*puls(t,${TI},5.)+.55*jan(${CH},${CH+.1},${BO},${BO+.1},t)+1.7*puls(t,${BO},2.8);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.055*sm(${CA},${TI-.05},t)*sm(${TI+.4},${TI},t)+.06*sm(${CH},${BO},t)*sm(${BO+.6},${BO},t)+.04*puls(t,${BO},3.),mix(210.,1000.,sm(${TI},${CH+.3},t)));`,
clima:`let e=sm(.05,.4,t)*sm(${SO+.5},${SO-.5},t);let k=sm(${CA-.1},${CA+.5},t);return vec4f(mix(vec3f(.30,.36,.07),vec3f(.20,.09,.50),k),.92*e);`,
onda:`let q=t-${BO};if(q>0.&&q<1.1){return vec4f(1060.,380.,q*1050.,1.3*exp(-q*2.4));}let r=t-${PU};if(r>0.&&r<.7){return vec4f(EU,r*900.,.8*exp(-r*4.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.4,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e,.7*puls(t,${AU},6.)+.8*puls(t,${PU},5.),1.,0.);}if(i==4u){let h=jan(${CH},${CH+.05},${BO},${BO+.1},t);return vec4f(.4*e,.35*h+1.2*puls(t,${BO},4.),1.-.92*sm(${BO},${BO+.05},t)*sm(5.9,5.3,t),.06*h+.2*puls(t,${BO},3.));}return vec4f(0.,0.,1.-.45*e*sm(${CA},${CA+.4},t),0.);`,
comum:`
const AM=vec3f(1.,.80,.05);const AC=vec3f(1.,.52,.02);const RX=vec3f(.33,.055,1.);const MG=vec3f(1.,.13,.86);const LI=vec3f(.80,.62,1.);const AZ=vec3f(.35,.75,1.);
const MA=vec2f(262.,338.);
fn cab(t:f32)->f32{return 262.+(1012.-262.)*sm(${TI},${CH},t)+40.*sm(${CH},${BO},t)+620.*sm(${BO-.04},${BO+.28},t);}
fn larg(x:f32,t:f32)->f32{let k=(x-262.);return (13.+.036*k)*(1.+.05*sin(t*43.)+.05*sin(x*.02-t*37.))*sm(${BO+1.0},${BO+.45},t);}
fn bR(t:f32)->f32{return 6.+80.*pow(sm(${CA},${TI-.06},t),1.5)+4.*sin(t*51.);}`,
campo:`var c=vec3f(0.);var al=0.;
 // aura de pontas: bola amarela com dentes retos, como no vídeo
 {let f=sm(${AU},${AU+.12},t)*sm(${CA+.55},${CA+.1},t);if(f>0.){let v=(p-EU)/vec2f(1.,1.04);let r=length(v);if(r<330.){let a=atan2(v.y,v.x);let N=15.;let u0=(a/TAU+.5)*N+.25*sin(t*3.);let i=floor(u0);let k=abs(fract(u0)-.5)*2.;let fl=floor(t*14.);let h=.72+.42*h1(i+fl*.0)+.20*h1(i*7.+fl*3.);let pu=1.+.35*puls(t,${AU},6.)+.40*puls(t,${PU},4.);let R=(82.+58.*h*(1.-pow(k,.85)))*pu*sm(${AU-.05},${AU+.12},t);let d=(r-R)*.72;let n=nv(uni(a)*.14+vec2f(r*.0011-t*.75,t*.3));
   let m=sm(1.5,-1.5,d);c+=f*(m*(AC*.20+AM*(.16+.55*sm(40.,122.,r)*(.55+.75*n.r))+AM*n.b*n.b*.7)+(AM*1.5+BR*.5)*ga(d+2.,3.4)+AM*cauda(max(d,0.),22.)*.42);al=max(al,m*.20*f);let ar=r-66.*pu;c+=f*AM*ga(ar,3.)*.5;}
  // linhas de velocidade
  let l=ns(vec2f(p.y*.11,floor(t*18.)*7.));let l2=ns(vec2f(p.x*.0035+t*7.,p.y*.11));c+=f*vec3f(.75,1.,.30)*step(.80,l)*sm(.45,.9,l2)*.35*sm(1280.,300.,p.x);}}
 // descarga que limpa os debuffs
 {let q=t-${PU};if(q>0.&&q<.9){let r=length(p-EU);let R=60.+700.*(1.-exp(-q*3.2));c+=(AM*aro(r-R,4.)*1.1+BR*ga(r-R,2.)*.7+AC*ga(r-R+26.,14.)*.45)*sm(.9,.15,q);}}
 // carga: esfera na mão, raios de luz e anéis que se fecham
 {let f=sm(${CA},${CA+.12},t)*sm(${TI+.14},${TI},t);if(f>0.){let v=p-MA;let r=length(v);let a=atan2(v.y,v.x);let g=sm(${CA},${TI-.06},t);c+=bola(v,bR(t),t,RX*1.1+MG*.25,RX)*f;
   for(var i=0;i<9;i++){let fi=f32(i);let an=fi*.698+t*(.5+.12*(fi%3.))*select(-1.,1.,i%2==0)+h1(fi)*.8;let x=dot(v,uni(an));let y=abs(dot(v,uni(an+1.5708)));let W=2.+x*.030*(.5+h1(fi*3.));let L=(160.+470.*h1(fi*5.))*g;c+=f*(LI*1.1+RX*.6)*sm(W+2.,W-2.,y)*sm(6.,60.,x)*sm(L,L*.25,x)*(.35+.65*h1(floor(t*20.)+fi*9.));}
   for(var i=0;i<4;i++){let fi=f32(i);let h=fract(t*1.15+fi*.25);let o=gira(v,fi*1.7+t*.9)*vec2f(1.+.9*(fi%2.),1.);let R=40.+(300.+20.*fi)*(1.-h)*(1.-h);c+=f*g*jan(0.,.25,.8,1.,h)*(aro(length(o)-R,1.8)*.7)*select(RX*1.5,MG,i%2==1);}
   c+=sol(v,(16.+18.*g)*f,LI,t)*f;let q=t-${TI-.10};c*=1.-.45*ga(q,.04);}}
 // o cone: corpo branco, borda roxa, espiral real em volta
 if(t>${TI}&&t<${BO+1.05}){let x=p.x;let y=p.y-mix(338.,356.,sat((x-262.)/760.));let h=cab(t);let w=larg(x,t);let fi=sm(${BO+1.},${BO+.35},t);let tl=mix(200.,1500.,sm(${BO+.30},${BO+1.0},t));let ma=sm(6.,-24.,x-h+y*y*.004)*sm(-18.,20.,x-262.+4.)*sm(-60.,60.,x-tl)*step(.5,w);
  if(ma>0.&&abs(y)<w*5.+60.){c+=feixe(x,y,w,t,1.,RX*1.35+MG*.22,RX*.75)*ma*.92;
   let ap=sm(0.,120.,x-262.)*sm(-4.,70.,h-x);let R=w*1.75+26.;let f=x*.0165-t*15.;for(var s=0;s<3;s++){let fs=f32(s);let e=espira(x,y,R*(1.-.14*fs)*ap,f+fs*2.094,.0165,select(select(9.,5.2,s==1),2.6,s==2)*(.7+w*.012),select(select(RX*1.3,MG*1.15,s==1),AZ,s==2));c=c*(1.-.80*e.a*ma)+e.rgb*ma;}
   for(var i=0;i<4;i++){let k=fract(t*1.35+f32(i)*.25);let x0=262.+k*(h-262.);let W0=larg(x0,t)*2.6+42.;let d=length(vec2f((x-x0)*3.4,y))-W0;c+=ma*(LI*ga(d,2.2)*.75+RX*ga(d+7.,4.)*.55)*jan(0.,.15,.75,1.,k);}}
  c+=sol(p-MA,34.*sm(${TI-.02},${TI+.06},t)*sm(${BO+.6},${BO+.2},t),LI,t)*.9;
  // cabeça do cone empurrando o alvo
  let hh=jan(${TI+.03},${TI+.1},${BO},${BO+.12},t);if(hh>0.){let v=p-vec2f(h-10.,356.);let R=36.+16.*sm(${CH},${BO},t)+5.*sin(t*57.);c+=bola(v,R,t,MG*.7+RX*.8,RX)*hh*.95;let tn=jan(${CH},${CH+.1},${BO},${BO+.08},t);if(tn>0.){let y1=v.y;let cr=y1*y1*.0032+.10*abs(y1)*(ns(vec2f(y1*.07,t*23.))-.5);for(var i=0;i<3;i++){let of1=f32(i)*24.+16.*fract(t*3.+f32(i)*.33);c+=tn*(MG*ga(v.x-R*.6+cr-of1,4.2)*1.0+BR*ga(v.x-R*.6+cr-of1+3.,1.6)*.7)*ga(y1,170.-30.*f32(i))*(1.-.25*f32(i));}}}}
 // a varrida: esfera de luz com miolo de flor, aros e as ondas roxas no chão
 {let q=t-${BO};if(q>0.&&q<2.1){let v=p-vec2f(1060.,366.);let r=length(v);let a=atan2(v.y,v.x);let n=nv(uni(a)*.13+vec2f(r*.0008-q*.17,q*.07));let R=255.*(1.-exp(-q*4.2))*(1.-.12*sm(.6,1.6,q));let f=jan(0.,.04,.35,1.7,q);let d=r-R*(.84+.36*n.r);let n2=nv(v*.0021+vec2f(q*.12,-q*.1));
   c+=f*(mix(RX*1.2,MG,sm(-.3,.6,sin(3.*a+q*5.+n.a*4.)))*(ga(d,30.)*.85+ga(d,6.)*1.5)+BR*ga(d+7.,2.)*.8+(MG*.45+RX*.7)*sm(0.,-150.,d)*(.25+1.3*n2.b*n2.b)*sm(1.5,.5,q)+BR*ga(r,R*.34)*exp(-q*3.6)*2.4+(LI*.8+MG*.5)*ga(r,R*.62)*exp(-q*2.6)*1.2);al=max(al,.45*f*sm(0.,-60.,d));
   for(var i=0;i<4;i++){let k=(q-.10*f32(i))*1.05;let RR=40.+720.*(1.-pow(1.-sat(k),2.3));let o=length(v*vec2f(1.18,1.));c+=jan(0.,.06,.3,1.,k)*(aro(o-RR,3.)*.75+ga(o-RR+22.,1.4)*.5)*select(MG,LI,i%2==0);}}
  // ondas: três fileiras de cristas que correm para fora
  let z=t-${BO-.02};if(z>0.&&z<1.75&&p.y>400.){for(var i=0;i<4;i++){let fi=f32(i);let y0=498.+fi*52.;let am=(40.+17.*fi)*sm(0.,.25,z)*sm(1.65,.75,z);let x=p.x-1060.;let ax=abs(x);let fr=1500.*(1.-exp(-z*1.8));let env=sm(fr,fr*.72,ax);let ph=ax*(.0135-.0012*fi)-z*8.+fi*2.1;let k=fract(ph/TAU);let k2=fract(ph*.51+fi*.37);let k3=fract(ph*1.43+.2);let n3=nv(vec2f(ax*.0017-z*.35+fi*.3,p.y*.0042));let cr=pow(k,1.5)*sm(1.,.86,k)+.36*k2*sm(1.,.80,k2)+.15*k3*sm(1.,.7,k3);let top=y0-am*env*(cr*1.25+.45*(n3.r-.3))+am*.35;let d=p.y-top;let de=sm(-1.5,2.,d)*sm(96.,14.,d)*env*sm(0.,.15,z)*sm(1.7,1.05,z);
   let ri=pow(1.-abs(fract(d*.052+n3.g*1.6+k*.8)*2.-1.),7.);let cc=mix(vec3f(.30,.05,.80),vec3f(.055,.006,.20),sm(0.,46.,d))+MG*ri*.45+LI*pow(n3.b,4.)*sm(40.,2.,d)*.9;c=c*(1.-de*.85)+cc*de;c+=(LI*1.3+MG*.35)*ga(d-1.,1.9)*env*sm(1.6,.9,z)*sm(0.,.12,z)+MG*ga(d-3.,8.)*env*.35*sm(1.6,.9,z);al=max(al,de*.85);}}}
 return vec4f(c,al);`,
parte:`
 if(i<960u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.3+g*.37);let s=g*41.+floor(t*6.3+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.1,.5,1.,l);let an=g*2.4+m.x*2.5;
  if(ch<4u){let f=jan(${AU+.1},${AU+.3},${CA},${CA+.3},t);return raio(id,EU+uni(an)*40.,EU+uni(an+.5)*(110.+70.*m.y),s,.9,1.9,AZ*f*ci*1.9);}
  if(ch<11u){let k=sm(${CA},${TI},t);let f=jan(${CA+.1},${CA+.5},${TI},${TI+.12},t);return raio(id,MA+uni(an)*bR(t)*.9,MA+uni(an+.35)*(bR(t)+50.+250.*m.y*k),s,.8,1.2+1.6*m.z,select(LI,MG,m.z>.66)*f*ci*1.9);}
  if(ch<16u){let f=jan(${TI+.1},${TI+.25},${BO+.1},${BO+.5},t);let h=cab(t);let x=300.+(h-330.)*m.x;let w=larg(x,t);let sd=select(-1.,1.,m.z>.5);return raio(id,vec2f(x,350.+sd*w),vec2f(min(x+130.+160.*m.y,h+40.),350.+sd*(w*1.7+60.*m.y)),s,.7,1.6,select(LI,MG,m.y>.5)*f*ci*1.8);}
  let q=t-${BO};let f=sm(0.,.05,q)*sm(1.4,.3,q);return raio(id,vec2f(1060.,366.)+uni(an)*60.,vec2f(1060.,366.)+uni(an+.2)*(180.+240.*m.y),s,.8,3.,select(LI,MG,m.z>.5)*f*ci*2.);}
 // debuffs: cristais escuros grudados nele, arrancados pela descarga
 if(i<968u){let j=n-960.;let q=t-${PU};let ap=sm(.15,.35,t);let g=j*.785+.3;let r0=62.+4.*sin(t*33.+j);let k=select(0.,(1.-exp(-q*2.6)),q>0.);let o=EU+uni(g)*(r0+(300.+90.*a.x)*k)+vec2f(0.,70.*max(q,0.)*max(q,0.));let f=ap*sm(1.0,.45,q);if(f<=0.){return nada();}return placa(o,18.*(.8+.4*a.y),g+k*7.*(a.z-.5),.78,mix(vec3f(.75,.05,.95),AM,sm(0.,.3,q)),10.,f,j,sm(0.,.8,q));}
 if(i<1300u){let q=t-${PU}-.03*a.x;let D=.4+.8*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(160.+760.*b.x*b.x);let k=(1.-exp(-q*2.8))/2.8;let o=EU+v*k;return traco(o,o-v*.05*exp(-q*2.8),.7+1.5*b.y*b.y,select(AM,mix(RX,MG,b.z),a.z>.72)*sm(D,D*.25,q)*1.9);}
 // luz sugada para a esfera
 if(i<2000u){let q=fract(t*(.75+.8*a.z)+a.x);let f=jan(${CA},${CA+.4},${TI-.08},${TI+.02},t)*sin(PI*q);let an=n*2.4+q*.9;let r=(1.-q)*(1.-q)*(150.+420.*b.x)+bR(t)*.9;let o=MA+uni(an)*r;return traco(o,o+uni(an+.25)*(3.+40.*b.y*b.y*(1.-q)),.5+1.4*b.z*b.z,select(select(RX*1.4,LI,b.z>.6),MG,a.y>.7)*f*1.8);}
 // riscos em volta do cone
 if(i<2900u){if(a.x*7.%1.<.45){return nada();}let q=fract(t*(1.2+1.3*a.z)+a.x);let h=cab(t);let x=270.+(h-270.)*q;let f=jan(${TI+.05},${TI+.2},${BO+.25},${BO+.7},t)*sin(PI*q);let w=larg(x,t);let g=n*2.4+x*.013-t*12.;let R=w*1.5+30.+90.*b.x*b.x;let o=vec2f(x,350.+sin(g)*R);let L=12.+80.*b.y*b.y;return traco(o,o-vec2f(L,cos(g)*R*.013*L),.5+1.2*b.z*b.z,select(select(RX*1.4,LI,b.z>.65),MG,a.y>.65)*f*(.7+.5*cos(g))*1.15);}
 // fagulhas da pressão no alvo
 if(i<3400u){let q=fract(t*(1.5+1.2*a.z)+a.x);let f=jan(${CH},${CH+.1},${BO},${BO+.1},t)*(1.-q);let g=b.x*2.-1.;let v=vec2f(-90.+230.*(1.-abs(g))*b.y,g*330.);let o=vec2f(cab(t)+14.,356.)+v*(1.-(1.-q)*(1.-q))*.75+vec2f(0.,60.*q*q);return traco(o,o-v*.10*(1.-q),.6+1.4*b.z*b.z,select(select(MG,LI,a.y>.55),AZ,b.z>.8)*f*2.2);}
 // pedras e estilhaços da varrida
 if(i<3450u){let q=t-${BO}-.03*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.7;let v=vec2f(sin(an)*(200.+560.*b.x),-cos(an)*(380.+520.*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=vec2f(1060.+100.*(a.x-.5),560.)+v*k+vec2f(0.,390.*q*q);if(o.y>710.){return nada();}return placa(o,(6.+30.*b.z*b.z*b.z)*sm(2.4,1.8,q),n+q*(a.z-.5)*9.,.75+.4*a.z,vec3f(.17,.12,.26),2.,1.,n,0.);}
 let q=t-${BO}-.05*a.x;let D=.6+1.3*a.y;if(q<0.||q>D){return nada();}var u0=uni(n*2.4);u0.y=u0.y*.85-.15;let v=u0*(140.+1050.*b.x*b.x);let k=(1.-exp(-q*2.3))/2.3;let o=vec2f(1060.,366.)+v*k+vec2f(0.,120.*q*q);return traco(o,o-v*.055*exp(-q*2.3),.7+1.8*b.y*b.y,select(select(RX*1.5,MG,a.z>.45),LI,b.z>.72)*sm(D,D*.25,q)*2.1);`,
desenho:`if(k.x<10.5){let d=max(abs(q.x)*.9+abs(q.y)*.55,abs(q.y))-.82;let m=sm(.03,-.03,d);let cr=abs(q.x*.7+q.y*.25-.08*sin(q.y*7.));let f=ga(d+.05,.07);let n=nv(q*.10+vec2f(k.z*.17,.3)).r;let di=sm(k.w*1.2-.12,k.w*1.2+.05,n);return vec4f((vec3f(.035,.004,.045)*(1.+2.*sm(0.,.5,q.x-q.y*.3))+c*(f*1.6+ga(cr,.05)*.8+.10)+c*ga(n-k.w*1.2,.05)*2.*step(.02,k.w))*m*di,m*di)*k.y;}`
})};
/* Annie · Grito da Titã Fêmea!: o ar é sugado, o grito sai em paredes de pressão, os aliados respondem com três golpes e o último endurece: cristal brota do alvo e estoura. só o efeito */
FX.an=()=>{const IN=.15,GR=1.10,FG=2.45,RS=1.75,LA=[2.42,2.66,2.90],HT=[2.86,3.14,3.42],CZ=3.42,QB=4.92,SO=6.3,FI=7.1,F=x=>x.toFixed(3);
return fxa({nome:"an",dur:FI,n:5300,rocha:1,fumo:1,pesado:[1.6,3.5,5.0],
camera:`var s=.75*jan(${GR-.02},${GR+.05},${FG-.4},${FG},t)*(.6+.4*sin(t*31.))+1.5*puls(t,${CZ},3.2)+1.3*puls(t,${QB},3.6)${HT.slice(0,2).map(h=>`+.7*puls(t,${F(h)},6.)`).join("")};return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.035*puls(t,${GR},3.)+.05*puls(t,${CZ},3.),mix(200.,1040.,sm(${GR+.4},${CZ},t)));`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);let c=sm(${CZ-.1},${CZ+.3},t);return vec4f(mix(mix(vec3f(.13,.115,.045),vec3f(.24,.160,.050),sm(${IN},${GR+.1},t)),vec3f(.050,.13,.23),c)*(1.+.5*puls(t,${GR},2.5)+.5*puls(t,${QB},3.)),.95*e);`,
onda:`let g=t-${GR};if(g>0.&&t<${FG}){let h=fract(g/.27);return vec4f(EU+vec2f(20.,0.),40.+h*420.+floor(0.)*1.,1.0*sin(PI*h));}let q=t-${CZ};if(q>0.&&q<.8){return vec4f(MIRA,q*950.,1.4*exp(-q*3.));}let r=t-${QB};if(r>0.&&r<.8){return vec4f(MIRA,r*950.,1.2*exp(-r*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i<3u){let k=f32(i);let T=${RS}+.12*k;return vec4f(e*select(sm(T,T+.2,t),1.,i==1u),.7*puls(t,T,4.)+select(0.,.7*puls(t,${GR},4.),i==1u),1.,select(0.,.06*jan(${GR},${GR+.05},${FG-.2},${FG},t)*sin(t*70.),i==1u));}if(i==4u){let f=puls(t,${CZ},4.)+puls(t,${QB},4.);return vec4f(.4*e,.6*f${HT.slice(0,2).map(h=>`+.7*puls(t,${F(h)},6.)`).join("")},1.-.55*sm(${CZ},${CZ+.1},t)*sm(${QB+.1},${QB},t),.16*f+.03*jan(${GR+.3},${GR+.5},${FG},${FG+.2},t)*sin(t*60.));}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const OU=vec3f(1.,.66,.17);const CL=vec3f(1.,.94,.74);const LJ=vec3f(1.,.30,.045);const GE=vec3f(.16,.60,1.);const CI=vec3f(.55,.92,1.);const AF=vec3f(.030,.12,.34);
const PISO=560.;
fn grito(t:f32)->f32{return jan(${GR-.02},${GR+.05},${FG-.45},${FG},t);}
fn cor3(j:u32)->vec3f{return array<vec3f,3>(vec3f(.40,.72,1.),vec3f(.16,.60,1.),vec3f(1.,.34,.06))[j];}
fn lT(j:u32)->f32{return array<f32,3>(${LA.map(F).join(",")})[array<u32,3>(0u,2u,1u)[j]];}
fn hT(j:u32)->f32{return array<f32,3>(${HT.map(F).join(",")})[array<u32,3>(0u,2u,1u)[j]];}
// caminho do golpe de cada aliado
fn golpe(j:u32,k:f32)->vec2f{let A=POS(j)+vec2f(50.,0.);let s=f32(j)-1.;let B=MIRA+vec2f(-16.,s*10.);let M=vec2f(640.,350.+s*330.);let u0=1.-k;let q=k*k*(1.4-.4*k);let v=1.-q;return v*v*A+2.*v*q*M+q*q*B;}
fn gk(j:u32,t:f32)->f32{return sat((t-lT(j))/(hT(j)-lT(j)));}
// cristal: prisma com ponta. q.x ao longo, y de lado. xyz = luz da face, w = distância
fn prisma(q:vec2f,L:f32,W:f32,sd:f32,t:f32)->vec4f{let k=q.x/L;let co=.70+.12*h1(sd);let w=W*(.72+.28*sm(0.,.4,k))*min(1.,(1.-k)/(1.-co));let d=max(abs(q.y)-w,max(-q.x,(k-1.)*L));let y=q.y/max(W,1.);
 let c1=-.28+.22*(h1(sd*3.)-.5);let c2=.34+.24*(h1(sd*5.)-.5);var lu=.30;lu=mix(lu,1.05,step(c1,y));lu=mix(lu,.55,step(c2,y));let ap=step(co,k);let y2=y/max((1.-k)/(1.-co),.05);lu=mix(lu,select(select(.45,1.35,y2>c1),.8,y2>c2),ap);
 let n=nv(vec2f(q.x*.004+sd,q.y*.010)+.0);let n2=nv(vec2f(q.x*.010+sd*.3,q.y*.018+sd));let tr=pow(1.-abs(n.g*2.-1.),9.);let ar=ga((y-c1)*W,1.1)+ga((y-c2)*W,1.1)+ga(q.x-co*L,1.2)*.8;
 let br=ga(fract(k*.6-t*.55+h1(sd*9.))-.5,.035);return vec4f(lu*(.70+.6*n2.r),ar+ga(d+1.5,1.4)*1.3,tr*.9+br*1.2,d);}`,
campo:`var o=vec4f(0.);let g=grito(t);let v=p-EU;let r=length(v);let a=atan2(v.y,v.x);
 // luz da floresta: feixes dourados de cima e poeira acesa
 {let f=sm(${IN},${GR},t)*sm(${CZ+.3},${CZ-.3},t);if(f>0.){let x=p.x+p.y*.55;let n=ns(vec2f(x*.011+t*.10,2.));let n2=ns(vec2f(x*.029-t*.16,7.));let fx=pow(n*.6+n2*.4,3.2);let nu=nv(vec2f(p.x*.0008-t*.05,p.y*.0016));o=vec4f((OU*fx*.85*sm(620.,60.,p.y)+OU*pow(nu.r,3.)*.16)*f,.0);}}
 // inspiração: ar que entra em espiral
 {let f=jan(${IN},${IN+.3},${GR-.12},${GR-.02},t);if(f>0.&&r<700.){let u0=r/200.;let z=nv(uni(a)*.14*(1.+.3*u0)+vec2f(t*.35,t*.2));let e=sin(4.*a-u0*3.4-t*15.+1.8*z.r);let e3=sin(17.*a-u0*9.-t*24.+5.*z.r);let li=pow(sat(e),3.)*pow(sat(e3),6.)*(.3+z.b)+pow(sat(sin(9.*a-u0*5.6-t*19.-3.*z.g)),16.)*z.a*.6;o=vec4f(o.rgb+(CL*li*.8+OU*q2(sat(e))*.07)*sm(520.,60.,r)*sm(20.,70.,r)*f*f,o.a);o=vec4f(o.rgb+sol(v,18.*f*f,OU,t)*f,o.a);let R=60.+260.*fract(-t*2.2);o=vec4f(o.rgb+aro(r-R,1.4)*OU*f*.5*sm(320.,120.,R),o.a);}}
 // o grito: paredes de pressão em leque, com riscos de vento e a borda que dobra a luz
 if(g>0.){let ab=sm(2.0,.95,abs(a));let q=t-${GR};
  for(var i=0;i<7;i++){let fi=f32(i);let e=q-fi*.19;if(e<0.){continue;}let z=e/1.15;if(z>1.){continue;}let n=nv(vec2f(a*.45+fi*.37,z*.5+fi*.2));let D=30.+1240.*z*(1.-.22*z)+(n.r-.5)*46.*(.3+z);let d=r-D;let w=5.+13.*z;let f=jan(0.,.05,.35,1.,z)*mix(.22,1.,ab);
   o=vec4f(o.rgb+f*(CL*ga(d,1.6+2.*z)*1.3+OU*ga(d+w,w*.8)*.42+OU*cauda(d,w*2.2)*.14*step(d,0.)+CL*ga(d+w*1.9,1.2)*.45*n.b+OU*pow(n.b,3.)*sm(-w*7.,0.,d)*step(d,0.)*.42),max(o.a,.14*f*sm(-60.,0.,d)*step(d,0.)));}
  let n=nv(vec2f(a*1.15,r*.00065-t*1.35));let n2=nv(vec2f(a*3.1+.3,r*.0010-t*2.1));let li=pow(1.-abs(n2.b*2.-1.),6.)*n.r;let ri=pow(n2.r,5.)*1.5;o=vec4f(o.rgb+g*ab*(CL*(li*.75+ri*.55)+OU*pow(n.g,2.5)*.30)*sm(30.,150.,r)*sm(1250.,350.,r),max(o.a,.10*g*ab));
  o=vec4f(o.rgb+sol(v,(20.+7.*sin(t*63.))*g,OU,t)*g+CL*ga(length(v*vec2f(1.,1.2))-38.-6.*sin(t*70.),3.)*g*.9,o.a);
  // sulco no chão
  if(p.y>PISO-20.){let oP=o;let nn=nv(vec2f(p.x*.0016-t*.9,p.y*.018));o=vec4f(o.rgb+OU*pow(nn.r,3.)*.5*g*sm(PISO-20.,PISO+30.,p.y)*sm(1280.,300.,p.x),o.a);o=mix(oP,o,sm(PISO-20.,PISO-20.+48.,p.y));}}
 // resposta: cada aliado acende
 for(var j=0u;j<3u;j++){let T=${RS}+.12*f32(j);let q=t-T;if(q<0.||t>lT(j)+.12){continue;}let w=p-POS(j);let l=length(w);if(l>230.){continue;}let c=cor3(j);let f=sm(0.,.2,q)*sm(lT(j)+.12,lT(j),t);let e=sat(q/(lT(j)-T));let n=nv(uni(atan2(w.y,w.x)+t*2.)*.17+vec2f(l*.002+t*.2,f32(j)*.3));o=vec4f(o.rgb+f*(sol(w,14.*e,c,t)+(mix(c,CL,.4)*ga(l-58.,2.2)*1.1+c*cauda(l-58.,8.)*.55*n.r*1.6)+aro(l-58.-120.*(1.-fract(q*2.3))*(1.-fract(q*2.3)),1.4)*c*.6),o.a);}
 // golpes a caminho do alvo
 for(var j=0u;j<3u;j++){let k=gk(j,t);let kc=sm(hT(j)-.02,hT(j)+.30,t);if(k<=0.||kc>=1.){continue;}let c=cor3(j);var dm=1e4;var km=0.;var sg=0.;let k0=max(k-.55,0.)+(1.-max(k-.55,0.))*kc;var pa=golpe(j,k0);for(var i=1;i<=12;i++){let kk=mix(k0,k,f32(i)/12.);let pb=golpe(j,kk);let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let dv=p-pa-e*x;let d=length(dv);if(d<dm){dm=d;km=(f32(i)-1.+x)/12.;sg=dv.x*e.y-dv.y*e.x;}pa=pb;}
  let W=select(9.,17.,j==1u);let n=nv(vec2f(km*1.1-t*2.6,f32(j)*.3+sign(sg)*dm*.004));let w=W*pow(km,1.3)*(.7+.7*n.r);let d=dm-w;let f=1.-kc;o=vec4f(o.rgb+f*(mix(c,CL,.62)*sm(1.,-w,d)*1.4+c*(ga(d,3.+w*.25)*1.1+cauda(max(d,0.),12.)*.55)*km+mix(c,CL,.4)*pow(n.b,4.)*ga(d-9.,7.)*km*1.2),max(o.a,sm(1.,-w,d)*.6*f));
  if(k<1.){o=vec4f(o.rgb+sol(p-golpe(j,k),select(17.,25.,j==1u),c,t),o.a);}}
 // lâminas no primeiro impacto, bola quente no segundo
 for(var i=0;i<2;i++){let T=select(${F(HT[0])},${F(HT[1])},i==1);let c=select(cor3(0u),cor3(2u),i==1);let q=t-T;if(q<0.||q>.7){continue;}let w=p-MIRA;let l=length(w);
  if(i==0){for(var k=0;k<3;k++){let fk=f32(k);let e=gira(w,-(-.75+.72*fk));let z=q-.05*fk;if(z<0.){continue;}let L=210.;let x=e.x/L;let y=e.y-26.*(1.-x*x)*(fk-1.);let ww=7.*sm(1.,.0,abs(x))*sm(.34,.02,z);let m=sm(1.5,-1.5,abs(y)-ww)*step(abs(x),1.);o=vec4f(o.rgb+(CL*m*1.6+c*cauda(max(abs(y)-ww,0.),7.)*sm(1.,.3,abs(x))*sm(.36,.0,z)*.9),o.a);}}
  o=vec4f(o.rgb+(sol(w,26.*exp(-q*7.),c,t)*sm(.6,.2,q)+(mix(c,CL,.4)*aro(l-26.-260.*(1.-exp(-q*4.5)),2.6)+c*ga(l-20.-200.*(1.-exp(-q*4.5)),14.)*.5)*exp(-q*4.)),o.a);}
 // gelo que corre pelo piso
 let cz=t-${CZ};if(cz>0.){let sai=sm(${SO+.1},${SO-1.0},t);
  if(p.y>PISO-40.){let oP=o;let w=vec2f(p.x-MIRA.x,(p.y-PISO-14.)*3.6);let L=length(w);let n=nv(vec2f(p.x*.0011,p.y*.0040)+.2);let n2=nv(vec2f(p.x*.0021,p.y*.0074)+(n.rg-.5)*.18);let D=560.*(1.-exp(-cz*3.2));let fr=sm(D*(.55+.65*n.r)+10.,D*(.55+.65*n.r)-40.,L);let ve=pow(1.-abs(n2.g*2.-1.),12.)+.6*pow(1.-abs(n2.r*2.-1.),14.);o=vec4f(o.rgb*(1.-.4*fr*sai)+(GE*(.10+.35*n2.r*n.g)+CI*ve*.65+CI*ga(L-D*(.55+.65*n.r),14.)*1.1*exp(-cz*1.6))*fr*sai,max(o.a,.45*fr*sai));o=mix(oP,o,sm(PISO-40.,PISO-40.+48.,p.y));}
  // cristais: cada um cresce num estalo; trincam e somem no estouro
  let nas=1.-step(${QB},t);if(nas>0.){let b=MIRA+vec2f(0.,30.);let w=p-b;let l=length(w);o=vec4f(o.rgb+(GE*cauda(l,120.)*.26+CI*ga(l,70.)*.6*exp(-cz*3.))*sm(0.,.1,cz),o.a);
   for(var i=0;i<17;i++){let fi=f32(i);let h=h3(fi*2.7+1.);let tr=i<8;let u0=(fract(fi*.618)-.5)*2.;let an=-PI*.5+u0*select(1.25,1.75,tr)+.12*(h.x-.5);let L0=select(165.+105.*h.y-50.*abs(u0),205.+110.*h.y-70.*abs(u0),tr);let z=cz-.018*fi*select(1.4,.6,tr);if(z<0.){continue;}let L=L0*(1.-exp(-z*16.)*cos(z*26.));let W=(12.+17.*h.z)*select(1.25,1.,tr);let B=vec2f(MIRA.x+u0*88.,select(PISO+34.-14.*abs(u0),PISO+4.,tr));let q=gira(p-B,-an);if(q.x<-14.||q.x>L+16.||abs(q.y)>W+18.){continue;}let s=prisma(q,L,W,fi*1.7+.3,t);let m=sm(.9,-.9,s.w);let pr=select(1.,.62,tr);
    let ap=sm(${QB-.55},${QB},t);let fn2=nv(q*.012+fi*.3);let tc=pow(1.-abs(fn2.g*2.-1.),16.)*ap*2.2;let kx=sat(q.x/L);var c=mix(AF*.55,GE*.62,pow(sat(s.x*.80),1.7))*(.35+.65*s.x)*pr*mix(1.25,.70,kx)+GE*s.y*.52*pr+CI*(s.z*.26+pow(sat(s.x*.86),7.)*.55)*pr+CI*pow(kx,6.)*.35*s.x;c+=mix(CI,CL,.6)*tc;o=sobre(o,c*(1.+.35*ap),m*.95);o=vec4f(o.rgb+GE*cauda(max(s.w,0.),4.)*.20*(1.-m)*pr,o.a);}}}
 // estouro do cristal
 {let q=t-${QB};if(q>0.&&q<1.4){let w=p-MIRA;let l=length(w);let n=nv(uni(atan2(w.y,w.x))*.2+vec2f(l*.001-q*.2,.2));o=vec4f(o.rgb+sol(w,36.*exp(-q*7.),GE,t)*sm(.7,.2,q)+(CI*aro(l-60.-620.*(1.-exp(-q*3.)),3.)*.9+GE*ga(l-(50.+430.*(1.-exp(-q*3.4)))*(.8+.4*n.r),24.)*.6)*exp(-q*3.)+GE*ga(l,190.)*exp(-q*5.)*1.1,o.a);let f=length(w*vec2f(1.,1.)-vec2f(0.,PISO-350.))*0.;let e=length((p-vec2f(MIRA.x,PISO+6.))*vec2f(1.,3.6))-70.-720.*(1.-exp(-q*2.4));o=vec4f(o.rgb+CI*(ga(e,3.)+.4*ga(e,16.))*exp(-q*2.6)+f,o.a);}}
 return o;`,
parte:`
 // estática fina dos golpes
 if(i<576u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);if(ch<6u){let j=ch%3u;let T=${RS}+.12*f32(j);let f=sm(T,T+.2,t)*sm(lT(j)+.1,lT(j),t);let an=TAU*m.x;return raio(id,POS(j)+uni(an)*52.,POS(j)+uni(an+.5)*(90.+70.*m.y),s,.9,1.6,cor3(j)*f*ci*2.);}
  let q=t-select(${CZ},${QB},ch>8u);let f=sm(0.,.03,q)*sm(.7,.15,q);let an=TAU*m.x;return raio(id,MIRA+uni(an)*30.,MIRA+uni(an)*(170.+200.*m.y),s,.85,2.6,mix(GE,CI,m.z)*f*2.1);}
 // ar puxado para o grito
 if(i<1150u){let q=fract(t*(.9+.9*a.z)+a.x);let f=jan(${IN},${IN+.35},${GR-.1},${GR},t)*sin(PI*q);let an=n*2.4-q*1.1;let r=(1.-q)*(1.-q)*(230.+640.*b.x)+18.;let o=EU+uni(an)*r*vec2f(1.,.8);return traco(o,o+uni(an-.25)*(6.+42.*(1.-q)*b.y),.5+1.1*b.z*b.z,mix(OU,CL,b.y)*f*1.6);}
 // vento do grito: riscos compridos em leque
 if(i<2100u){let L=.34+.34*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;let g=grito(t0);if(g<=.05){return nada();}let an=(h1(n+s)-.5)*2.3;let r=30.+1180.*q*(.6+.6*b.x);let o=EU+uni(an+.05*sin(q*9.+n))*r;return traco(o,o-uni(an)*(20.+110.*b.y)*(.3+q),.5+1.2*b.z*b.z,mix(OU,CL,b.y)*sin(PI*q)*1.35);}
 // folhas, pó e pedriscos arrastados
 if(i<2230u){let L=.9+.8*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${GR}||t0>${FG}){return nada();}let an=(h1(n+s)-.45)*1.5;let r=60.+1250.*q*(.5+.6*b.x);let o=EU+vec2f(0.,60.)+vec2f(cos(an),sin(an)*.55)*r+vec2f(0.,34.*sin(q*9.+n)-30.*q);if(b.y>.45){return placa(o,(5.+7.*b.z)*sm(0.,.1,q)*sm(1.,.8,q),n+q*14.,.5+.4*sin(q*20.+n),mix(vec3f(.34,.30,.05),vec3f(.58,.32,.05),b.z),5.,.95,1.,0.);}return placa(o+vec2f(0.,90.),(3.+13.*b.z*b.z)*sm(0.,.1,q)*sm(1.,.8,q),n+q*9.,.75,vec3f(.23,.18,.10),2.,1.,n,.0);}
 if(i<2290u){let q=t-${GR}-.9*a.x;let D=1.0+.5*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.);return placa(vec2f(230.+(120.+720.*a.y)*k,PISO+14.-(10.+90.*b.y)*k),(26.+66.*k)*(.65+.7*b.z),(a.z-.5)*2.4,1.,vec3f(.30,.24,.13),3.,.36*sm(D,D*.3,q)*sm(0.,.1,q),1.+q*32.,.5);}
 // rastro dos golpes
 if(i<2750u){let j=i%3u;let q0=a.x;let T=lT(j)+(hT(j)-lT(j))*q0;let q=t-T;let D=.25+.5*a.y;if(q<0.||q>D){return nada();}let o=golpe(j,q0)+(b.xy-.5)*22.;let d=golpe(j,min(q0+.03,1.))-golpe(j,q0);let v=(b.zx-.5)*150.;return traco(o+v*q+vec2f(0.,130.*q*q),o+v*q-d*.6,.5+1.5*b.z*b.z,mix(cor3(j),CL,b.y*b.y)*sm(D,D*.2,q)*2.);}
 // faíscas dos dois primeiros golpes
 if(i<3250u){let h=i%2u;let q=t-select(${F(HT[0])},${F(HT[1])},h==1u)-.02*a.x;let D=.35+.6*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(110.+760.*b.x*b.x)+vec2f(110.,-60.);let k=(1.-exp(-q*2.6))/2.6;let o=MIRA+v*k+vec2f(0.,320.*q*q);let w=v*exp(-q*2.6)+vec2f(0.,640.*q);return traco(o,o-w*.035,.6+1.6*b.y*b.y,mix(cor3(h*2u),CL,b.z*b.z)*sm(D,D*.25,q)*2.1);}
 // cristal nascendo: lascas e pó de gelo
 if(i<3700u){let q=t-${CZ}-.05*a.x;let D=.5+.9*a.y;if(q<0.||q>D){return nada();}let an=-PI*b.x;let v=uni(an)*(120.+860.*b.y*b.y);let k=(1.-exp(-q*2.4))/2.4;let o=vec2f(MIRA.x+130.*(a.z-.5),PISO-60.)+v*k+vec2f(0.,320.*q*q);let w=v*exp(-q*2.4)+vec2f(0.,640.*q);return traco(o,o-w*.035,.6+1.5*b.z*b.z,mix(GE,CI,b.z)*sm(D,D*.25,q)*2.);}
 if(i<3730u){let q=t-${CZ}-.08*a.x;let D=1.+.5*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.4);let s=select(-1.,1.,a.y>.5);return placa(vec2f(MIRA.x+s*(40.+260.*a.z)*k,PISO+8.-(10.+60.*b.y)*k),(24.+60.*k)*(.65+.7*b.z),(a.z-.5)*2.4,1.,vec3f(.16,.26,.36),3.,.42*sm(D,D*.3,q)*sm(0.,.08,q),1.+q*34.,0.);}
 // brilhos nas pontas
 if(i<3760u){let q=fract(t*1.1+a.x);let f=jan(${CZ+.3},${CZ+.5},${QB-.1},${QB},t);let an=-PI*(.12+.76*b.x);return placa(vec2f(MIRA.x,PISO-40.)+uni(an)*(120.+190.*b.y),(16.+22.*b.z)*sin(PI*q)*f,0.,1.,CI*1.3,4.,0.,0.,0.);}
 // estouro: cacos facetados e pó
 if(i<3960u){let q=t-${QB}-.03*a.x;let D=.9+.8*a.y;if(q<0.||q>D){return nada();}let an=-PI*.5+(a.z-.5)*4.6;let v=uni(an)*(170.+780.*b.x);let k=(1.-exp(-q*1.7))/1.7;let o=vec2f(MIRA.x+150.*(b.y-.5),PISO-60.-200.*b.z)+v*k+vec2f(0.,390.*q*q);if(o.y>718.){return nada();}return placa(o,(6.+27.*b.z*b.z)*sm(D,D*.6,q),n+q*(a.x-.5)*16.,.34+.34*b.x,mix(GE,CI,.35*b.y),10.,1.,b.y,t*4.+n);}
 if(i<4900u){let q=t-${QB}-.04*a.x;let D=.6+1.3*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(110.+980.*b.x*b.x);let k=(1.-exp(-q*2.3))/2.3;let o=MIRA+vec2f(0.,60.)+uni(n*2.4)*60.*b.z+v*k+vec2f(0.,150.*q*q);let w=v*exp(-q*2.3)+vec2f(0.,300.*q);return traco(o,o-w*.04,.6+1.5*b.y*b.y,select(mix(GE,CI,b.z),OU,a.z>.86)*sm(D,D*.25,q)*2.1);}
 let L=2.2+1.7*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let s=floor(p0)*3.;let x=1280.*h1(n*1.7+s)+30.*sin(q*7.+n)+260.*grito(t)*q;let y=690.-650.*q*(.4+.7*b.x);let k=sm(${CZ},${CZ+.4},t);let u0=vec2f(9.*cos(q*7.+n)+30.*grito(t),-5.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.4*pow(b.x,3.),mix(mix(OU,CL,b.y),mix(GE,CI,b.y),k)*sin(PI*q)*sm(${FI-.1},${SO-.3},t)*sm(.1,.7,t)*(.5+1.*b.z));`,
desenho:`if(k.x<10.5){let d=max(abs(q.x)*.86+abs(q.y)*.5-.80,max(-q.y-.86+.3*q.x,q.y-.9-.25*q.x));let m=sm(.05,-.05,d);let f1=step(q.x*.8+q.y*.25,.08);let f2=step(.18,q.y-q.x*.5);let lu=mix(mix(.35,1.05,f1),.65,f2)*(.75+.35*sin(k.w));return vec4f((c*lu+vec3f(.65,.95,1.)*(ga(d+.07,.07)*1.1+ga(q.x*.8+q.y*.25-.08,.05)*.6+pow(sat(sin(k.w)),14.)*1.2))*m,m*.95);}`
})};
/* Reiner e Bertholdt · Explosão da Transformação!: a tempestade fecha, dois raios grossos descem e se trançam numa coluna, tudo explode em vapor, e as duas formas saem do vapor girando uma na outra. só o efeito */
FX.rb=()=>{const NU=.10,RA=.35,BT=1.22,TR=1.62,EX=3.02,SA=4.05,CH=5.00,SO=6.7,FI=7.5;
return fxa({nome:"rb",dur:FI,n:5400,rocha:1,fumo:1,pesado:[1.7,3.2,4.0],
camera:`var s=1.2*puls(t,${BT},4.)+.22*jan(${TR},${EX-.2},${EX-.02},${EX},t)+2.6*puls(t,${EX},2.1)+.4*puls(t,${CH},5.);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*8.*s,.045*puls(t,${EX},2.6),640.);`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);let r=fract(t*7.3);let fl=step(.55,h1(floor(t*7.3)))*exp(-r*4.)*jan(${RA},${RA+.1},${EX-.1},${EX},t);return vec4f(mix(vec3f(.055,.12,.060),vec3f(.24,.12,.050),sm(${BT},${EX},t))*(1.+.7*fl+1.1*puls(t,${EX},1.8)),.95*e);`,
onda:`let q=t-${EX};if(q>0.&&q<1.1){return vec4f(CB,q*1100.,1.9*exp(-q*2.3));}let r=t-${BT};if(r>0.&&r<.6){return vec4f(CB,r*900.,.9*exp(-r*4.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*(sm(1.3,.7,t)+sm(${CH-.1},${CH+.1},t)),.6*puls(t,.2,5.)+puls(t,${CH},3.),1.,.10*puls(t,${CH},4.));}if(i>2u){return vec4f(0.,.25*puls(t,${EX+.4},3.),1.-.55*e,.06*puls(t,${EX+.38},3.));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const LA=vec3f(1.,.30,.030);const AM=vec3f(1.,.74,.14);const CL=vec3f(1.,.95,.66);const VM=vec3f(1.,.075,.020);const VD=vec3f(.16,.34,.10);const VA=vec3f(1.,.80,.62);
const CB=vec2f(640.,500.);const PISO=560.;
// corpo de raio líquido: miolo amarelo claro, borda vermelha, sem branco chapado. d = distância ao eixo, w = meia largura
fn seiva(d:f32,w:f32,c:vec3f,b:vec3f)->vec4f{let a=abs(d)-w;let m=sm(1.,-1.,a);return vec4f(mix(c,CL*1.25,sm(0.,-w*.75,a))*m*1.25+b*(ga(a-.5,2.2+w*.10)*1.35+cauda(max(a,0.),6.+w*.5)*.60+cauda(max(a,0.),30.+w)*.16),m*.9);}
fn soma(o:vec4f,s:vec4f,f:f32)->vec4f{return vec4f(o.rgb*(1.-s.a*f)+s.rgb*f,max(o.a,s.a*f));}
// traçado das duas colunas: caem separadas e se trançam
fn eixo(j:f32,y:f32,t:f32)->vec3f{let k=sat((PISO-y)/600.);let z=sm(${TR-.15},${TR+.55},t);let ti=floor(t*20.)*3.7+j*17.;let ap=sm(${EX-.55},${EX},t);let f=y*.0165+t*(3.2+5.*z)+j*PI;let R=mix(1.,(74.+46.*k)*(1.-.62*ap)*(.55+.45*sm(0.,.25,k)),z);let ab=(j-.5)*(150.+230.*k)*(1.-z);let zi=(nr(y*.012+ti)*58.+nr(y*.034+ti*1.7)*24.)*sm(0.,.12,k)*mix(1.,.42,z);return vec3f(CB.x+ab+R*cos(f)*z+zi,sin(f)*z,f);}
// as duas formas: onde está cada luz depois do vapor
fn forma(j:f32,t:f32)->vec2f{let k=sm(${SA+.10},${CH},t);let c=mix(CB-vec2f(0.,130.),EU,k)-vec2f(0.,90.*sin(PI*k));let g=t*7.5+j*PI;let r=mix(86.,30.,sm(.5,1.,k))*sm(${SA-.55},${SA},t);return c+vec2f(cos(g)*r,sin(g)*r*.62);}`,
campo:`var o=vec4f(0.);
 // teto de nuvens de tempestade, aceso por dentro pelos raios
 let cn=sm(${NU},${NU+.6},t)*sm(${EX+1.1},${EX+.1},t);if(cn>0.&&p.y<330.){let q=vec2f(p.x*.00085,p.y*.0021);let gi=t*.035;let w=nv(q*.8+vec2f(gi,.1));let n=nv(q+vec2f(gi*1.6,-gi)+(w.rg-.5)*.16);let n2=nv(q*2.7+vec2f(-gi*2.,gi)+(w.gb-.5)*.2);let dens=n.r*.70+n2.r*.30-p.y/330.*.62+.10;let m=sm(.26,.50,dens)*cn;let rel=n2.r-nv(q*2.7+vec2f(-gi*2.,gi)+(w.gb-.5)*.2+vec2f(0.,.035)).r;
  let r=fract(t*7.3);let fl=step(.55,h1(floor(t*7.3)))*exp(-r*4.);let dx=(p.x-CB.x)/(170.+210.*sm(${BT-.2},${BT+.4},t));let lu=exp(-dx*dx)*(.25+.75*sm(${RA+.3},${BT},t))*(.7+.9*fl)+.30*fl*ga(p.x-1280.*h1(floor(t*7.3)*3.),260.);
  let c=VD*(.10+.16*n.g+.22*max(rel*4.,0.))+(LA*.50+AM*.55*sm(.3,.9,n2.r+rel*2.))*lu*sm(.80,.30,dens)*1.2+AM*lu*max(rel*5.,0.)*.8;o=vec4f(c*m,m*.90);}
 // veios que correm pelas nuvens e se encontram no meio
 {let f=jan(${RA},${RA+.08},${BT+.1},${BT+.4},t);if(f>0.&&p.y<250.){for(var i=0;i<4;i++){let fi=f32(i);let la=select(-1.,1.,i%2==1);let x=(p.x-CB.x)*la;let pr=sm(${RA}+.12*fi,${BT-.05},t);let x0=700.*(1.-pr);let ti=floor(t*17.+fi*.3)*2.9+fi*11.;let y=66.+30.*fi*(x/640.)-12.*fi+nr(x*.010+ti)*66.*sm(0.,150.,x)+nr(x*.031+ti*1.3)*26.;let s=sm(x0-6.,x0+40.,x)*sm(x0+620.,x0+240.,x);if(x<-8.||s<=0.){continue;}let w=(2.2+6.*q2(ns(vec2f(x*.022,ti))))*s;o=soma(o,seiva((p.y-y)*.86,w,AM,mix(LA,VM,f32(i/2)*.7)),f*s*(.6+.4*step(.25,h1(ti))));}
   o=vec4f(o.rgb+sol(p-vec2f(CB.x,64.),17.*sm(${BT-.35},${BT},t),LA,t)*sm(${BT+.3},${BT},t),o.a);}}
 // chão: calor, rachaduras e reflexo da coluna
 let ac=sm(${BT},${BT+.12},t)*sm(${EX+.1},${EX-.02},t);
 if(p.y>450.){let oP=o;let w=vec2f(p.x-CB.x,(p.y-PISO-12.)*3.8);let L=length(w);let q=t-${BT};if(q>0.){let g=atan2(w.y,w.x);var f=0.;for(var i=0;i<14;i++){let fi=f32(i);let g0=fi*.4488+.25*h1(fi*3.);let da=(fract((g-g0+.18*(ns(vec2f(L*.013,fi*7.))-.5)+.08*(ns(vec2f(L*.052,fi*3.))-.5))/TAU+.5)-.5)*TAU*L;let M=(250.+330.*h1(fi*5.))*(.5+.5*sm(${BT},${EX+.1},t));f+=(ga(da,3.2)*1.4+cauda(da,15.)*.24)*sm(24.,80.,L)*sm(M,M*.45,L);}let k=sm(900.*(1.-exp(-q*4.)),0.,L*.6)*sm(${SO+.1},${SO-1.3},t);let n=nv(vec2f(p.x*.002,(p.y-500.)*.008));o=sobre(o,vec3f(.012,.007,.005),sm(250.,90.,L*(.8+.5*n.r))*.75*sm(0.,.1,q)*sm(${SO+.1},${SO-1.},t));o=vec4f(o.rgb+(LA*f*1.0+AM*f*f*.24)*k*(.75+.4*n.g)*(.45+.6*ac+.8*puls(t,${EX},1.)),o.a);}
  o=vec4f(o.rgb+(LA*ga(L,300.)*.45+AM*ga(L,120.)*.45)*ac*(.8+.25*sin(t*43.)),o.a);if(p.y>PISO){let n=nv(vec2f(p.x*.004,p.y*.02+t*.2)).r;o=vec4f(o.rgb+(AM*ga(p.x-CB.x+(n-.5)*60.,46.)*.45+LA*ga(p.x-CB.x,120.)*.22)*ac*sm(720.,PISO,p.y),o.a);}o=mix(oP,o,sm(450.,450.+48.,p.y));}
 // os dois raios
 if(ac>0.&&p.y<PISO+6.&&abs(p.x-CB.x)<420.){let de=sm(${BT-.09},${BT},t);let yy=min(p.y,PISO);for(var pa=0;pa<2;pa++){for(var j=0;j<2;j++){let fj=f32(j);let e=eixo(fj,yy,t);if((e.y>=0.)!=(pa==1)){continue;}let e2=eixo(fj,yy+4.,t);let sl=(e2.x-e.x)/4.;let d=(p.x-e.x)/sqrt(1.+sl*sl);let ti=floor(t*20.)*3.7+fj*17.;let w=(6.5+15.*pow(ns(vec2f(yy*.017,ti)),1.6)+9.*puls(t,${BT},5.))*(.72+.28*e.y)*(1.+.9*sm(${EX-.4},${EX},t));let s=seiva(d,w,mix(AM,vec3f(1.,.55,.12),fj*.8),mix(LA,VM,fj*.75));o=soma(o,s,ac*(.62+.38*sm(-1.,.6,e.y)));
   // fiapo que descola
   let d3=p.x-e.x-(14.+22.*ns(vec2f(yy*.02,ti+4.)))*select(-1.,1.,fj>.5);o=vec4f(o.rgb+(AM*ga(d3,1.4)*1.1+LA*cauda(d3,5.)*.4)*step(.5,ns(vec2f(yy*.024,ti+9.)))*ac,o.a);}}
  // pontos onde cada um toca o chão
  for(var j=0;j<2;j++){let e=eixo(f32(j),PISO-4.,t);o=vec4f(o.rgb+sol(p-vec2f(e.x,PISO-6.),(11.+16.*puls(t,${BT},4.))*ac,LA,t)*ac*.8,o.a);}
  // aros de pressão que sobem pela coluna
  for(var i=0;i<3;i++){let h=fract(t*1.15+f32(i)*.333);let y0=PISO-520.*h;let q=vec2f(p.x-CB.x,(p.y-y0)*4.6);let l=length(q)-(110.+70.*h);o=vec4f(o.rgb+(VA*ga(l,4.)*.55+LA*cauda(l,11.)*.25)*jan(0.,.15,.7,1.,h)*sm(${TR},${TR+.4},t)*ac*select(.35,1.,q.y>0.),o.a);}}
 // explosão: cúpula de fogo que sobe e casca de pressão
 {let q=t-${EX};if(q>0.&&q<2.2){let b=vec2f(CB.x,PISO-20.);let v=p-b;let G=1.-exp(-q*4.4);let w=v/(150.+270.*G);let w1=nv(w*.19+vec2f(.6,q*.26));let w2=nv(w*.44+vec2f(w1.g*.18,q*.46));let w3=nv(w*1.1+vec2f(.4+w1.r*.12,q*.8));let y=-v.y;let l=length(vec2f(v.x*(1.+.35*sat(y/420.)),v.y/(1.+.35*G)));let R=60.+285.*G;let k=(R*(.50+.56*w1.r+.32*w2.r+.16*(w3.r-.5))-l)/(R*.34);let f=jan(0.,.03,.30,1.25,q);let m=sm(0.,.10,k)*(1.-.9*sm(.30,1.0,q+.5*(w2.g-.5)));let fi=q2(1.-abs(w3.g*2.-1.));let ca=k+.35*fi+.3*(w2.a-.5);
   var c=mix(VM*.55,LA*1.05,sm(.10,.70,ca));c=mix(c,AM*1.05,sm(.8,1.5,ca));c=mix(c,CL*1.2,sm(1.6,2.4,ca)*exp(-q*2.4));o=vec4f(o.rgb*(1.-m*f*.85)+c*m*f+f*(LA*cauda(max(-k,0.),.40)*.60*(1.-m)+AM*ga(k-.05,.07)*.5*m)+CL*ga(length(v),120.)*exp(-q*8.)*1.6,max(o.a,f*m*.85));
   for(var i=0;i<3;i++){let z=(q-.09*f32(i))/1.2;if(z<0.||z>1.){continue;}let D=90.+980.*(1.-pow(1.-z,2.3));let e=v*vec2f(1.,select(1.,3.8,i==1));o=vec4f(o.rgb+jan(0.,.05,.25,1.,z)*aro(length(e)-D,3.)*.75*select(AM,VA,i==1),o.a);}
   // muralha de vapor que varre o chão
   let g=length(v*vec2f(1.,3.4));let D=80.+860.*(1.-exp(-q*2.2));let nn=nv(vec2f(atan2(v.y,v.x)*.9,g*.003-q*.5));o=vec4f(o.rgb+VA*(.30*q2(nn.r)*sm(D+30.,D-10.,g)*sm(D-220.,D,g))*exp(-q*1.7)*sm(-80.,30.,v.y),o.a);}}
 return o;`,
frente:`var o=vec4f(0.);
 // as duas formas: luz dourada (Blindado) e luz vermelha (Colossal), com rastro
 {let q=t-${SA-.55};if(q>0.&&t<${CH+.12}){let ap=sm(0.,.4,q)*sm(${CH+.12},${CH},t);for(var j=0;j<2;j++){let fj=f32(j);let c1=mix(AM,VM,fj);let b1=mix(LA,vec3f(.8,.02,.05),fj);var dm=1e4;var km=0.;var pa=forma(fj,t);for(var i=1;i<14;i++){let pb=forma(fj,t-.026*f32(i));let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let d=length(p-pa-e*x);if(d<dm){dm=d;km=(f32(i)-1.+x)/13.;}pa=pb;}
   let w=9.*(1.-km)+.6;o=vec4f(o.rgb+(mix(c1,CL,.5)*ga(dm,w*.6)*1.3+c1*cauda(max(dm-w,0.),6.)*.75+b1*cauda(dm,20.)*.35)*(1.-km)*(1.-km)*ap,0.);o=vec4f(o.rgb+sol(p-forma(fj,t),15.*ap,c1,t)*ap,0.);}}}
 // chegada: selo da TROCA. dois arcos com ponta que correm um atrás do outro
 {let q=t-${CH};if(q>0.&&abs(p.x-EU.x)<330.){let v=p-EU;let l=length(v);let a=atan2(v.y,v.x);let e=elast(q*1.2)*sm(${SO+.35},${SO-.3},t);let R=70.*elast(q*1.2);let g=t*1.5+5.*exp(-q*2.2);for(var j=0;j<2;j++){let fj=f32(j);let c1=mix(AM,VM,fj);let u0=fract((a-g)/TAU-fj*.5);let co=sm(.02,.09,u0)*sm(.40,.385,u0);let w=1.6+5.2*sm(.02,.38,u0);let d=abs(l-R)-w;var m=sm(1.,-1.,d)*co;let x=(u0-.375)*TAU*R;let pt=sm(1.,-1.,abs(l-R)*1.05-(15.-x)*.85)*step(0.,x);m=max(m,pt);o=vec4f(o.rgb*(1.-m*e*.6)+e*(mix(c1,CL,.35*sm(.2,.4,u0)+.12)*m*1.35+c1*cauda(max(min(d+(1.-co)*60.,abs(l-R)*1.05-(15.-x)*.85+step(x,0.)*200.),0.),8.)*.55),max(o.a,m*e*.7));}
   o=vec4f(o.rgb+e*(AM*ga(l-R*1.32,1.3)*.55*sm(.1,.4,sin(a*8.-t*2.))+VM*ga(l-R*.74,1.2)*.5),o.a);o=vec4f(o.rgb+(CL*ga(l,30.)*1.6+AM*ga(l,70.)*.7)*exp(-q*5.),o.a);let z=q/.9;if(z<1.){o=vec4f(o.rgb+jan(0.,.08,.3,1.,z)*(aro(l-40.-240.*(1.-pow(1.-z,2.5)),2.4)*AM+aro(l-30.-170.*(1.-pow(1.-z,2.2)),1.8)*VM)*.9,o.a);}}}
 return o;`,
parte:`
 // relâmpagos: do teto para a coluna, da coluna para fora, no chão
 if(i<1152u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.4+g*.37);let s=g*41.+floor(t*6.4+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.10,.45,1.,l);
  if(ch<5u){let f=jan(${RA},${RA+.2},${EX-.1},${EX},t);let x=CB.x+(m.x-.5)*1000.;return raio(id,vec2f(x,40.+60.*m.y),vec2f(x+(m.z-.5)*420.,90.+190.*m.y),s,.9,1.8,mix(AM,LA,m.z)*f*ci*2.);}
  if(ch<17u){let f=jan(${BT},${BT+.05},${EX-.03},${EX},t)*step(.2,m.z);let y=PISO-30.-480.*m.y;let e=eixo(step(.5,m.x),y,t);let la=sign(e.x-CB.x+.01);return raio(id,vec2f(e.x,y),vec2f(e.x+la*(110.+230.*m.z),y+(m.x-.5)*170.),s,.95,2.6,mix(AM,mix(LA,VM,.4),step(.5,m.x))*f*ci*2.);}
  if(ch<20u){let f=jan(${BT},${BT+.05},${EX-.03},${EX},t);let la=select(-1.,1.,m.x>.5);return raio(id,vec2f(CB.x+la*60.,PISO-2.),vec2f(CB.x+la*(160.+230.*m.y),PISO+10.+70.*m.z),s,.8,2.,mix(AM,LA,m.y)*f*ci*1.9);}
  let q=t-${EX};let f=sm(0.,.04,q)*sm(1.3,.25,q);let an=-PI*m.x;return raio(id,CB+uni(an)*60.,CB+uni(an)*(260.+300.*m.y),s,.85,3.4,mix(AM,VM,m.z*.6)*f*ci*2.3);}
 // faíscas que escorrem e gotas de luz da coluna
 if(i<2100u){let L=.45+.6*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${BT}||t0>${EX}){return nada();}let y=PISO-560.*h1(n+s);let e=eixo(step(.5,b.x),y,t0);let la=select(-1.,1.,h1(n*2.+s)>.5);let v=vec2f(la*(60.+330.*b.y*b.y),-40.-160.*b.z);let tt=q*L;let o=vec2f(e.x,y)+v*tt+vec2f(0.,360.*tt*tt);if(o.y>PISO+40.){return nada();}return traco(o,o-(v+vec2f(0.,720.*tt))*.04,.6+1.6*b.z*b.z,mix(LA,CL,b.y)*(1.-q)*1.9);}
 // pó e detritos sugados para o alto em espiral
 if(i<2700u){let q=fract(t*(.38+.40*a.z)+a.x);let f=jan(${BT+.2},${TR+.3},${EX-.1},${EX},t)*sin(PI*q);let g=n*2.4+t*4.2+q*5.;let r=(210.-90.*q)*(.55+.7*b.x);let o=vec2f(CB.x+cos(g)*r,PISO+18.*sin(g)-520.*q);let d=vec2f(-sin(g)*r*.10,-14.);return traco(o,o-d*(.6+b.y),.5+1.3*b.z*b.z,mix(LA,AM,b.y)*f*(.6+.5*step(0.,sin(g)))*1.5);}
 if(i<2740u){let q=fract(t*(.34+.3*a.z)+a.x);let f=jan(${BT+.2},${TR+.3},${EX-.1},${EX},t);let g=n*2.4+t*3.+q*4.;let r=(200.-70.*q)*(.7+.6*b.x);return placa(vec2f(CB.x+cos(g)*r,PISO+18.*sin(g)-430.*q),(5.+17.*b.z*b.z)*sm(0.,.1,q)*sm(1.,.8,q)*f,n+t*3.*(a.z-.5),.75,vec3f(.17,.13,.09),2.,1.,n,.7);}
 // vapor em anel no pé da coluna
 if(i<2790u){let L=1.1+.7*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if(t0<${BT}||t0>${EX-.1}){return nada();}let la=select(-1.,1.,b.x>.5);let k=1.-exp(-q*2.2);return placa(vec2f(CB.x+la*(50.+300.*b.y*k),PISO+6.-(14.+70.*a.y)*k),(24.+60.*k)*(.7+.6*b.z),(a.z-.5)*2.,1.,vec3f(.40,.33,.24),3.,.42*sm(0.,.1,q)*sm(1.,.4,q),1.+q*30.,.9);}
 // explosão: cogumelo de vapor
 if(i<2960u){let q=t-${EX}-.16*a.x*a.x;let D=1.25+.9*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*1.8);let tp=i<2870u;var o:vec2f;if(tp){let an=(a.y-.5)*4.2;o=vec2f(CB.x+sin(an)*(60.+240.*a.z)*k,PISO-60.-(120.+190.*k)*k-cos(an)*(40.+130.*b.y)*k-26.*q);}else{let la=select(-1.,1.,a.y>.5);o=vec2f(CB.x+la*(60.+520.*b.y)*k,PISO-6.-(14.+80.*a.z)*k);}let z=1.-exp(-q*1.3);return placa(o,(60.+120.*z)*(.60+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.16,.11,.085),vec3f(.44,.32,.23),b.y*b.y),3.,.56*sm(D,D*.22,q)*sm(0.,.28,q),1.+q*18.,(.5+5.*exp(-q*1.9))*(.3+.9*b.x));}
 if(i<3060u){let q=t-${EX}-.02*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.9;let v=vec2f(sin(an)*(260.+760.*b.x),-cos(an)*(380.+620.*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=vec2f(CB.x+190.*(a.x-.5),PISO-10.)+v*k+vec2f(0.,410.*q*q);if(o.y>715.){return nada();}return placa(o,(6.+36.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*9.,.72+.4*a.z,vec3f(.21,.15,.10),2.,1.,n,exp(-q*1.)*1.2);}
 if(i<4500u){let q=t-${EX}-.05*a.x;let D=.6+1.5*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;var u0=uni(an);u0.y=u0.y*.85-.35;let v=u0*(130.+1250.*b.x*b.x);let k=(1.-exp(-q*2.1))/2.1;let o=CB+u0*70.*b.z+v*k+vec2f(0.,190.*q*q);let w=v*exp(-q*2.1)+vec2f(0.,380.*q);return traco(o,o-w*.045,.7+1.8*b.y*b.y,mix(mix(VM,AM,sat(a.z*1.4)),CL,step(.84,b.z))*sm(D,D*.25,q)*2.2);}
 // centelhas das duas formas
 if(i<5000u){let j=f32(i%2u);let L=.35+.5*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if(t0<${SA-.4}||t0>${CH}){return nada();}let o=forma(j,t0)+(b.xy-.5)*20.*(1.+q)+vec2f(0.,30.*q*q);let d=forma(j,t0-.02)-forma(j,t0);return traco(o,o+d*1.3,.5+1.4*b.z*b.z,mix(mix(AM,VM,j),CL,.25*b.y)*(1.-q)*1.7);}
 if(i<5150u){let q=t-${CH}-.03*a.x;let D=.5+.9*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(90.+520.*b.x*b.x);let k=(1.-exp(-q*2.8))/2.8;let o=EU+v*k+vec2f(0.,120.*q*q);return traco(o,o-v*.05*exp(-q*2.8),.6+1.4*b.y*b.y,mix(AM,VM,step(.5,b.z))*sm(D,D*.25,q)*2.);}
 let L=2.2+1.7*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let s=floor(p0)*3.;if(t-q*L<.3){return nada();}let x=1280.*h1(n*1.7+s)+22.*sin(q*7.+n);let y=690.-650.*q*(.4+.7*b.x);let u0=vec2f(9.*cos(q*7.+n),-5.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.5*pow(b.x,3.),mix(LA,AM,b.y)*sin(PI*q)*sm(${FI-.1},${SO-.3},t)*(.5+.7*sm(${BT},${EX},t))*(.6+1.1*b.z));`
})};
/* Cooler · Final Nova: uma fagulha vira um sol acima dele, cresce até tomar o alto da arena, desce esmagando o time inimigo e o chão, e deixa um núcleo aceso em cada alvo. só o efeito */
FX.cl=()=>{const NA=.30,CR=.62,LV=2.62,HI=3.62,EX=4.72,SO=6.7,FI=7.5;
return fxa({nome:"cl",dur:FI,n:5600,rocha:1,fumo:1,pesado:[2.4,3.9,4.9],
camera:`var s=.16*sm(${CR},${LV},t)*sm(${LV+.3},${LV},t)+.35*sm(${LV},${HI},t)*step(t,${HI})+1.5*puls(t,${HI},1.5)+2.4*puls(t,${EX},2.6)+.35*jan(${HI},${HI+.1},${EX-.1},${EX},t);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*8.*s,-.02*sm(${CR},${LV},t)*sm(${HI},${LV},t)+.05*puls(t,${EX},3.),mix(420.,1000.,sm(${LV},${HI},t)));`,
clima:`let e=sm(.05,.6,t)*sm(${SO+.5},${SO-.5},t);let k=sm(${CR},${LV},t);return vec4f(mix(vec3f(.12,.055,.22),vec3f(.40,.13,.055),k)*(1.+.5*puls(t,${EX},2.)),.95*e);`,
onda:`let q=t-${HI};let r=t-${EX};if(r>0.&&r<1.1){return vec4f(CB,r*1050.,1.7*exp(-r*2.4));}if(q>0.&&q<.7){return vec4f(CB,q*900.,.9*exp(-q*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(3.4,2.6,t),.7*puls(t,.2,5.),1.,0.);}if(i>2u){let f=puls(t,${EX},3.);return vec4f(.3*e,.9*f,1.-.97*sm(${HI-.12},${HI},t)*sm(${EX+.15},${EX+.6},t),.05*jan(${LV+.3},${HI},${EX},${EX+.1},t)+.22*f);}return vec4f(0.,0.,1.-.5*e,0.);`,
comum:`
const LA=vec3f(1.,.27,.030);const AM=vec3f(1.,.66,.16);const CL=vec3f(1.,.92,.70);const RX=vec3f(.55,.12,1.);const VE=vec3f(.42,.022,.012);
const CB=vec2f(1060.,470.);const PISO=560.;
fn cr(t:f32)->f32{return sm(${CR},${LV-.15},t);}
fn de(t:f32)->f32{let k=sat((t-${LV})/${(HI-LV).toFixed(2)});return k*k*(1.+.35*(1.-k));}
fn sR(t:f32)->f32{let a=8.*sm(${NA},${CR},t)+176.*cr(t)+3.*sin(t*9.)*cr(t);let q=max(t-${HI},0.);let f=sat(q/${(EX-HI).toFixed(2)});return mix(a,232.,de(t))+34.*f*f+9.*sin(q*40.)*f*step(t,${EX});}
fn sC(t:f32)->vec2f{let A=mix(vec2f(190.,220.),vec2f(330.,214.),cr(t));let k=de(t);let q=max(t-${HI},0.);return vec2f(mix(A.x,CB.x,mix(k,sat((t-${LV})/${(HI-LV).toFixed(2)}),.5)),mix(A.y-10.*sm(${LV-.4},${LV},t),PISO-178.,k*k)-60.*sin(PI*sat((t-${LV})/${(HI-LV).toFixed(2)}))*(1.-k)+26.*sm(0.,.9,q));}
fn vi(t:f32)->f32{return sm(${NA},${NA+.2},t)*step(t,${EX});}`,
campo:`var o=vec4f(0.);let c=sC(t);let R=sR(t);let v=p-c;let r=length(v);let a=atan2(v.y,v.x);let on=vi(t);let k=cr(t);
 // piso: rachaduras de magma embaixo do sol e chão que brilha
 if(p.y>440.){let oP=o;let w=vec2f(p.x-c.x,(p.y-PISO-14.)*3.7);let l=length(w);let h=sat(1.-(PISO-c.y-R)/430.);o=vec4f((LA*ga(l,R*2.3)*.55+AM*ga(l,R*1.0)*.30)*k*on*(.35+.9*h*h),0.);
  let q=t-${HI};if(q>0.){let W=vec2f(p.x-CB.x,(p.y-PISO-14.)*3.6);let L=length(W);let g=atan2(W.y,W.x);var f=0.;for(var i=0;i<15;i++){let fi=f32(i);let g0=fi*.41888+.24*h1(fi*3.);let da=(fract((g-g0+.17*(ns(vec2f(L*.013,fi*7.))-.5)+.08*(ns(vec2f(L*.052,fi*3.))-.5))/TAU+.5)-.5)*TAU*L;let M=(360.+480.*h1(fi*5.))*(.45+.55*sm(0.,1.1,q));f+=(ga(da,3.4)*1.4+cauda(da,15.)*.24)*sm(24.,80.,L)*sm(M,M*.45,L);}let kk=sm(1000.*(1.-exp(-q*4.)),0.,L*.6)*sm(${SO+.2},${SO-1.1},t)*(.55+.6*exp(-max(t-${EX},0.)*1.2));let n=nv(vec2f(p.x*.002,(p.y-500.)*.008));let pl=pow(1.-abs(nv(vec2f(p.x*.0012,p.y*.0046)).g*2.-1.),10.);
   o=sobre(o,vec3f(.013,.006,.005),sm(330.,120.,L*(.8+.5*n.r))*.75*sm(0.,.1,q)*sm(${SO+.1},${SO-1.},t));o=vec4f(o.rgb+(LA*(f*1.05+pl*.55*sm(620.,100.,L))+AM*f*f*.24)*kk*(.75+.4*n.g),o.a);}o=mix(oP,o,sm(440.,440.+48.,p.y));}
 // reflexo do sol no piso
 if(p.y>PISO&&on>0.){let m=vec2f(p.x+4.*sin(p.y*.33+t*3.),2.*PISO-p.y-(p.y-PISO)*.5)-c;let f=.40*sm(730.,PISO,p.y);let s=astro(m,R,t,t,VE,LA,AM);o=vec4f(o.rgb+s.rgb*s.a*f,o.a);}
 if(on>0.&&r<R*5.+200.){
  // luz que ele joga em volta e raios que giram
  let fo=max(r-R,0.);let n=nv(uni(a)*.13+vec2f(fo*.0009-t*.10,t*.04));let n2=nv(uni(a+t*.05)*.34+vec2f(fo*.0021-t*.24,0.));
  o=vec4f(o.rgb+(LA*cauda(fo,R*.42)*.42+LA*cauda(fo,R*.13)*.75+AM*ga(fo,R*.055+2.)*.7+RX*cauda(fo-R*.55,R*.42)*.16)*sm(R*4.6,R*1.6,r)*step(R*.97,r)*(.65+.7*n.r),o.a);
  // coroa: línguas de plasma que escapam da beira
  if(R>20.&&r>R*.94&&r<R*1.75){let e=fo/R;let l=.10+.30*pow(n.r,1.5)+.20*(n2.g-.5);let d=e-l*(.75+.25*sin(a*3.+t));let m=sm(.03,-.10,d);let fi=q2(1.-abs(n2.b*2.-1.));o=vec4f(o.rgb+(LA*m*(.35+.9*fi)+AM*m*fi*sm(.22,.0,e)*.9)*sm(.0,.02,e),max(o.a,m*.35));}
  // protuberâncias: arcos presos à superfície
  if(R>60.&&r<R*1.7){for(var i=0;i<7;i++){let fi=f32(i);let ci=t*.42+h1(fi*3.7);let u0=fract(ci);let s=floor(ci)*7.+fi;let g=TAU*h1(s*1.9)+t*.18;let q=gira(v,-g);if(q.x<R*.7||abs(q.y)>R*.42){continue;}let am=jan(0.,.30,.62,1.,u0);let W=R*(.10+.12*h1(s*2.3));let H=R*(.12+.34*h1(s*4.1))*am;let e=vec2f((q.x-R*.965)/max(H,1.),q.y/W);let l=length(e);let nn=ns(vec2f(q.y*.06+s,t*2.5));let d=(l-1.)*min(H,W);o=vec4f(o.rgb+(AM*ga(d,2.2)*1.1+LA*cauda(d,7.)*.40+CL*ga(d,1.)*.8+LA*ga(d+5.*nn,2.)*.7)*(.55+.8*nn)*step(R*.95,r)*am*step(0.,e.x+.2),o.a);}}
  let s=astro(v,R,t,t,VE,LA*1.05,AM*1.05);o=sobre(o,s.rgb*(1.+.25*sm(${EX-.55},${EX},t)),s.a*on);
  // miolo que esquenta antes de estourar
  let ap=sm(${HI+.25},${EX},t);o=vec4f(o.rgb+(CL*ga(r,R*(.12+.42*ap))*.95+AM*ga(r-R,4.+4.*ap)*.7)*ap,o.a);
  o=vec4f(o.rgb+sol(v,mix(15.,1.,sm(${CR},${CR+.7},t))*sm(${NA},${NA+.2},t),LA,t)*sm(${CR+.8},${CR+.2},t),o.a);
 }
 // aros que se fecham no sol enquanto ele cresce
 {let f=jan(${CR},${CR+.3},${LV-.3},${LV},t);if(f>0.){for(var i=0;i<3;i++){let h=fract(t*.85+f32(i)*.333);let e=gira(v,.5*f32(i)+t*.4)*vec2f(1.,1.+.9*f32(i%2));let rr=length(e);let D=R*1.05+(330.)*(1.-h)*(1.-h);o=vec4f(o.rgb+f*jan(0.,.25,.8,1.,h)*(aro(rr-D,1.5)*.55)*mix(AM,RX,f32(i%2)*.8),o.a);}}}
 // tração de luz para trás na queda
 {let f=jan(${LV+.12},${LV+.4},${HI-.05},${HI+.1},t);if(f>0.){let d=normalize(sC(t)-sC(t-.05)+vec2f(.001,0.));let x=dot(v,d);let y=dot(v,vec2f(-d.y,d.x));if(x<0.&&x>-860.){let n=nv(vec2f(x*.0011+t*2.2,y*.006));let w=R*(1.+x/900.);o=vec4f(o.rgb+(LA*sm(w,w*.4,abs(y))*pow(n.r,2.5)*1.3+AM*pow(n.b,5.)*sm(w,w*.6,abs(y))*.9)*exp(x*.0042)*f*step(R*.98,r),o.a);}}}
 // esmagamento: anel de choque raso no chão e coluna de poeira quente
 {let q=t-${HI};if(q>0.&&q<1.3){let g=length((p-vec2f(CB.x,PISO+4.))*vec2f(1.,3.5))-(200.+720.*(1.-exp(-q*2.6)));o=vec4f(o.rgb+(AM*ga(g,5.)*.9+LA*ga(g,30.)*.45)*exp(-q*2.4),o.a);}}
 // estouro
 {let q=t-${EX};if(q>0.&&q<2.6){let b=CB-vec2f(0.,56.);let w=p-b;let l=length(w);let g=atan2(w.y,w.x);let n=nv(uni(g)*.14+vec2f(l*.0008-q*.17,q*.06));let n2=nv(uni(g)*.40+vec2f(l*.0017-q*.33,q*.1));let D=250.+240.*(1.-exp(-q*4.2));let d=l-D*(.66+.50*n.r+.12*(n2.r-.5));let f=jan(0.,.03,.16,1.25,q);
   o=vec4f(o.rgb+f*(AM*ga(d,8.)*1.3+LA*(ga(d,34.)*1.0+cauda(d,60.)*.20)+mix(LA,AM,n2.g)*sm(10.,-160.,d)*n2.b*n2.b*exp(-q*2.6)*1.6+CL*ga(l,110.)*exp(-q*8.)*1.4+LA*ga(l,300.)*exp(-q*4.5)*.8),o.a);
   for(var i=0;i<3;i++){let z=(q-.10*f32(i))/1.15;if(z<0.||z>1.){continue;}let RR=150.+900.*(1.-pow(1.-z,2.4));let e=gira(w,.35*(f32(i)-1.))*vec2f(1.,select(1.,2.6,i==1));o=vec4f(o.rgb+jan(0.,.05,.25,1.,z)*aro(length(e)-RR,2.6)*.7*select(AM,RX*1.2,i==1),o.a);}}}
 return o;`,
frente:`var o=vec4f(0.);if(t<${EX+.3}||p.x<900.){return o;}
 // a marca: um pequeno sol aceso no peito de cada inimigo
 for(var j=0u;j<3u;j++){let q=t-${EX+.42}-.10*f32(j);if(q<0.){continue;}let w=p-POS(3u+j);let l=length(w);if(l>190.){continue;}let f=elast(q*1.3)*sm(${SO+.35},${SO-.25},t);let pu=1.+.09*sin(t*7.+f32(j)*2.);let rr=27.*f*pu;let g=atan2(w.y,w.x);let nn=nv(uni(g+t*.4)*.22+vec2f(l*.004-t*.25,f32(j)*.3));
  if(rr>2.){let fo=max(l-rr,0.);o=vec4f(o.rgb+(LA*cauda(fo,11.)*.85+AM*ga(fo,4.)*.7+LA*sm(.10,-.2,fo/60.-nn.r*.8+.15)*nn.b*.9)*step(rr*.96,l)*f*sm(120.,60.,l),o.a);let s=astro(w,rr,t*1.6+f32(j)*3.,t*1.3,VE,LA,AM);o=sobre(o,s.rgb*1.15,s.a*f);
   let e=gira(w,.45-.45*f32(j))*vec2f(1.,3.1);let le=length(e)-56.*f;let fr=select(.35,1.,e.y>0.||l>rr);o=vec4f(o.rgb+(AM*ga(le,2.6)*1.1+RX*cauda(le,7.)*.45)*fr*(.55+.6*sin(atan2(e.y,e.x)*2.-t*5.))*f,o.a);}
  let z=q/.7;if(z<1.){o=vec4f(o.rgb+jan(0.,.1,.3,1.,z)*aro(l-30.-85.*(1.-pow(1.-z,2.5)),2.)*AM*.9,o.a);}}
 return o;`,
parte:`
 let c=sC(t);let R=sR(t);
 // relâmpagos: na casca do sol e no estouro
 if(i<1008u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*5.6+g*.37);let s=g*41.+floor(t*5.6+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);
  if(ch<9u){let f=jan(${CR+.5},${LV-.5},${EX-.05},${EX},t)*step(.35,m.z);let a0=TAU*m.x;return raio(id,c+uni(a0)*R*.98,c+uni(a0+.5*(m.y-.5)*3.)*R*(1.12+.42*m.z),s,.9,1.6,mix(AM,RX,step(.5,m.y))*f*ci*2.);}
  if(ch<15u){let f=jan(${HI},${HI+.05},${EX},${EX+.2},t);let x=CB.x+(m.x-.5)*560.;return raio(id,vec2f(CB.x+(x-CB.x)*.5,PISO-20.),vec2f(x,PISO+8.+40.*m.y),s,.9,2.2,mix(AM,RX,step(.6,m.z))*f*ci*2.);}
  let q=t-${EX};let f=sm(0.,.04,q)*sm(1.2,.25,q);let an=-PI*m.x;return raio(id,CB+uni(an)*40.,CB+uni(an)*(230.+260.*m.y),s,.85,3.,mix(AM,RX,step(.55,m.z))*f*ci*2.4);}
 // poeira de luz sugada para o sol
 if(i<1900u){let q=fract(t*(.42+.45*a.z)+a.x);let f=jan(${NA},${CR+.3},${LV-.2},${LV+.2},t)*sin(PI*q);let an=n*2.4+1.3*q*q;let r=R*.9+(1.-q)*(1.-q)*(210.+420.*b.x);let o=c+uni(an)*r;let d=uni(an+.32);return traco(o,o+d*(4.+30.*(1.-q)*b.y),.5+1.4*b.z*b.z,select(mix(LA,AM,b.y),RX,a.y>.80)*f*1.8);}
 // fagulhas que saltam da superfície
 if(i<2500u){let L=.6+.8*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let s=floor(p0)*3.;let f=sm(${CR+.4},${LV-.4},t)*step(t,${EX})*(1.-q);let an=TAU*h1(n+s);let ta=select(-1.,1.,b.x>.5);let u0=uni(an);let o=c+u0*(R+sin(PI*q*.8)*(20.+90.*b.y))+vec2f(-u0.y,u0.x)*ta*q*80.*b.z;return traco(o,o+u0*(4.+10.*b.z)*cos(PI*q*.8),.5+1.3*b.y*b.y,mix(LA,CL,b.z*b.z)*f*1.8);}
 // rastro da queda
 if(i<2900u){let L=.35+.4*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${LV+.1}||t0>${HI}){return nada();}let an=TAU*h1(n+s);let o=sC(t0)+uni(an)*sR(t0)*(.7+.35*b.x);let d=normalize(sC(t0)-sC(t0-.04)+vec2f(.01));return traco(o,o-d*(20.+90.*b.y)*(1.-q),.6+1.5*b.z*b.z,mix(LA,AM,b.y)*(1.-q)*1.6);}
 // fumaça e entulho do esmagamento
 if(i<2960u){let q=t-${HI}-.22*a.x;let D=1.1+.5*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.4);let s=select(-1.,1.,a.y>.5);return placa(vec2f(CB.x+s*(130.+330.*a.z*k),PISO-10.-(20.+90.*b.y)*k),(28.+80.*k)*(.65+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.07,.04,.035),vec3f(.24,.14,.10),b.y),3.,.55*sm(D,D*.3,q)*sm(0.,.08,q),1.+q*30.,2.6*exp(-q*2.6));}
 if(i<3040u){let q=t-${HI}-.8*a.x*a.x;if(q<0.){return nada();}let s=select(-1.,1.,a.y>.5);let v=vec2f(s*(90.+430.*b.x),-(230.+430.*b.y));let k=(1.-exp(-q*1.2))/1.2;let o=vec2f(CB.x+s*(100.+190.*a.z),PISO)+v*k+vec2f(0.,330.*q*q);if(o.y>715.){return nada();}return placa(o,(5.+32.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*8.,.72+.4*a.z,vec3f(.21,.12,.085),2.,1.,n,1.0*exp(-q*.8));}
 // pedras que flutuam puxadas pelo sol
 if(i<3076u){let q=sm(${HI-.35}+.4*a.x,${EX},t);if(q<=0.||t>${EX}){return nada();}let x=CB.x+(a.y-.5)*760.;return placa(vec2f(x+8.*sin(t*3.+n),PISO+20.*a.z-(60.+240.*b.y)*q),(6.+20.*b.z*b.z),n+t*(a.z-.5)*3.,.72+.4*a.z,vec3f(.22,.12,.08),2.,sm(0.,.1,q),n,.5);}
 // estouro
 if(i<3170u){let q=t-${EX}-.12*a.x*a.x;let D=1.5+.7*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.);let an=(a.y-.5)*3.2;let o=CB+vec2f(sin(an)*(100.+340.*a.z)*k,60.-cos(an)*(90.+330.*b.y)*k*.9-50.*q);let z=1.-exp(-q*1.3);return placa(o,(56.+120.*z)*(.65+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.055,.032,.03),vec3f(.20,.11,.08),b.y),3.,.62*sm(D,D*.32,q)*sm(0.,.05,q),1.+q*24.,(.8+5.*exp(-q*1.9))*(.3+.9*b.x));}
 if(i<3260u){let q=t-${EX}-.02*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.9;let v=vec2f(sin(an)*(230.+640.*b.x),-cos(an)*(360.+600.*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=vec2f(CB.x+260.*(a.x-.5),PISO-10.)+v*k+vec2f(0.,410.*q*q);if(o.y>715.){return nada();}return placa(o,(6.+38.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*9.,.72+.4*a.z,vec3f(.20,.11,.08),2.,1.,n,exp(-q*1.)*1.2);}
 if(i<4700u){let q=t-${EX}-.05*a.x;let D=.6+1.5*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;var u0=uni(an);u0.y=u0.y*.85-.28;let v=u0*(130.+1150.*b.x*b.x);let k=(1.-exp(-q*2.1))/2.1;let o=CB+u0*70.*b.z+v*k+vec2f(0.,190.*q*q);let w=v*exp(-q*2.1)+vec2f(0.,380.*q);return traco(o,o-w*.045,.7+1.8*b.y*b.y,mix(mix(LA,AM,a.z),mix(RX,CL,.25),step(.84,b.z))*sm(D,D*.25,q)*2.2);}
 // brasas no ar
 let L=2.2+1.7*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let s=floor(p0)*3.;if(t-q*L<.6){return nada();}let x=1280.*h1(n*1.7+s)+22.*sin(q*7.+n);let y=680.-640.*q*(.4+.7*b.x);let u0=vec2f(9.*cos(q*7.+n),-5.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.5*pow(b.x,3.),select(mix(LA,AM,b.y),RX,a.y>.88)*sin(PI*q)*sm(${FI-.1},${SO-.3},t)*(.3+1.0*k0(t))*(.6+1.1*b.z));`.replace('k0(t)','cr(t)')
})};
/* Goku SSJ Deus · Esperança de um Amanhã: no escuro, seis luzes se juntam numa brasa azul que vira fogo carmesim; um sol nasce no horizonte e manda uma fita de luz para cada aliado. só o efeito */
FX.gd=()=>{const LZ=.18,AZU=1.10,IG=1.82,NA=2.05,AL=3.45,CH=[4.30,4.46,4.62],SO=6.7,FI=7.5,F=x=>x.toFixed(3);
return fxa({nome:"gd",dur:FI,n:5200,pesado:[2.6,4.0,5.0],
camera:`var s=.9*puls(t,${IG},3.)+.12*jan(${NA},${NA+.4},${AL-.3},${AL},t)${CH.map(c=>`+.28*puls(t,${F(c)},6.)`).join("")};return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,.03*puls(t,${IG},3.),640.);`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);let k=sm(${IG},${AL},t);return vec4f(mix(vec3f(.040,.055,.14),mix(vec3f(.20,.030,.045),vec3f(.25,.060,.055),sm(${NA+.3},${AL},t)),sm(${IG-.1},${IG+.3},t))*(1.+.4*puls(t,${IG},2.5)),(.97-.10*k)*e);`,
onda:`let q=t-${IG};if(q>0.&&q<1.){return vec4f(CO,q*1000.,1.2*exp(-q*2.6));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i<3u){let T=array<f32,3>(${CH.map(F).join(",")})[i];let h=puls(t,T,3.);return vec4f(e*select(.0,.7,i==1u)*sm(1.4,.8,t)+.9*sm(T,T+.15,t)*e,.8*h,1.,.05*h);}return vec4f(0.,0.,1.-.72*e,0.);`,
comum:`
const CA=vec3f(1.,.060,.075);const LA=vec3f(1.,.33,.060);const OU=vec3f(1.,.76,.30);const CL=vec3f(1.,.95,.80);const AZ=vec3f(.050,.34,1.);const CI=vec3f(.22,.86,1.);const VD=vec3f(.25,1.,.70);
const CO=vec2f(640.,330.);const HO=540.;
fn cT(j:u32)->f32{return array<f32,3>(${CH.map(F).join(",")})[j];}
fn nasc(t:f32)->f32{return sm(${NA},${AL},t);}
// o sol: sai de trás do horizonte e para no alto
fn sC(t:f32)->vec2f{let q=nasc(t);return vec2f(640.,mix(HO+150.,262.,q)-4.*sin(t*1.5)*q);}
fn sR(t:f32)->f32{return 128.*(.92+.08*nasc(t))+1.5*sin(t*6.);}
fn some(t:f32)->f32{return sm(${SO+.1},${SO-.8},t);}
// fita de cada aliado: curva que sai do sol
fn fita(j:u32,k:f32,t:f32)->vec2f{let A=sC(${F(AL)})+vec2f(-70.,(f32(j)-1.)*52.);let D=POS(j);let y=(f32(j)-1.);let B=vec2f(470.-26.*abs(y),A.y+y*150.-(1.-abs(y))*70.);let C=vec2f(330.,D.y+y*26.-(1.-abs(y))*40.);let u0=1.-k;return u0*u0*u0*A+3.*u0*u0*k*B+3.*u0*k*k*C+k*k*k*D+vec2f(0.,6.*sin(k*9.-t*7.+f32(j)*2.)*sin(PI*k));}
// as seis luzes: rondam e se fecham
fn luz(j:f32,t:f32)->vec2f{let k=sm(${LZ}+.05*j,${AZU+.12},t);let g=j*TAU/6.+.35+t*1.5+3.8*k*k;let r=mix(330.,0.,k*k);return CO+vec2f(cos(g)*r*1.45,sin(g)*r*.72+20.*sin(t*2.+j));}`,
campo:`var o=vec4f(0.);let vv=p-CO;let rr=length(vv);
 // seis luzes e o fio que as liga
 if(t<${IG+.1}){for(var j=0;j<6;j++){let fj=f32(j);let f=sm(${LZ}+.06*fj,${LZ+.25}+.06*fj,t)*sm(${AZU+.25},${AZU},t);if(f<=0.){continue;}let c=luz(fj,t);let c2=luz(fj+1.,t);let v=p-c;o=vec4f(o.rgb+sol(v,8.5*f,mix(AZ,CI,.25),t)*f,0.);let e=c2-c;let L=max(length(e),1.);let x=clamp(dot(v,e)/(L*L),0.,1.);let d=length(v-e*x);o=vec4f(o.rgb+(CI*ga(d,1.2)*.35+AZ*cauda(d,6.)*.12)*f*(.5+.5*sin(x*14.-t*9.)),0.);}
  // brasa azul: esfera que respira, com ondas dentro
  let q=t-${AZU};let g=sm(-.1,.45,q)*sm(${IG+.06},${IG-.02},t);if(g>0.){let R=(22.+44.*sm(0.,.6,q)+4.*sin(t*22.))*(1.-.55*sm(${IG-.14},${IG-.01},t));o=vec4f(o.rgb+bola(vv,R,t,CI,AZ)*g*vec3f(.75,.85,1.),.0);for(var i=0;i<3;i++){let h=fract(q*1.3+f32(i)*.333);o=vec4f(o.rgb+aro(length(vv*vec2f(1.,1.+.0*h))-(R+250.*(1.-h)*(1.-h)),1.3)*AZ*jan(0.,.3,.8,1.,h)*.9*g,0.);}
   let a=atan2(vv.y,vv.x);let n=nv(uni(a)*.12*(1.+rr/260.)+vec2f(-t*.2,t*.16));let e=sin(3.*a+rr*.030+7.*t+1.4*n.r);o=vec4f(o.rgb+mix(AZ,CI,sm(.2,1.,e))*pow(sat(e),3.)*ga(rr-R*1.6,R*1.1)*n.b*n.b*.8*g,0.);}}
 // o azul vira carmesim: fogo que estoura de dentro
 {let q=t-${IG};if(q>0.&&q<1.9){let G=1.-exp(-q*4.6);let w=vv/(110.+230.*G);let w1=nv(w*.20+vec2f(.2,q*.34));let w2=nv(w*.46+vec2f(w1.g*.18,q*.62));let w3=nv(w*1.15+vec2f(.4+w1.r*.12,q*1.05));let y=-vv.y;let su=1.+.55*sat(y/260.)*G;let l=length(vec2f(vv.x*(1.+.30*sat(y/300.)),vv.y/su));let R=46.+205.*G;let k=(R*(.42+.62*w1.r+.36*w2.r+.16*(w3.r-.5))-l)/(R*.34);let f=jan(0.,.03,.32,1.5,q);let m=sm(0.,.10,k)*(1.-.85*sm(.35,1.2,q+.5*(w2.g-.5)));let fi=q2(1.-abs(w3.g*2.-1.));let ca=k+.35*fi+.25*(w2.a-.5);
   var c=mix(CA*.62,LA*1.05,sm(.10,.55,ca));c=mix(c,OU*1.05,sm(.75,1.45,ca));c=mix(c,CL*1.2,sm(1.7,2.4,ca)*exp(-q*2.6));o=vec4f(o.rgb*(1.-m*f*.85)+c*m*f+f*(CA*cauda(max(-k,0.),.40)*.55*(1.-m)+OU*ga(k-.05,.07)*.5*m+CL*ga(rr,64.)*exp(-q*8.)*2.),max(o.a,f*m*.85));
   for(var i=0;i<2;i++){let z=(q-.09*f32(i))/1.1;if(z>0.&&z<1.){o=vec4f(o.rgb+jan(0.,.05,.3,1.,z)*aro(length(vv*vec2f(1.,select(1.,3.4,i==1)))-50.-820.*(1.-pow(1.-z,2.3)),2.4)*select(OU,CA*1.3,i==1)*.75,o.a);}}}}
 // aurora: o horizonte acende, a claridade sobe em faixas
 let e=sm(${NA-.15},${NA+.7},t)*some(t);if(e>0.){let c=sC(t);let R=sR(t);let v=p-c;let r=length(v);let a=atan2(v.y,v.x);let q=nasc(t);let ce=step(p.y,HO);let y=HO-p.y;
  if(p.y<HO){let n=nv(vec2f(p.x*.00042+t*.008,p.y*.0030));let nu=sm(.50,.78,n.r+.18*(n.a-.5))*sm(330.,60.,y);let l=mix(CA*.20,LA*.40,exp(-abs(p.x-640.)*.0042))*exp(-y*.0105);let bo=ga(n.r-.60,.045)*sm(330.,60.,y);o=vec4f(o.rgb*(1.-.0*e)+(l*(.80+.7*n.g)+(OU*bo*.26+CA*nu*.13)*exp(-r*.0030))*e,max(o.a,.30*e*exp(-y*.004)));
   // raios de sol: feixes largos e agulhas
   let n1=ns(vec2f(a*5.2+t*.10,3.));let n2=ns(vec2f(a*15.-t*.16,9.));let n3=ns(vec2f(a*41.+t*.22,5.));let ra=pow(n1*.55+n2*.45,3.)*2.3+pow(n3,6.)*1.0;let fo=max(r-R,0.);o=vec4f(o.rgb+(mix(CA,OU,exp(-fo*.0080))*ra*exp(-fo*.0052)*.62+CA*exp(-fo*.0075)*.22)*step(R*.98,r)*e*sm(.1,.5,q+.2),o.a);
   // lâminas de luz: as pontas afiadas do sol, em duas coroas
   for(var k=0;k<2;k++){let N=select(14.,22.,k==1);let g0=a/TAU*N+t*select(.16,-.10,k==1);let id=floor(g0);let f=(fract(g0)-.5)/N*TAU*r;let H=R*(select(.80,.40,k==1)+.42*h1(id*3.1+f32(k)*9.))*(.88+.12*sin(t*3.+id*2.))*sm(.15,.75,q);let x=(r-R*1.10)/max(H,1.);if(x>0.&&x<1.){let w=(R*.105)*pow(1.-x,1.1)*sm(0.,.14,x);let d=abs(f)-w;let m=sm(.9,-.9,d);let co=mix(OU,CA*1.1,x)*(.55+.65*step(0.,f));o=vec4f(o.rgb*(1.-m*.6)+(co*m*1.5+CL*ga(d+1.,1.1)*.55*(1.-x))*e,max(o.a,m*.5*e));}}
   // aros finos com marcas
   for(var k=0;k<2;k++){let D=R*(1.13+.62*f32(k)*sm(.4,1.,q));let d=r-D;let s=a+t*select(.35,-.22,k==1);let tr=sm(.35,.30,abs(fract(s/TAU*select(36.,60.,k==1))-.5));o=vec4f(o.rgb+(OU*ga(d,1.5)*.9+LA*cauda(d,6.)*.25+OU*ga(d-7.,3.)*tr*.55)*e*sm(.2,.7,q),o.a);}
   // halo colado e o disco
   o=vec4f(o.rgb+(LA*cauda(fo,R*.22)*.85+OU*ga(fo,7.)*.9)*step(R*.98,r)*e,o.a);let s=astro(v,R,t*.7,t*.7,CA*.62,LA*1.05,OU*1.1);o=sobre(o,s.rgb*(1.02+.35*sm(R,-R,v.y)),s.a*e);
   for(var j=0u;j<3u;j++){let h=puls(t,cT(j)-.62,4.);o=vec4f(o.rgb+OU*h*ga(r-R,12.)*1.2,o.a);}}
  // linha do horizonte e o caminho de luz na água do piso
  o=vec4f(o.rgb+(CL*ga(y,1.6)*exp(-abs(p.x-640.)*.0040)*1.1+LA*cauda(y,7.)*exp(-abs(p.x-640.)*.0032)*.5)*e,o.a);
  if(p.y>HO){let k=(p.y-HO)/180.;let on=nv(vec2f(p.x*.0016+t*.03,p.y*.011-t*.10));let ri=sm(.52,.80,on.r*.5+nv(vec2f(p.x*.0040-t*.05,p.y*.028+t*.16)).g*.55);let w=70.+190.*k;let x=abs(p.x-640.+30.*(on.g-.5));o=vec4f(o.rgb+(OU*ri*ga(x,w)*1.15+LA*ga(x,w*1.7)*.26+CA*ga(x,w*3.0)*.13+CA*ri*.09)*e*sm(1.25,.2,k)*(.35+.65*q),max(o.a,.15*e));
   let m=vec2f(p.x+(on.r-.5)*34.*(.3+k),HO-(p.y-HO)*1.25)-c;let s2=astro(m,R,t*.7,t*.7,CA*.62,LA,OU);o=vec4f(o.rgb+s2.rgb*s2.a*.42*sm(1.,.1,k)*(.45+.9*ri)*e,o.a);}}
 // fitas de luz: chicoteiam do sol até cada aliado
 for(var j=0u;j<3u;j++){let T=cT(j);let cab=sm(T-.62,T,t);let cau=sm(T+.25,T+1.15,t);if(cab<=0.||cau>=1.||p.x>600.){continue;}var dm=1e4;var km=0.;var pa=fita(j,cau,t);for(var i=1;i<=18;i++){let k=mix(cau,cab,f32(i)/18.);let pb=fita(j,k,t);let e2=pb-pa;let x=clamp(dot(p-pa,e2)/max(dot(e2,e2),.01),0.,1.);let d=length(p-pa-e2*x);if(d<dm){dm=d;km=mix(cau,cab,(f32(i)-1.+x)/18.);}pa=pb;}
  let u0=(km-cau)/max(cab-cau,.01);let w=(5.5+4.*sin(km*22.-t*13.))*sm(0.,.25,u0)*.9+1.;let f=sm(0.,.12,u0)*(1.-cau*.6);let d=abs(dm)-w*.5;o=vec4f(o.rgb+(CL*ga(dm,w*.45)*1.4+OU*ga(d,3.)*.9+LA*cauda(max(d,0.),9.)*.55+CA*cauda(max(d,0.),26.)*.22)*f,o.a);if(cab<1.){o=vec4f(o.rgb+sol(p-fita(j,cab,t),15.,OU,t)*sm(0.,.1,cab),o.a);}}
 // cada aliado: aro que fecha, escudo dourado de ANULADOR e a claridade da cura
 for(var j=0u;j<3u;j++){let q=t-cT(j);if(q<0.){continue;}let v=p-POS(j);let l=length(v);if(l>210.){continue;}let a=atan2(v.y,v.x);let e2=sm(0.,.2,q)*sm(${SO+.3},${SO-.4},t);let n=nv(uni(a)*.16+vec2f(l*.002-t*.12,f32(j)*.3));
  let R=68.*elast(q*1.2);o=vec4f(o.rgb+e2*(OU*ga(l-R,2.)*1.0+LA*cauda(l-R,7.)*.42*(.5+n.r)+OU*ga(l-R-8.,1.2)*sm(.0,.3,sin(a*6.+t*2.4))*.8+CL*ga(l-R,3.5)*pow(sat(cos(a-t*2.6)),24.)*1.5),o.a);
  // seis lâminas pequenas do sol, girando no aro
  let g0=a/TAU*12.-t*.35;let f=(fract(g0)-.5)/12.*TAU*l;let x=(l-R-13.)/(17.+5.*sin(t*4.+floor(g0)*2.));if(x>0.&&x<1.&&R>50.){let d=abs(f)-6.*(1.-x)*sm(0.,.2,x);o=vec4f(o.rgb+mix(OU,CA*1.2,x)*sm(.8,-.8,d)*e2*.95,max(o.a,sm(.8,-.8,d)*.3*e2));}
  let h=exp(-q*1.5);o=vec4f(o.rgb+(OU*ga(l,54.)*.55*h+CL*ga(l,26.)*exp(-q*5.)*1.6),o.a);let z=q/.8;if(z<1.){o=vec4f(o.rgb+jan(0.,.1,.3,1.,z)*aro(l-30.-150.*(1.-pow(1.-z,2.5)),2.2)*OU*.9,o.a);}
  // coluna de cura: véu verde-água que sobe
  let up=jan(0.,.25,1.1,2.1,q);if(abs(v.x)<70.&&v.y<70.&&v.y>-150.){let n4=nv(vec2f(v.x*.006+f32(j)*.4,p.y*.0022+t*.55));o=vec4f(o.rgb+mix(VD,OU,.25)*pow(n4.r,2.2)*ga(v.x,40.)*sm(-150.,-10.,v.y)*sm(70.,40.,v.y)*up*.75,o.a);}}
 return o;`,
parte:`
 // rastro das seis luzes
 if(i<600u){let j=f32(i%6u);let L=.35+.5*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if(t0<${LZ}||t0>${AZU+.1}){return nada();}let o=luz(j,t0)+(b.xy-.5)*16.*(1.+q)+vec2f(0.,-18.*q);let d=luz(j,t0-.02)-luz(j,t0);return traco(o,o+d*1.6,.5+1.3*b.z*b.z,mix(AZ,CI,b.y)*(1.-q)*1.6);}
 // relâmpagos: azuis na brasa, vermelhos no estouro
 if(i<1080u){let ch=(i-600u)/48u;let id=(i-600u)%48u;let g=f32(ch);let l=fract(t*6.2+g*.37);let s=g*41.+floor(t*6.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);if(ch<6u){let f=jan(${AZU+.2},${AZU+.5},${IG-.05},${IG},t);let an=TAU*m.x;return raio(id,CO+uni(an)*40.,CO+uni(an+.4)*(90.+120.*m.y),s,.9,1.6,mix(AZ,CI,m.z)*f*ci*2.);}let q=t-${IG};let f=sm(0.,.03,q)*sm(.9,.15,q);let an=TAU*m.x;return raio(id,CO+uni(an)*30.,CO+uni(an)*(200.+260.*m.y),s,.85,2.8,mix(CA,OU,m.z)*f*ci*2.3);}
 // luz azul que entra na brasa
 if(i<1600u){let q=fract(t*(.8+.8*a.z)+a.x);let f=jan(${AZU-.1},${AZU+.3},${IG-.15},${IG},t)*sin(PI*q);let an=n*2.4+q*1.2;let r=(1.-q)*(1.-q)*(130.+330.*b.x)+22.;let o=CO+uni(an)*r;return traco(o,o+uni(an+.3)*(4.+28.*(1.-q)*b.y),.5+1.3*b.z*b.z,select(mix(AZ,CI,b.y),LA,a.y>.88)*f*1.8);}
 // ignição
 if(i<2700u){let q=t-${IG}-.05*a.x;let D=.6+1.3*a.y;if(q<0.||q>D){return nada();}let an=n*2.4;let v=uni(an)*(120.+1000.*b.x*b.x);let k=(1.-exp(-q*2.3))/2.3;let o=CO+uni(an)*30.*b.z+v*k+vec2f(0.,110.*q*q);let w=v*exp(-q*2.3)+vec2f(0.,220.*q);return traco(o,o-w*.045,.7+1.7*b.y*b.y,mix(mix(CA,LA,a.z),OU,step(.6,b.z))*sm(D,D*.25,q)*2.1);}
 // faíscas que o sol solta para o alto
 if(i<3500u){let L=1.3+1.4*a.z;let p0=(t+a.x*6.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${NA+.35}){return nada();}let an=-PI*h1(n+s);let c=sC(t0);let r=sR(t0)*1.05+q*(60.+260.*b.x);let o=c+uni(an+.25*sin(q*4.+n))*r;if(o.y>HO){return nada();}return traco(o,o+uni(an)*(3.+16.*b.y),.5+1.3*b.z*b.z,mix(LA,OU,b.y)*sin(PI*q)*some(t)*1.5);}
 // pó ao longo das fitas
 if(i<4000u){let j=i%3u;let T=cT(j);let k=a.x;let q=t-(T-.62+.62*k)-.05;let D=.5+.8*a.y;if(q<0.||q>D){return nada();}let o=fita(j,sm(0.,1.,k),T-.3)+(b.xy-.5)*vec2f(26.,40.)*(1.+2.*q)+vec2f(0.,-26.*q);return traco(o,o+vec2f(-5.-9.*b.z,2.),.5+1.4*b.z*b.z,mix(LA,CL,b.y)*sm(D,D*.2,q)*1.8);}
 // cura: cruzes e centelhas que sobem de cada aliado
 if(i<4060u){let j=i%3u;let q=t-cT(j)-.15-1.0*a.x;let D=1.1+.5*a.y;if(q<0.||q>D){return nada();}let z=q/D;let o=POS(j)+vec2f((b.x-.5)*104.+6.*sin(q*5.+n),52.-150.*z*(.6+.6*b.y));return placa(o,(5.+7.*b.z)*sm(0.,.15,z)*sm(1.,.6,z),0.,1.,VD,10.,sm(0.,.15,z)*sm(1.,.6,z),0.,0.);}
 if(i<4500u){let j=i%3u;let L=.8+.8*a.z;let p0=(t-cT(j)+a.x*L)/L;let q=fract(p0);let s=floor(p0)*3.;if(t-q*L<cT(j)){return nada();}let g=TAU*h1(n+s);let o=POS(j)+vec2f(cos(g)*(56.+22.*b.x),sin(g)*(56.+22.*b.x)-80.*q);return traco(o,o+vec2f(0.,5.+13.*b.y),.5+1.2*b.z*b.z,select(OU,VD,a.y>.55)*sin(PI*q)*sm(${SO+.2},${SO-.5},t)*1.6);}
 // estrelas do escuro que viram brasas da manhã
 let L=2.4+1.8*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let s=floor(p0)*3.;let x=1280.*h1(n*1.7+s)+20.*sin(q*6.+n);let y=690.-650.*q*(.35+.75*b.x);let u0=vec2f(7.*cos(q*6.+n),-4.-8.*b.y);let k=sm(${IG},${IG+.5},t);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.3*pow(b.x,3.),mix(mix(AZ,CI,b.y)*.5,mix(CA,OU,b.y),k)*sin(PI*q)*sm(${FI-.1},${SO-.3},t)*sm(.1,.6,t)*(.6+1.*b.z));`,
desenho:`if(k.x<10.5){let a=abs(q);let d=max(min(max(a.x-.24,a.y-.80),max(a.y-.24,a.x-.80)),-9.);let m=sm(.05,-.05,d);return vec4f((c*(.75+.5*sm(.7,-.7,q.y))+vec3f(1.)*ga(d+.12,.09)*.7)*m*k.y+c*cauda(max(d,0.),.14)*.35*k.y*sm(1.,.75,max(a.x,a.y)),m*k.y);}`
})};
/* Sasuke · Susano Perfeito: chamas roxas, a caixa de costelas se fecha, as placas da armadura encaixam, as asas de lâmina abrem, o raio azul corre por tudo e a armadura se recolhe no corpo. só o efeito, sem rosto */
FX.sas=()=>{const FO=.20,CS=.85,PL=1.78,AS=2.38,RA=3.12,RE=4.28,CH=4.86,SO=6.6,FI=7.4;
return fxa({nome:"sas",dur:FI,n:5000,pesado:[2.6,3.6,5.0],
camera:`var s=.3*puls(t,${FO},4.)+.8*puls(t,${AS+.12},3.6)+.75*puls(t,${RA},5.)+.22*jan(${RA},${RA+.2},${RE-.1},${RE},t)+1.3*puls(t,${CH},3.6);for(var i=0;i<4;i++){s+=.35*puls(t,${PL+.12}+.13*f32(i),9.);}return vec4f(sin(t*97.)*6.*s,cos(t*83.)*7.*s,.03*puls(t,${AS+.1},3.),640.);`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.115,.050,.235),vec3f(.060,.130,.30),jan(${RA-.05},${RA+.25},${CH},${CH+.8},t)*.8)*(1.+.5*puls(t,${RA},3.)+.6*puls(t,${CH},3.)),.95*e);`,
onda:`let q=t-${CH};if(q>0.&&q<.9){return vec4f(EU,q*950.,1.3*exp(-q*3.));}let r=t-${AS+.1};if(r>0.&&r<.8){return vec4f(CB,r*900.,.8*exp(-r*3.5));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*(sm(1.1,.5,t)*.8+sm(${CH-.05},${CH+.1},t)),.7*puls(t,.2,5.)+.9*puls(t,${CH},3.),1.,.12*puls(t,${CH},4.));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const RX=vec3f(.40,.085,1.);const LI=vec3f(.86,.52,1.);const RO=vec3f(1.,.42,.92);const FU=vec3f(.085,.018,.27);const AZ=vec3f(.050,.40,1.);const CI=vec3f(.34,.92,1.);const BL=vec3f(.90,.97,1.);
const CB=vec2f(640.,330.);const PISO=560.;
fn rec(t:f32)->f32{return sm(${RE},${CH},t);}
fn cC(t:f32)->vec2f{let k=rec(t);return mix(CB+vec2f(0.,4.*sin(t*1.7)),EU,k*k)-vec2f(0.,70.*sin(PI*k));}
fn eS(t:f32)->f32{return mix(1.,.20,pow(rec(t),1.4))*(1.+.035*puls(t,${RA},5.));}
fn cor(t:f32)->f32{return sm(${RA},${RA+.55},t);}
fn hexa(p:vec2f)->vec3f{let s=vec2f(1.,1.7320508);let a=(fract(p/s+.5)-.5)*s;let b=(fract((p-s*.5)/s+.5)-.5)*s;let g=select(b,a,dot(a,a)<dot(b,b));let q=abs(g);return vec3f(.5-max(dot(q,s*.5),q.x),p-g);}
// tubo de osso: d = distância ao eixo com sinal, w = raio. luz de cima e contorno aceso
fn osso(d:f32,w:f32,x:f32,br:f32)->vec4f{let y=d/w;let m=sm(1.2,-1.2,abs(d)-w);let n=nv(vec2f(x*.004,y*.05+br)).r;let lu=.30+.80*sm(.95,-.75,y)+.75*ga(y+.42,.24);let c=mix(RX*.62,LI,sm(.4,1.5,lu))*lu*(.62+.7*n);return vec4f((c+LI*ga(abs(d)-w+1.,1.6)*.55)*m+RX*cauda(max(abs(d)-w,0.),6.)*.32*(1.-m),m*.96);}
// lâmina j da asa: x = giro, y = comprimento, zw = base
fn lam(j:f32,t:f32)->vec4f{let u0=j/7.;let q=t-${AS}-.035*j;let ab=select(1.-exp(-q*7.5)*cos(q*9.),0.,q<=0.);let ba=.035*sin(t*2.2+j*.35)*sat(ab);return vec4f(mix(-1.62,mix(-1.12,.30,pow(u0,.92)),ab)+ba,(372.-150.*u0*u0-46.*ga(u0,.12))*sm(0.,.30,q),92.+10.*sin(u0*PI),mix(-96.,34.,u0));}
/* a armadura inteira, no próprio tamanho. q = do centro do peito, y para baixo */
fn corpo(q:vec2f,t:f32)->vec4f{var o=vec4f(0.);let x=abs(q.x);let la=select(-1.,1.,q.x>0.);let cz=cor(t);let ri=sm(.0,1.,cz);
 // asas: oito lâminas de cada lado, a de baixo por cima
 if(t>${AS}&&x>50.){for(var j=0;j<8;j++){let fj=f32(j);let l=lam(fj,t);if(l.y<8.){continue;}let v=gira(vec2f(x,q.y)-l.zw,-l.x);let L=l.y;if(v.x<-20.||v.x>L+30.||abs(v.y)>46.){continue;}let k=v.x/L;let W=21.*(sm(-.02,.10,k)*(1.-.30*k))*sm(1.,.80,k)+.4;let y=v.y+7.*k*k*sin(k*2.);let d=max(abs(y)-W,max(-v.x,v.x-L));let m=sm(.9,-.9,d);
   let n=nv(vec2f(v.x*.0024-t*.05,y*.012+fj*.17));let face=step(0.,y);var c=mix(FU*.9,vec3f(.20,.060,.72),sm(.0,.9,k))*(.40+.85*n.r);c=mix(c,c*1.9+RX*.07,face);c+=RO*pow(sat(k),4.)*.26*(.5+.6*n.g);c+=mix(RX,LI,.55)*(ga(y,1.1)*.45+ga(d+1.4,1.2)*.95);let st=fract(v.x/34.);c*=1.-.35*ga((st-.5)*34.,1.2)*step(.12,k)*step(k,.8);
   let ch=sm(0.,1.,cz*1.6-k*.9);c+=(CI*(ga(y,1.8)*1.2+ga(d+1.6,1.8)*.55)+AZ*ga(y,8.)*.40)*ch*(.55+.65*ns(vec2f(v.x*.03-t*14.,fj)));let pu=ga(fract(k*.7-t*1.5+fj*.13)-.5,.045);c+=BL*pu*ga(y,5.)*1.6*ri;
   o=vec4f(o.rgb*(1.-m*.95)+c*m,1.-(1.-o.a)*(1.-m*.95));o=vec4f(o.rgb+mix(RX,AZ,ri*.6)*cauda(max(d,0.),7.)*.36*(1.-m)*sm(-.02,.1,k),o.a);}}
 // costelas de trás, coluna, costelas da frente
 let qc=t-${CS};if(qc>0.&&x<190.&&q.y<250.){
  for(var pa=0;pa<2;pa++){
   if(pa==1){let ca=sm(-150.,250.,q.y);let g=sm(0.,.35,qc);let sy=sm(-160.+420.*g,-190.+420.*g,q.y)*step(-140.,q.y);if(sy>0.&&x<22.){let ve=fract(q.y/19.);let w=(8.5+3.5*sin(ve*PI))*(1.1-.35*ca);let s=osso(q.x,w,q.y,.3);o=por(o,vec4f(s.rgb*(1.-.55*ga((ve-.02)*19.,1.8)),s.a),sy);}}
   for(var j=0;j<6;j++){let fj=f32(j);let z=qc-.10-.085*fj;if(z<0.){continue;}let W=array<f32,6>(82.,112.,127.,126.,112.,88.)[j];let H=23.+3.*fj;let v=vec2f(x,q.y-(-98.+33.*fj)-.20*x);let e=v/vec2f(W,H);let l=length(e);let gr=length(e/vec2f(W,H));let d=(l-1.)*l/max(gr,1e-4);if(abs(d)>26.){continue;}let fr=v.y>0.;if(fr!=(pa==1)){continue;}let a=atan2(e.y,e.x);let ang=select(a+PI*.5,PI*.5+a,fr);
    let g=sm(0.,.34,z)*3.5;let vis=sm(g,g-.35,ang);let ab=select(1.,sm(.12,.24,x/W),fr);let w=(7.4-2.2*select(0.,1.,!fr))*(.75+.25*sin(ang));let s=osso(d*select(-1.,1.,fr)*-1.,w,ang*W,fj*.17+f32(pa)*.4);let f=vis*ab*select(.55,1.,fr);o=por(o,s,f);o=vec4f(o.rgb+BL*ga(ang-g,.10)*ga(d,9.)*1.5*step(g,3.3)*ab,o.a);}}
  }
 // placas do peito: quatro fileiras que descem batendo
 for(var j=3;j>=0;j--){let fj=f32(j);let z=t-${PL}-.13*fj;if(z<-.0){continue;}let k=1.-q2(1.-sat(z/.14));let e=mix(1.9,1.,k);let p2=vec2f(x,q.y)/e;let top=-86.+44.*fj;let v=p2.y-top+.36*p2.x-10.;let Wj=126.-15.*fj;let bo=54.+5.*cos(p2.x/Wj*PI*3.);let d=max(max(p2.x-Wj+.20*v,-v),v-bo);let m=sm(1.,-1.,d)*k;if(d>30.){continue;}let n=nv(vec2f(p2.x*.0035+fj*.2,p2.y*.0045));let cel=fract(p2.x/31.+.5);let lx=abs(cel-.5)*31.;let kv=sat(v/bo);
  var c=mix(LI*.26,FU*1.0,sm(.0,.6,kv))*(.55+.75*n.r)+RX*.22*sm(.5,1.,kv)*n.g;c*=1.-.62*ga(15.5-lx,1.5);c+=mix(RX,LI,.6)*(ga(d+1.6,1.3)*.95+ga(v-9.,1.0)*.35)+RO*ga(v-bo+7.,2.)*.22;c+=BL*ga(length(vec2f(lx,v-22.)),2.4)*.8;let jo=sm(0.,1.,cz*1.5-.2*fj);c+=(CI*(ga(15.5-lx,1.6)*.75+ga(d+1.6,1.8)*.65))*jo*(.5+.7*ns(vec2f(p2.x*.05+t*9.,v*.05-t*12.)));c+=(LI*1.1+BL*.5)*puls(t,${PL+.12}+.13*fj,7.);
  o=por(o,vec4f(c*m,m*.93),1.);o=vec4f(o.rgb+RX*cauda(max(d,0.),7.)*.30*(1.-m)*k,o.a);}
 // ombreiras: três folhas curvas de cada lado
 for(var j=2;j>=0;j--){let fj=f32(j);let z=t-${PL+.34}-.07*fj;if(z<0.){continue;}let k=1.-q2(1.-sat(z/.16));let v=(vec2f(x,q.y)-vec2f(mix(230.,118.,k),-62.));let r=length(v*vec2f(1.,.92));let a=atan2(v.y,v.x);let R0=26.+25.*fj;let R1=R0+33.;let po=8.*sin((a+.4)*4.);let d=max(max(R0-r,r-R1-po*.5),max(-1.45-a,a-(.55-.1*fj))*r);if(d>26.){continue;}let m=sm(1.,-1.,d)*k;let kv=(r-R0)/33.;let n=nv(v*.004+fj*.3);var c=mix(LI*.32,FU*1.1,sm(0.,.7,kv))*(.55+.8*n.r);c+=mix(RX,LI,.6)*ga(d+1.5,1.3)*1.0+RO*ga(r-R1+6.,2.)*.35+CI*ga(d+1.5,1.8)*.7*ri+(LI+BL*.4)*puls(t,${PL+.46}+.07*fj,7.)*.8;o=por(o,vec4f(c*m,m*.94),1.);o=vec4f(o.rgb+RX*cauda(max(d,0.),7.)*.28*(1.-m)*k,o.a);}
 // gema do peito
 if(t>${PL+.5}){let v=vec2f(x,q.y+48.);let f=elast((t-${PL+.5})*1.5);let d=(x*.92+abs(q.y+48.)*.62)-17.*f;let m=sm(1.,-1.,d);let c=mix(LI,CI,ri)*(.55+.7*step(0.,q.x+(q.y+48.)*.4))+BL*ga(d+2.,1.4)*.9;o=por(o,vec4f(c*m,m),1.);o=vec4f(o.rgb+mix(RX,AZ,ri)*cauda(max(d,0.),13.+16.*ri)*(.55+.5*ri),o.a);}
 return o;}`,
campo:`var o=vec4f(0.);let k=rec(t);let c=cC(t);let S=eS(t);let q=(p-c)/S;let viv=sm(${CH+.22},${CH-.02},t);let cz=cor(t);
 let fo=sm(${FO},${FO+.5},t)*sm(${CH},${RE+.1},t);
 // chão: aro de fogo roxo e reflexo
 if(p.y>PISO-130.&&fo>0.){let w=vec2f(p.x-640.,(p.y-PISO-8.)*4.);let l=length(w);let a=atan2(w.y,w.x);let n=nv(uni(a+t*.25)*.24+vec2f(l*.0010-t*.22,t*.06));let R=250.*sm(${FO},${FO+.7},t);o=vec4f((RX*ga(l,R*1.25)*.42+mix(RX,LI,n.r)*ga(l-R*(.85+.25*n.g),9.)*1.1+RX*cauda(l-R*(.85+.25*n.g),30.)*.45*n.r+AZ*ga(l,R)*.45*cz)*fo,0.);
  let h=PISO+4.-p.y+sqrt(max(1.-w.x*w.x/(R*R+1.),0.))*R*.25*0.;let nn=nv(vec2f(p.x*.0042,p.y*.0040+t*.8));let f=sm(R*1.05,R*.85,abs(w.x))*sm(-6.,8.,h)*sm(118.*(.25+nn.r),10.,h);o=vec4f(o.rgb+mix(RX,LI,nn.g*nn.g*.6)*f*f*.55*fo,max(o.a,f*.25*fo));}
 if(p.y>PISO&&viv>0.&&t>${CS}&&k<.6){let m=vec2f(p.x+4.*sin(p.y*.31+t*3.),2.*PISO-p.y-(p.y-PISO)*.15);let s=corpo((m-c)/S,t);let f=.34*sm(725.,PISO,p.y)*sm(.6,.1,k);o=vec4f(o.rgb+s.rgb*f,o.a);}
 // manto de chamas atrás da armadura
 if(fo>0.){let v=vec2f(p.x-640.,PISO+58.-p.y);let g=sm(${FO+.1},${CS+.35},t);for(var i=0;i<3;i++){let fi=f32(i);let s=chama(v-vec2f((fi-1.)*105.*g,0.),(120.+30.*(1.-abs(fi-1.)))*(.35+.65*g),(300.+190.*(1.-abs(fi-1.)))*(.2+.8*g),t*.95+fi*.41,fi*1.7,FU*1.6,RX*.85,mix(RX,LI,.55)*1.0);let f=fo*(.85-.26*sm(${PL},${AS},t))*sm(PISO+34.,PISO-14.,p.y);o=vec4f(o.rgb*(1.-s.a*f*.7)+s.rgb*f,max(o.a,s.a*f*.8));}}
 // a armadura, com sombra das lâminas se movendo na hora de recolher
 if(viv>0.){let gl=length(q*vec2f(.8,1.));o=vec4f(o.rgb+mix(RX,AZ,cz*.6)*ga(gl,260.)*.22*sm(${CS},${PL},t)*viv,o.a);let s=corpo(q,t);o=vec4f(o.rgb*(1.-s.a*viv)+s.rgb*viv*(1.+1.2*k),1.-(1.-o.a)*(1.-s.a*viv));}
 // raio azul líquido que desce e entra no peito
 {let f=jan(${RA-.08},${RA},${RA+.45},${RA+.85},t);if(f>0.&&p.y<310.){let ti=floor(t*22.)*3.1;for(var i=0;i<2;i++){let fi=f32(i);let y=p.y;let x0=640.+(fi*2.-1.)*0.+(nr(y*.013+ti+fi*7.)*90.+nr(y*.038+ti*1.7)*28.)*sm(300.,150.,y);let w=(5.+17.*pow(ns(vec2f(y*.018,ti+fi*4.)),1.6))*select(.6,1.,i==0);let d=abs(p.x-x0)-w;let m=sm(1.,-1.,d)*sm(290.,270.,y);o=vec4f(o.rgb*(1.-m*f*.9)+f*(mix(CI,BL,sm(0.,-w*.7,d))*m*1.25+(CI*ga(d,3.)*1.2+AZ*cauda(max(d,0.),14.)*.75)*sm(300.,280.,y)),max(o.a,m*f));}}
  let v=p-vec2f(640.,282.);let q2=t-${RA};if(q2>0.&&k<=0.02){o=vec4f(o.rgb+sol(v,28.*exp(-q2*3.)+7.,AZ,t)*sm(1.3,.6,q2),o.a);}for(var i=0;i<2;i++){let z=(q2-.12*f32(i))/1.;if(z>0.&&z<1.){o=vec4f(o.rgb+jan(0.,.05,.3,1.,z)*aro(length(v*vec2f(1.,select(1.,2.8,i==1)))-40.-700.*(1.-pow(1.-z,2.4)),2.4)*select(CI,LI,i==1)*.75,o.a);}}}
 // estalo das asas abrindo
 {let z=(t-${AS+.06})/.9;if(z>0.&&z<1.){let v=p-CB;o=vec4f(o.rgb+jan(0.,.05,.25,1.,z)*aro(length(v*vec2f(.8,1.15))-120.-620.*(1.-pow(1.-z,2.4)),2.4)*LI*.7,o.a);}}
 return o;`,
frente:`var o=vec4f(0.);let q=t-${CH};if(q<-.02||abs(p.x-EU.x)>430.){return o;}let v=p-EU;let l=length(v);let a=atan2(v.y,v.x);let e=sm(0.,.12,q)*sm(${SO+.35},${SO-.35},t);
 o=vec4f((BL*ga(l,34.)*1.7+CI*ga(l,64.)*.9+RX*ga(l,130.)*.7)*exp(-max(q,0.)*5.5),0.);
 for(var i=0;i<2;i++){let z=(q-.08*f32(i))/.95;if(z>0.&&z<1.){o=vec4f(o.rgb+jan(0.,.06,.3,1.,z)*aro(l-50.-330.*(1.-pow(1.-z,2.5)),2.6)*select(CI,LI,i==1)*.9,0.);}}
 // BARREIRA: cúpula de células, viva na borda
 let R=96.*elast(q*1.15);if(l<R+40.&&R>4.){let k=l/R;let z=sqrt(max(1.-k*k,0.));let s=v/(.55+.6*z)/25.;let h=hexa(s+vec2f(0.,t*.10));let id=h2(floor(h.yz*2.+.5)+3.);let li=sm(.095,.0,h.x);let pu=ga(fract(q*.55)*2.6-k*1.0-.2,.22);let br=step(.72,id)*(.5+.5*sin(t*3.+id*40.));let de=step(l,R);let bo=pow(sat(k),4.);
  o=vec4f(o.rgb+e*de*(mix(RX,LI,.55)*li*(.18+.75*bo+.9*pu)+AZ*sm(.0,.5,h.x)*(br*.22+pu*.3)*(.3+bo)+CI*li*pu*.8+RX*bo*.30),max(o.a,.10*e*de*bo));o=vec4f(o.rgb+e*(LI*ga(l-R,2.2)*1.15+RX*cauda(l-R,9.)*.55+BL*ga(l-R,3.)*pow(sat(cos(a+2.2)),10.)*1.3+CI*ga(l-R,2.)*pow(sat(cos(a-t*2.4)),20.)*1.6),o.a);
  let hl=length((v-vec2f(-34.,-46.))*vec2f(1.,1.7));o=vec4f(o.rgb+BL*ga(hl,17.)*.20*e,o.a);}
 // ARMADURA: oito placas que giram por fora
 {let N=8.;let g=a+t*.75;let id=floor(g/TAU*N+.5);let r2=(fract(g/TAU*N+.5)-.5)/N*TAU;let u2=uni(r2)*l;let en=1.-q2(1.-sat((q-.10-.045*(id%8.+8.)%8.*.0)/.3));let D=mix(230.,124.,en);let w=vec2f(u2.x-D,u2.y);let d=max(max(abs(w.y)-(19.-w.x*.16),abs(w.x)-11.),(abs(w.x)+abs(w.y)*.9)-22.);let m=sm(1.,-1.,d)*en*e;let c=mix(LI*.62,FU*1.6,sm(-9.,10.,w.x))+LI*ga(d+1.6,1.4)*1.1+CI*ga(w.y,1.3)*.55;o=vec4f(o.rgb*(1.-m*.92)+c*m+RX*cauda(max(d,0.),6.)*.35*en*e*(1.-m)*step(l,190.),max(o.a,m*.92));}
 return o;`,
parte:`
 let k=rec(t);
 // relâmpagos azuis pela armadura
 if(i<1008u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.4+g*.37);let s=g*41.+floor(t*6.4+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.10,.45,1.,l);
  if(ch<12u){let f=jan(${RA},${RA+.1},${RE},${RE+.2},t);let j=floor(m.x*8.);let L=lam(j,t);let la=select(-1.,1.,ch%2u==0u);let d=uni(L.x);let A=L.zw+d*L.y*m.y*.7;let B=L.zw+d*L.y*min(m.y*.7+.3+.2*m.z,1.05)+vec2f(0.,(m.z-.5)*70.);return raio(id,cC(t)+A*vec2f(la,1.)*eS(t),cC(t)+B*vec2f(la,1.)*eS(t),s,.9,2.,mix(AZ,CI,m.z)*f*ci*2.);}
  if(ch<16u){let f=jan(${RA},${RA+.06},${RA+.7},${RA+1.},t);let an=TAU*m.x;return raio(id,vec2f(640.,282.)+uni(an)*24.,vec2f(640.,282.)+uni(an)*(130.+190.*m.y),s,.9,2.4,mix(AZ,CI,m.z)*f*ci*2.1);}
  let q=t-${CH};let f=sm(0.,.03,q)*sm(.8,.15,q);let an=TAU*m.x;return raio(id,EU+uni(an)*60.,EU+uni(an)*(150.+170.*m.y),s,.85,2.4,mix(CI,LI,step(.5,m.z))*f*2.1);}
 // línguas soltas e brasas do fogo roxo
 if(i<1900u){let L=.7+.9*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${FO+.1}||t0>${RE}){return nada();}let g=sm(${FO},${FO+.7},t0);let x=640.+(h1(n*1.7+s)-.5)*520.*g;let y=PISO+10.-(120.+430.*b.x)*q;let o=vec2f(x+22.*sin(q*6.+n)-(x-640.)*.30*q,y);return traco(o,o+vec2f(4.*cos(q*6.+n),7.+18.*b.y),.6+1.7*b.z*b.z,mix(mix(RX,LI,b.y*b.y),RO,step(.88,a.y)*.7)*sin(PI*q)*(1.35-.65*sm(${PL},${AS},t)*step(abs(o.x-640.),210.)));}
 // luz do corpo dela até o centro
 if(i<2200u){let q=t-.12-.55*a.x;let D=.55+.3*a.y;if(q<0.||q>D){return nada();}let z=q/D;let e=z*z*(3.-2.*z);let o=mix(EU,vec2f(640.,PISO-60.-180.*b.x),e)+vec2f(0.,(b.y-.5)*150.*sin(PI*z)+40.*sin(z*7.+n)*(1.-z));return traco(o,o-vec2f(26.+30.*b.z,0.)*sin(PI*z),.6+1.5*b.z*b.z,mix(RX,LI,b.y)*sin(PI*z)*1.8);}
 // faíscas de cada placa que encaixa
 if(i<2800u){let j=f32(i%6u);let T=select(${PL+.12}+.13*j,${PL+.47}+.05*(j-4.),j>3.5);let q=t-T;let D=.35+.6*a.y;if(q<0.||q>D){return nada();}let la=select(-1.,1.,a.x>.5);let o0=select(CB+vec2f(la*126.*a.z,-70.+44.*j+30.*a.z),CB+vec2f(la*150.,-80.),j>3.5);let v=uni(n*2.4)*(70.+430.*b.x*b.x)+vec2f(la*70.,-60.);let e=(1.-exp(-q*3.))/3.;let o=o0+v*e+vec2f(0.,300.*q*q);return traco(o,o-(v*exp(-q*3.)+vec2f(0.,600.*q))*.035,.5+1.4*b.y*b.y,mix(LI,BL,b.z)*sm(D,D*.25,q)*1.9);}
 // asas abrindo: lascas de luz jogadas para fora
 if(i<3300u){let q=t-${AS+.05}-.12*a.x;let D=.6+.9*a.y;if(q<0.||q>D){return nada();}let la=select(-1.,1.,b.x>.5);let j=floor(a.z*8.);let L=lam(j,${AS+.7});let d=uni(L.x);let v=vec2f(la*d.x,d.y)*(200.+520.*b.y);let e=(1.-exp(-q*2.6))/2.6;let o=CB+vec2f(la*(L.z+d.x*L.y*b.z),L.w+d.y*L.y*b.z)+v*e*.6+vec2f(0.,110.*q*q);return traco(o,o-v*.045*exp(-q*2.6),.5+1.5*b.z*b.z,mix(RX,LI,b.y)*sm(D,D*.25,q)*1.9);}
 // respingos do raio azul
 if(i<3900u){let q=t-${RA}-.45*a.x*a.x;let D=.45+.8*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(110.+720.*b.x*b.x)+vec2f(0.,-60.);let e=(1.-exp(-q*2.4))/2.4;let o=vec2f(640.,282.)+v*e+vec2f(0.,300.*q*q);let w=v*exp(-q*2.4)+vec2f(0.,600.*q);return traco(o,o-w*.035,.6+1.6*b.y*b.y,mix(AZ,CI,b.z)*sm(D,D*.25,q)*2.1);}
 // tudo recolhido: rastro até o corpo
 if(i<4350u){let q=t-${RE}-.38*a.x;let D=.30+.25*a.y;if(q<0.||q>D){return nada();}let z=q/D;let A=CB+vec2f((b.x-.5)*620.,(b.y-.5)*330.);let o=mix(A,EU,z*z)-vec2f(0.,60.*sin(PI*z));let z2=max(z-.10,0.);let o2=mix(A,EU,z2*z2)-vec2f(0.,60.*sin(PI*z2));return traco(o,o2,.6+1.5*b.z*b.z,mix(mix(RX,LI,b.y),CI,step(.6,b.z))*sm(0.,.2,z)*2.);}
 if(i<4650u){let q=t-${CH}-.04*a.x;let D=.5+1.*a.y;if(q<0.||q>D){return nada();}let v=uni(n*2.4)*(100.+640.*b.x*b.x);let e=(1.-exp(-q*2.6))/2.6;let o=EU+uni(n*2.4)*50.*b.z+v*e+vec2f(0.,90.*q*q);return traco(o,o-v*.05*exp(-q*2.6),.6+1.5*b.y*b.y,mix(select(RX,CI,b.z>.5),BL,.25*b.y)*sm(D,D*.25,q)*2.);}
 let L=2.2+1.7*a.z;let p0=(t+a.x*8.)/L;let q=fract(p0);let s=floor(p0)*3.;let x=1280.*h1(n*1.7+s)+26.*sin(q*7.+n);let y=690.-650.*q*(.4+.7*b.x);let u0=vec2f(9.*cos(q*7.+n),-5.-9.*b.y);return traco(vec2f(x,y),vec2f(x,y)+u0*(.3+b.z),.5+1.5*pow(b.x,3.),mix(mix(RX,LI,b.y),CI,step(.75,b.z)*cor(t))*sin(PI*q)*sm(${FI-.1},${SO-.3},t)*sm(.1,.7,t)*(.6+1.*b.z));`
})};
/* Naruto · Kuramaaaaa!!!: o selo em espiral gira no chão, o chakra vaza, nove caudas de luz rompem uma a uma, se fecham num casulo dourado e viram o manto no corpo. só o efeito */
FX.nar=()=>{const SE=.20,VA=.95,CA=1.42,AB=2.62,FE=3.55,CH=4.30,SO=6.5,FI=7.3;
return fxa({nome:"nar",dur:FI,n:5000,rocha:1,pesado:[2.4,3.4,4.4],
camera:`var s=.9*puls(t,${AB},3.)+1.2*puls(t,${CH},3.6)+.15*jan(${CA},${AB},${FE},${CH},t);for(var i=0;i<9;i++){s+=.22*puls(t,${CA}+.12*f32(i),9.);}return vec4f(sin(t*97.)*6.*s,cos(t*83.)*7.*s,.03*puls(t,${AB},3.),640.);`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.13,.050,.040),vec3f(.28,.125,.035),sm(${VA},${AB},t))*(1.+.5*puls(t,${AB},2.5)+.5*puls(t,${CH},3.)),.95*e);`,
onda:`let q=t-${AB};if(q>0.&&q<.9){return vec4f(CB,q*950.,1.1*exp(-q*3.));}let r=t-${CH};if(r>0.&&r<.8){return vec4f(EU,r*950.,1.2*exp(-r*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*(sm(1.1,.5,t)*.8+sm(${CH-.05},${CH+.1},t)),.7*puls(t,.2,5.)+.9*puls(t,${CH},3.),1.,.12*puls(t,${CH},4.));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const VE=vec3f(.85,.060,.010);const LA=vec3f(1.,.34,.030);const OU=vec3f(1.,.70,.11);const CL=vec3f(1.,.95,.62);const PR=vec3f(.050,.012,.008);
const CB=vec2f(640.,520.);const PISO=560.;
fn fecha(t:f32)->f32{return sm(${FE-.30},${FE+.42},t);}
fn cresce(j:f32,t:f32)->f32{let q=t-${CA}-.12*j;return select(1.-exp(-q*5.)*cos(q*6.5),0.,q<=0.)*(1.-sm(${FE+.42},${CH-.02},t));}
// ordem de saída: do meio para as pontas
fn lug(j:f32)->f32{let h=ceil(j*.5);return select(-h,h,(i32(j)&1)==1);}
fn cauAng(j:f32,k:f32,t:f32)->f32{let l=lug(j);let f=fecha(t);let ab=sm(${CA}+.12*j,${CA+.8}+.12*j,t);let base=-PI*.5+l*.318*(.35+.65*ab);let on=(.20*sin(k*4.6-t*3.1+j*1.9)+.09*sin(k*9.-t*4.7+j*3.))*k*(1.-.6*f);return base+on+sign(l+.01)*.22*k*k*(1.-f)-sign(l+.01)*f*(l*sign(l+.01)*.20+.30)*pow(k,1.6);}
// vírgula do selo: cabeça redonda e rabo que afina
fn virg(q:vec2f,r:f32)->f32{let a=length(q)-r;let v=q-vec2f(0.,-r*.1);let an=atan2(v.y,v.x);let c=length(q-vec2f(-r*.9,-r*.35));let ta=max(abs(c-r*1.25)-r*.62*sat(1.-(-q.y/r-.0)*.55),max(q.y,-q.x*.4-r*1.0));return min(a,max(ta,-q.y-r*2.1));}`,
campo:`var o=vec4f(0.);let viv=sm(${CH+.05},${CH-.15},t);let f=fecha(t);
 // selo no chão: espiral, aros e marcas que giram
 {let on=.85*sm(${SE},${SE+.35},t)*sm(${CH+.3},${CH-.2},t);if(on>0.&&p.y>430.){let w=vec2f(p.x-CB.x,(p.y-PISO-14.)*3.5);let l=length(w);let a=atan2(w.y,w.x);let R=300.*elast((t-${SE})*.8);let g=t*.9+2.4*sm(${VA},${CA},t);let pr=sm(0.,1.,(t-${SE})*1.3);let n=nv(vec2f(p.x*.002,p.y*.008+t*.05));
  let sp=fract((a+g)/TAU+pow(l/110.,.8)*1.15)-.5;let li=ga(sp,.055)*sm(118.,100.,l)*sm(4.,14.,l);var ma=0.;let u0=(a-g*.6)/TAU*8.;let fu=(fract(u0)-.5)/8.*TAU*l;let lr=l-R*.68;ma+=sm(4.,1.,abs(fu)-(5.+5.*step(.5,h1(floor(u0)*3.))))*sm(34.,28.,abs(lr))*(.35+.65*step(.42,fract(lr*.075+h1(floor(u0)+2.))));
  let ar=ga(l-R,3.2)+ga(l-R*.92,1.8)*.7+ga(l-R*.45,2.6)+ga(l-R*.40,1.4)*.6;let q=(li*1.3+ma*.55+ar)*pr*sm(R*1.1,R*.9,l*.9);o=vec4f(OU*q*1.05+LA*(cauda(l-R,14.)*.40+cauda(l-R*.45,12.)*.25)*pr+LA*ga(l,R*.8)*(.25+.55*sm(${VA},${CA},t))*(.7+.6*n.r),0.);o*=on;}}
 // chakra que vaza do selo antes de romper
 {let e=sm(${VA},${CA},t)*sm(${AB+.3},${CA+.5},t);if(e>0.){let s=chama(vec2f(p.x-CB.x,PISO+26.-p.y),150.,(150.+90.*sm(${CA},${AB},t))*e+10.,t*1.1,.3,VE*.8,LA,OU);o=por(o,s,e*.8*sm(PISO+22.,PISO-8.,p.y));}}
 // nove caudas. cada uma é uma faixa de fogo dourado com miolo claro e marca escura que corre
 if(viv>0.&&t>${CA}){let v=p-CB;let r=length(v);let a0=atan2(v.y,v.x);if(p.y<PISO+30.){
  o=vec4f(o.rgb+(LA*ga(r,330.)*.13+VE*ga(r,460.)*.16)*sm(${CA},${AB},t)*viv*sm(PISO+30.,PISO-60.,p.y),o.a);
  for(var jj=8;jj>=0;jj--){let j=f32(jj);let g=cresce(j,t);if(g<=.02){continue;}let L=(455.+34.*sin(j*2.3)-12.*abs(lug(j)))*g*(1.-.16*f);let k=r/L;if(k>1.06){continue;}let c=cauAng(j,k,t);let da=(fract((a0-c)/TAU+.5)-.5)*TAU;let e=.012/L*80.;let sl=(cauAng(j,k+e,t)-c)/e*k;let d0=da*r/sqrt(1.+sl*sl*.55);
   let n=nv(vec2f(k*.75-t*.62+j*.21,d0*.0042+j*.13));let n2=nv(vec2f(k*1.9-t*1.25,d0*.010+j*.37));let W=(5.+33.*pow(sin(PI*pow(sat(k),.72)),.85))*sm(1.04,.80,k)*(.80+.30*n.r);let d=abs(d0)-W+9.*(n2.r-.5)*sm(.2,.7,k);if(d>60.){continue;}let m=sm(1.4,-1.4,d);let y=d0/max(W,1.);
   var cc=mix(VE*.75,LA,sm(1.05,.55,abs(y)+.45*(n.g-.5)));cc=mix(cc,OU*.92,sm(.66,.10,abs(y-.12)+.60*(n2.g-.5)));cc=mix(cc,CL*.95,sm(.24,.0,abs(y-.10)+.55*(n.b-.30))*.60);cc*=.30+.70*sm(.0,.55,k);let ve=pow(1.-abs(n2.b*2.-1.),7.);cc+=OU*ve*.30;
   // marca escura: listra que segue o corpo e um laço perto da ponta
   let ma=sm(.10,.03,abs(y+.52-.10*sin(k*13.-t*2.)))*sm(.16,.26,k)*sm(.78,.66,k);let la=ga(length(vec2f((k-.82)*L,d0*1.1))-W*.62,2.6)*step(k,.9);cc=mix(cc,PR,sat(ma*.85+la*.6));cc+=CL*puls(t,${CA}+.12*j,3.5)*.6;
   o=vec4f(o.rgb*(1.-m*.96)+cc*m*viv,1.-(1.-o.a)*(1.-m*.96*viv));o=vec4f(o.rgb+(LA*ga(d-1.,2.2)*.60+VE*cauda(max(d,0.),11.)*.34)*(1.-m*.8)*viv*sm(1.05,.9,k),o.a);}
  // raiz das caudas e o casulo quando elas se fecham
  o=vec4f(o.rgb+(sol(v+vec2f(0.,26.),8.+8.*puls(t,${AB},3.),LA,t)*.5)*sm(PISO+30.,PISO-30.,p.y)*sm(${CA},${CA+.3},t)*viv,o.a);let c2=length(v+vec2f(0.,190.));o=vec4f(o.rgb+(CL*ga(c2,46.+20.*f)*.9+LA*ga(c2,170.)*.40)*pow(f,3.)*viv,o.a);}}
 // rugido: ondas de pressão quando a última sai
 {let q=t-${AB};if(q>0.&&q<1.4){let v=p-CB+vec2f(0.,150.);for(var i=0;i<3;i++){let l=length(v*vec2f(1.,select(1.,2.6,i==1)));o=vec4f(o.rgb+abreAro(l,(q-.12*f32(i))/1.1,60.,860.,2.6)*select(OU,VE*1.3,i==1)*.8,o.a);}}}
 return o;`,
frente:`var o=vec4f(0.);
 // o casulo vira um cometa até o corpo
 {let q=(t-${FE+.42})/${(CH-FE-.42).toFixed(2)};if(q>0.&&q<1.1){let k=sat(q);let A=CB-vec2f(0.,190.);let c=mix(A,EU,k*k)-vec2f(0.,80.*sin(PI*k));o=vec4f(sol(p-c,30.*sm(0.,.3,q)*(1.-.3*k),LA,t)*sm(1.1,1.,q),0.);}}
 let q=t-${CH};if(q<0.||abs(p.x-EU.x)>470.){return o;}let v=p-EU;let l=length(v);let a=atan2(v.y,v.x);let e=sm(0.,.12,q)*sm(${SO+.35},${SO-.35},t);
 o=vec4f(o.rgb+(CL*ga(l,36.)*1.7+OU*ga(l,80.)*.9)*exp(-q*5.)+abreAro(l,q/.95,50.,340.,2.6)*OU+abreAro(l,(q-.1)/.95,40.,260.,2.)*VE*1.2,0.);
 // manto de chakra: chama lisa e curta em volta do retrato
 {let s=chama(vec2f(v.x,86.-v.y),92.,250.,t*.95,.6,VE*.8,LA,OU);let b=oco(v,52.);o=por(o,s,e*.82*b);}
 // nove vírgulas em órbita
 {let N=9.;let g=(a-t*.8)/TAU*N;let r2=(fract(g+.5)-.5)/N*TAU;let u2=vec2f(sin(r2),-cos(r2))*l;let D=mix(230.,104.,1.-pow(1.-sat(q/.45),3.));let w=u2-vec2f(0.,-D);let d=virg(w,10.5);let m=sm(1.,-1.,d)*e;o=vec4f(o.rgb*(1.-m)+PR*m+(OU*ga(d-1.8,1.5)*1.25+LA*cauda(max(d,0.),6.)*.55)*e*(1.-m)*step(abs(l-D),40.),max(o.a,m));o=vec4f(o.rgb+OU*ga(l-D,1.1)*.45*e,o.a);}
 return o;`,
parte:`
 // bolhas e brasas que sobem do selo
 if(i<900u){let L=.8+.9*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${SE+.3}||t0>${FE+.3}){return nada();}let g=TAU*h1(n+s);let r=270.*sqrt(h1(n*2.+s));let o=vec2f(CB.x+cos(g)*r*(1.-.4*q)+14.*sin(q*8.+n),PISO+14.+sin(g)*r*.28-(90.+360.*b.x)*q);return traco(o,o+vec2f(3.*cos(q*8.+n),6.+15.*b.y),.6+1.7*b.z*b.z,mix(LA,OU,b.y*b.y)*sin(PI*q)*(1.5-.9*sm(${CA},${AB},t)));}
 // relâmpago vermelho do vazamento
 if(i<1380u){let id=(i-900u)%48u;let ch=(i-900u)/48u;let g=f32(ch);let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);let f=jan(${VA},${VA+.2},${FE},${FE+.3},t)*step(.3,m.z);let x=CB.x+(m.x-.5)*300.;return raio(id,vec2f(x,PISO),vec2f(x+(m.y-.5)*200.,PISO-90.-190.*m.z),s,.9,1.8,mix(VE*1.3,OU,m.y)*f*ci*2.);}
 // fagulhas que saem de cada cauda
 if(i<2700u){let j=f32(i%9u);let L=.5+.6*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;let g=cresce(j,t0);if(g<.2||t0>${CH-.2}){return nada();}let k=.25+.75*h1(n+s);let Lc=405.*g;let an=cauAng(j,k,t0);let o0=CB+uni(an)*k*Lc;let sd=select(-1.,1.,b.x>.5);let v=vec2f(-sin(an),cos(an))*sd*(30.+90.*b.y)+vec2f(0.,-60.);let o=o0+v*q*L+uni(an)*30.*q;return traco(o,o-v*.07,.4+1.2*b.z*b.z,mix(LA,OU,b.y)*(1.-q)*1.1*step(.45,b.x));}
 if(i<3300u){return fagulha(n,a,b,t-${AB}-.04*a.x,CB-vec2f(0.,120.),1100.,120.,1.4,mix(LA,CL,b.z*b.z));}
 if(i<3360u){return entulho(n,a,b,t-${CA}-1.0*a.x,vec2f(640.,PISO),520.,vec3f(.22,.13,.08),.9);}
 // recolhimento
 if(i<3900u){let q=t-${FE}-.50*a.x;let D=.35+.2*a.y;if(q<0.||q>D){return nada();}let z=q/D;let A=CB-vec2f((b.x-.5)*620.,30.+330.*b.y);let B=mix(CB-vec2f(0.,190.),EU,sm(${FE+.4},${CH},t));let o=mix(A,B,z*z);let o2=mix(A,B,max(z-.1,0.)*max(z-.1,0.));return traco(o,o2,.6+1.5*b.z*b.z,mix(LA,CL,b.y)*sm(0.,.2,z)*1.9);}
 if(i<4400u){return fagulha(n,a,b,t-${CH}-.03*a.x,EU,760.,90.,1.2,mix(LA,CL,b.z*b.z));}
 return poeira(n,a,b,t,mix(LA,OU,b.y),sm(.1,.7,t)*sm(${FI-.1},${SO-.3},t));`
})};
/* Boruto · Karma Rasengan: o Karma acende em linhas retas, a esfera gira e cresce, é atirada, mói o alvo e abre uma cúpula com coluna de luz. só o efeito */
FX.bo=()=>{const KA=.18,ES=.85,LV=2.10,LC=2.62,HI=3.08,EX=3.98,SO=6.4,FI=7.2;
return fxa({nome:"bo",dur:FI,n:5200,rocha:1,fumo:1,pesado:[2.0,3.6,4.2],
camera:`var s=.2*sm(${ES},${LC},t)*step(t,${LC})+.9*puls(t,${HI},4.)+.55*jan(${HI},${HI+.1},${EX-.05},${EX},t)+2.3*puls(t,${EX},2.4);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*8.*s,.05*puls(t,${EX},2.8),mix(420.,980.,sm(${LC},${HI},t)));`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.12,.060,.23),vec3f(.055,.14,.32),sm(${ES},${LV},t))*(1.+.8*puls(t,${EX},2.)),.95*e);`,
onda:`let q=t-${EX};if(q>0.&&q<1.1){return vec4f(CB-vec2f(0.,60.),q*1050.,1.7*exp(-q*2.4));}let r=t-${HI};if(r>0.&&r<.9){return vec4f(CB-vec2f(0.,140.),fract(r*3.)*330.,.6*sin(PI*fract(r*3.)));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(3.2,2.6,t),.6*puls(t,.2,5.),1.,0.);}if(i==4u){let f=puls(t,${EX},3.);return vec4f(.4*e,.6*puls(t,${HI},5.)+f,1.-.92*sm(${HI-.05},${HI+.06},t)*sm(${EX+1.4},${EX+.8},t),.07*jan(${HI},${HI+.05},${EX},${EX+.1},t)+.24*f);}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const AZ=vec3f(.040,.33,1.);const CI=vec3f(.24,.84,1.);const BC=vec3f(.86,.97,1.);const RX=vec3f(.46,.14,1.);const NO=vec3f(.012,.045,.20);
const CB=vec2f(1080.,560.);const PISO=560.;
fn bR(t:f32)->f32{let a=6.+66.*sm(${ES},${LV-.2},t)+34.*sm(${LV-.2},${LC},t);let q=max(t-${HI},0.);return a+62.*sm(0.,.75,q)+5.*sin(t*33.)*sm(${ES},${LV},t);}
fn bC(t:f32)->vec2f{let u0=sm(${LV-.35},${LC-.05},t);let A=mix(vec2f(262.,330.),vec2f(330.,196.),u0);let k=sat((t-${LC})/${(HI-LC).toFixed(2)});let e=k*k;let B=vec2f(1072.,372.);return mix(A,B,e)-vec2f(0.,46.*sin(PI*k))-vec2f(38.*jan(${LC-.20},${LC-.05},${LC},${LC+.1},t),0.)+vec2f(5.*sin(t*51.),4.*cos(t*43.))*step(${HI},t);}
// esfera: casca, fios que dão a volta e miolo que torce
fn rasen(v:vec2f,R:f32,t:f32)->vec4f{let r=length(v);if(r>R*3.2||R<2.){return vec4f(0.);}let k=r/R;let a=atan2(v.y,v.x);let z=sqrt(max(1.-k*k,0.));var c=vec3f(0.);let m=sm(1.015,.985,k);
 let n=nv(uni(a+k*2.6-t*9.)*k*.19+vec2f(t*.11,0.));let n2=nv(uni(a-k*1.8+t*12.)*k*.42+vec2f(.3,t*.2));let to=sin(a*3.+k*7.5-t*21.+n.r*2.4);let t2=sin(a*5.-k*9.+t*27.+n2.r*2.);
 c+=m*(mix(NO*1.6,AZ,.35+.65*n.r)*(.55+.55*(1.-z))+CI*pow(sat(to),5.)*.55*sm(.05,.4,k)+BC*pow(sat(t2),14.)*.42*sm(.1,.5,k)+CI*pow(1.-z,3.)*.9);
 for(var i=0;i<9;i++){let fi=f32(i);let e=gira(v,fi*.698+t*(1.3+.25*fi)*select(1.,-1.,(i&1)==1));let sq=max(abs(sin(t*(5.+.7*fi)+fi*1.7)),.06);let d=(length(vec2f(e.x,e.y/sq))-R*(.985-.03*f32(i%3)))*mix(sq,1.,sat(abs(e.x)/R));let ang=atan2(e.y/sq,e.x);let ra=.25+.9*pow(sat(.5+.5*cos(ang-t*(16.+fi))),3.);c+=(BC*ga(d,1.0+R*.004)*.95+CI*ga(d,3.+R*.012)*.45)*ra;}
 c+=BC*(ga(r,R*.20)*1.7+ga(r,R*.40)*.55)+BC*ga(r-R,1.4+R*.012)*.75;let fo=max(r-R,0.);c+=(CI*cauda(fo,R*.13)*.55+AZ*cauda(fo,R*.48)*.50)*(1.-m)*sm(3.2,1.7,k);
 // fiapos de vento que escapam
 let n3=nv(vec2f(a/TAU*1.-t*1.6+k*.35,k*.22));c+=(CI*pow(sat(n3.b),6.)*ga(k-1.18,.16)*.7+BC*pow(sat(n3.r),10.)*ga(k-1.10,.10)*.7)*(1.-m);return vec4f(c,m*.93);}
// circuito do Karma: anda em ângulos retos. devolve luz
fn karma(q:vec2f,t:f32,pr:f32)->f32{var s=0.;for(var i=0;i<6;i++){let fi=f32(i);let sd=select(-1.,1.,(i&1)==1);let y0=(fi-2.5)*13.;let q1=vec2f(q.x,q.y-y0);let L1=26.+22.*h1(fi*3.);let dy=sd*(16.+20.*h1(fi*7.));let L2=30.+36.*h1(fi*5.);let a=max(abs(q1.y),max(-q1.x,q1.x-L1));let b=max(abs(q1.x-L1),max(min(dy,0.)-q1.y,q1.y-max(dy,0.)));let c=max(abs(q1.y-dy),max(L1-q1.x,q1.x-L1-L2));let to=L1+abs(dy)+L2;var pa=1e3;var d=1e3;if(a<d){d=a;pa=q1.x;}if(b<d){d=b;pa=L1+abs(q1.y);}if(c<d){d=c;pa=L1+abs(dy)+q1.x-L1;}let v=step(pa,pr*to);s+=v*(ga(max(d-1.6,0.),1.2)+.35*cauda(max(d-1.6,0.),5.))*(.65+.9*ga(fract(pa/to-t*1.4+fi*.2)-.5,.09));let ed=vec2f(L1+L2+5.,y0+dy);let dq=max(abs(q.x-ed.x),abs(q.y-ed.y))-4.5;s+=step(.98,pr)*(ga(max(dq,0.),1.4));}return s;}`,
campo:`var o=vec4f(0.);let c=bC(t);let R=bR(t);let on=sm(${ES},${ES+.12},t)*step(t,${EX});let v=p-c;let r=length(v);
 // Karma: linhas do corpo até a mão
 {let f=sm(${KA},${KA+.15},t)*sm(${LV+.4},${LV},t);if(f>0.&&p.x<460.&&abs(p.y-350.)<170.){let pr=sm(${KA},${ES+.1},t);var s=karma(vec2f(p.x-232.,p.y-350.),t,pr)*.9+karma(gira(vec2f(p.x-150.,p.y-350.),PI),t+.4,pr*.85)*.7;let pul=1.+.6*puls(t,${ES},4.);o=vec4f((mix(AZ,CI,.55)*s*1.15+BC*s*s*.25)*f*pul,0.);}
  if(t<${ES+.2}){o=vec4f(o.rgb+sol(p-vec2f(262.,330.),11.*sm(${KA+.3},${ES},t)*sm(${ES+.2},${ES},t),CI,t),o.a);}}
 // chão: luz, vento em espiral e sulcos
 if(p.y>450.){let oP=o;let w=vec2f(p.x-c.x,(p.y-PISO-12.)*3.6);let l=length(w);let h=sat(1.-(PISO-c.y-R)/330.);o=vec4f(o.rgb+(AZ*ga(l,R*2.6)*.55+CI*ga(l,R*1.1)*.35)*on*(.25+.9*h*h),o.a);
  let a=atan2(w.y,w.x);let mo=jan(${HI},${HI+.15},${EX-.02},${EX},t);if(mo>0.){let s=sin(a*3.+l*.030-t*24.);o=vec4f(o.rgb+(CI*pow(sat(s),6.)*.6+BC*pow(sat(sin(a*7.+l*.05-t*38.)),16.)*.6)*ga(l-150.,150.)*mo,o.a);}
  let q=t-${HI};if(q>0.){let k=racha(p,vec2f(CB.x,PISO+12.),q,300.);let s=sm(${SO+.1},${SO-1.1},t);o=sobre(o,NO*.35,sm(300.,90.,k.y)*.7*sm(0.,.1,q)*s);o=vec4f(o.rgb+(AZ*k.x*1.1+BC*k.x*k.x*.16)*s*(.55+.7*exp(-max(t-${EX},0.)*1.2)),o.a);}
  if(p.y>PISO&&on>0.){let m=vec2f(p.x+4.*sin(p.y*.33+t*4.),2.*PISO-p.y-(p.y-PISO)*.4)-c;let s=rasen(m,R,t);o=vec4f(o.rgb+s.rgb*.34*sm(725.,PISO,p.y)*on,o.a);}o=mix(oP,o,sm(450.,450.+48.,p.y));}
 // aros achatados que giram em volta enquanto carrega
 {let f=sm(${ES+.3},${LV},t)*step(t,${EX});if(f>0.&&r<R*2.6){for(var i=0;i<3;i++){let fi=f32(i);let e=gira(v,-.5+.5*fi+.35*sin(t*2.+fi));let l=length(e*vec2f(1.,3.6))-R*(1.32+.24*fi);let a=atan2(e.y*3.6,e.x);let fr=select(.30,1.,e.y>0.);let ra=pow(sat(.5+.5*cos(a-t*(9.+2.*fi)-fi*2.)),2.5);if(e.y<0.||r>R){o=vec4f(o.rgb+(CI*ga(l,3.)*1.0+AZ*cauda(l,9.)*.35)*ra*fr*f,o.a);}}}}
 // rastro do arremesso
 {let f=jan(${LC+.08},${LC+.2},${HI},${HI+.12},t);if(f>0.){let d=normalize(bC(t)-bC(t-.03)+vec2f(.001,0.));let x=dot(v,d);let y=dot(v,vec2f(-d.y,d.x));if(x<0.){let h=sin(-x*.045+t*40.);let n=nv(vec2f(x*.0012+t*3.,y*.010));let w=R*(1.+x/760.);for(var j=0;j<2;j++){let y2=w*.85*sin(-x*.030+t*34.+f32(j)*PI);o=vec4f(o.rgb+(BC*ga(y-y2,2.4)*1.+CI*ga(y-y2,8.)*.6)*exp(x*.0042)*f*step(R*.9,r),o.a);}o=vec4f(o.rgb+(AZ*q2(n.r)*1.1+CI*pow(n.b,4.)*.8)*sm(w,w*.3,abs(y))*exp(x*.0050)*f*step(R*.95,r),o.a);}}}
 // a esfera
 if(on>0.){let s=rasen(v,R,t);let ap=sm(${EX-.35},${EX},t);o=por(o,vec4f(s.rgb*(1.+.5*ap),s.a),on);o=vec4f(o.rgb+BC*ga(r,R*.55*ap+1.)*ap*.9,o.a);
  let g=jan(${HI},${HI+.08},${EX-.02},${EX},t);if(g>0.){let a=atan2(v.y,v.x);let n=nv(vec2f(a/TAU*2.-t*1.7,r*.0022-t*.4));let e=sin(a*4.+r*.022-t*26.+n.r*2.);o=vec4f(o.rgb+(CI*pow(sat(e),7.)*.42+BC*pow(sat(n.b),9.)*.35)*ga(r-R*1.35,R*.36)*step(R,r)*g,o.a);}}
 // cúpula: casca de luz que abre, chão em volta e coluna até o alto
 {let q=t-${EX};if(q>0.&&q<2.4){let b=vec2f(CB.x,PISO+4.);let w=p-b;let l=length(vec2f(w.x,select(w.y*1.12,w.y*.0,w.y>0.)));let a=atan2(w.y,w.x);let n=nv(uni(a)*.22+vec2f(l*.0010-q*.25,q*.06));let D=70.+250.*(1.-exp(-q*4.));let d=l-D*(.93+.14*n.r);let f=jan(0.,.03,.35,1.35,q);let de=sm(4.,-4.,d)*sm(b.y+30.*sqrt(max(1.-w.x*w.x/(D*D),0.))+3.,b.y+30.*sqrt(max(1.-w.x*w.x/(D*D),0.))-3.,p.y);let kk=sat(l/D);
   let ve=nv(vec2f(a*.7+q*.2,l*.0021-q*.6));o=por(o,vec4f((mix(CI*.85,AZ*.55,sm(.05,.80,kk+.35*(ve.r-.5)))*(.35+.85*ve.g)+CI*pow(ve.b,3.)*.6+BC*pow(kk,9.)*.8)*de,de*.60),f);o=vec4f(o.rgb+f*(BC*ga(d,3.)*1.1+CI*ga(d,14.)*.75+AZ*cauda(max(d,0.),46.)*.55)*sm(b.y+34.,b.y+6.,p.y),o.a);
   let x=abs(p.x-CB.x);let cw=(26.+30.*exp(-q*5.))*sm(1.55,.7,q)*(1.+.12*sin(t*40.+p.y*.02));let n4=nv(vec2f((p.x-CB.x)*.006,p.y*.0014+t*2.1));let up=sm(0.,.14,q);let vv=step(p.y,b.y-D*.55)*sm(PISO-900.*up,PISO-900.*up+90.,p.y);o=vec4f(o.rgb+(BC*ga(x,cw*.55)*1.7+CI*ga(x,cw)*.9+AZ*cauda(x,cw*2.2)*.40+CI*pow(n4.r,3.)*ga(x,cw*2.)*.9)*vv*sm(1.6,.9,q),o.a);
   for(var i=0;i<4;i++){let e=vec2f(p.x-CB.x,(p.y-PISO+f32(i)*105.-20.)*4.2);let z=(q-.10*f32(i))/1.15;o=vec4f(o.rgb+abreAro(length(e),z,40.,select(260.,880.,i==0),3.)*select(CI,BC,i==0)*.8,o.a);}}}
 return o;`,
parte:`
 if(i<960u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.2+g*.37);let s=g*41.+floor(t*6.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);let c=bC(t);let R=bR(t);
  if(ch<8u){let f=jan(${ES+.4},${LV},${EX-.03},${EX},t)*step(.3,m.z);let an=TAU*m.x;return raio(id,c+uni(an)*R,c+uni(an+.7*(m.y-.5)*2.)*R*(1.25+.5*m.z),s,.9,1.7,mix(AZ,BC,m.z*.6)*f*ci*2.);}
  if(ch<13u){let f=jan(${HI},${HI+.05},${EX},${EX+.1},t);let la=select(-1.,1.,m.x>.5);return raio(id,vec2f(c.x+la*R*.6,PISO-10.),vec2f(c.x+la*(R+60.+190.*m.y),PISO+10.+50.*m.z),s,.9,2.2,mix(CI,BC,m.y)*f*ci*2.);}
  let q=t-${EX};let f=sm(0.,.04,q)*sm(1.3,.25,q);let an=-PI*m.x;return raio(id,CB+uni(an)*70.,CB+uni(an)*(280.+260.*m.y),s,.85,2.8,mix(CI,RX,step(.6,m.z))*f*ci*2.2);}
 // vento puxado para a esfera
 if(i<2000u){let L=.35+.4*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let s=floor(p0)*3.;let f=jan(${ES},${ES+.4},${EX-.2},${EX},t)*sin(PI*q);let c=bC(t);let R=bR(t);let r=R*(1.06+(1.-q)*(1.-q)*(1.6+3.0*b.x));let g=TAU*h1(n+s)-t*0.-q*3.4;let o=c+uni(g)*r;return traco(o,o+uni(g+1.9)*(6.+30.*b.y),.5+1.3*b.z*b.z,mix(AZ,CI,b.y*b.y)*f*1.25);}
 // cubinhos do Karma
 if(i<2060u){let L=1.+.9*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${KA+.2}||t0>${LV+.2}){return nada();}let o=vec2f(150.+170.*h1(n+s),350.+(b.y-.5)*110.-90.*q);return placa(o,(3.+6.*b.z)*sin(PI*q),0.,1.,mix(AZ,CI,b.x),10.,sin(PI*q),0.,0.);}
 if(i<2500u){let q0=a.x;let T=${LC}+${(HI-LC).toFixed(2)}*q0;let q=t-T;let D=.3+.5*a.y;if(q<0.||q>D){return nada();}let o=bC(T)+uni(n*2.4)*bR(T)*b.x+vec2f(0.,60.*q*q);return traco(o,o-vec2f(20.+50.*b.y,-6.),.5+1.5*b.z*b.z,mix(AZ,BC,b.y)*sm(D,D*.2,q)*1.8);}
 // moagem: faíscas em roda
 if(i<3200u){let L=.35+.45*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${HI}||t0>${EX}){return nada();}let g=TAU*h1(n+s);let R=bR(t0);let v=uni(g+1.35)*(260.+520.*b.x);let tt=q*L;let o=bC(t0)+uni(g)*R+v*tt+vec2f(0.,220.*tt*tt);return traco(o,o-v*.045,.6+1.5*b.z*b.z,mix(CI,BC,b.y)*(1.-q)*2.);}
 if(i<3230u){let q=fract(t*1.3+a.x);let f=jan(${HI+.1},${HI+.3},${EX},${EX+.05},t);let g=n*2.4-t*7.;let r=130.+110.*b.x;return placa(vec2f(CB.x+cos(g)*r,PISO-20.+sin(g)*r*.25-170.*q*b.y),(5.+15.*b.z*b.z)*f*sin(PI*q),n+t*5.,.75,vec3f(.12,.17,.24),2.,1.,n,0.);}
 if(i<3310u){return vapor(a,b,t-${EX}-.15*a.x,1.7,CB-vec2f(0.,20.),vec2f(420.,270.),130.,vec3f(.26,.40,.58),.42,0.);}
 if(i<3410u){return entulho(n,a,b,t-${EX}-.02*a.x,CB-vec2f(0.,10.),900.,vec3f(.13,.19,.28),0.);}
 if(i<4700u){return fagulha(n,a,b,t-${EX}-.05*a.x,CB-vec2f(0.,70.),1300.,190.,1.6,select(mix(AZ,BC,b.z),RX,a.z>.86));}
 return poeira(n,a,b,t,select(mix(AZ,CI,b.y),RX,a.y>.75),sm(.1,.7,t)*sm(${FI-.1},${SO-.3},t));`,
desenho:`if(k.x<10.5){let d=max(abs(q.x),abs(q.y))-.72;let m=sm(.06,-.06,d);return vec4f((c*(.35+.5*sm(.6,-.6,q.y))+vec3f(.7,.95,1.)*ga(d+.12,.12)*1.1)*m*k.y,m*k.y);}`
})};
/* Mini Goku · Kaaa...Meee...Haaa...Meee...: quatro sílabas, quatro pulsos que crescem na esfera, aura vermelha rasgando, e o feixe que se abre em leque e engole o time inimigo. só o efeito */
FX.mg=()=>{const S=[.35,.85,1.35,1.85],HA=2.55,HI=2.74,EX=4.05,SO=6.2,FI=7.,F=x=>x.toFixed(3);
return fxa({nome:"mg",dur:FI,n:5400,rocha:1,fumo:1,pesado:[2.2,3.2,4.3],
camera:`var s=.14*sm(.4,2.4,t)*step(t,${HA})+1.6*puls(t,${HA},3.)+.75*jan(${HI},${HI+.1},${EX-.1},${EX},t)+2.*puls(t,${EX},2.6);${S.map((x,i)=>`s+=${(.25+.12*i).toFixed(2)}*puls(t,${F(x)},8.);`).join("")}return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.045*puls(t,${HA},3.)+.045*puls(t,${EX},3.),mix(300.,960.,sm(${HA},${HI+.3},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let k=sm(${HA-.05},${HA+.15},t);return vec4f(mix(mix(vec3f(.12,.018,.025),vec3f(.27,.040,.030),sm(.2,2.3,t)),mix(vec3f(.055,.13,.34),vec3f(.30,.13,.055),sm(${EX-.1},${EX+.2},t)),k)*(1.+.6*puls(t,${HA},2.5)+.7*puls(t,${EX},2.)),.95*e);`,
onda:`${S.map(x=>`{let q=t-${F(x)};if(q>0.&&q<.4){return vec4f(MA,q*900.,.55*exp(-q*5.));}}`).join("")}let q=t-${HA};if(q>0.&&q<.5){return vec4f(MA,q*1300.,1.2*exp(-q*4.));}let r=t-${EX};if(r>0.&&r<1.){return vec4f(MIRA,r*1050.,1.6*exp(-r*2.5));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e,.5*car(t),1.,.05*jan(${HA},${HA+.1},${EX-.1},${EX},t)*sin(t*80.));}if(i>2u){let f=puls(t,${EX},3.);return vec4f(.3*e,.8*puls(t,${HI},4.)+f,1.-.93*sm(${HI-.04},${HI+.08},t)*sm(${EX+1.2},${EX+.6},t),.09*jan(${HI},${HI+.05},${EX},${EX+.1},t)+.2*f);}return vec4f(0.,0.,1.-.5*e,0.);`,
comum:`
const AZ=vec3f(.040,.36,1.);const CI=vec3f(.26,.88,1.);const BC=vec3f(.90,.98,1.);const VM=vec3f(1.,.030,.050);const RS=vec3f(1.,.13,.34);const LA=vec3f(1.,.36,.045);const OU=vec3f(1.,.76,.24);
const MA=vec2f(286.,356.);const PISO=560.;
fn car(t:f32)->f32{return ${S.map(x=>`puls(t,${F(x)},4.)`).join("+")};}
fn niv(t:f32)->f32{return ${S.map((x,i)=>`${[.16,.20,.26,.38][i]}*sm(${F(x-.06)},${F(x+.10)},t)`).join("+")};}
fn eR(t:f32)->f32{return (7.+40.*niv(t))*(1.+.22*car(t))+1.6*sin(t*47.);}
fn liga(t:f32)->f32{return jan(${HA},${HA+.05},${EX+.05},${EX+.45},t);}
// meia largura do feixe: abre em leque até cobrir os três
fn larg(x:f32,t:f32)->f32{let k=sat((x-MA.x)/800.);let q=t-${HA};let ab=.55+.45*sm(.1,.9,q);let fim=sm(${EX+.42},${EX+.02},t);return (30.+7.*sin(t*61.)+(196.*pow(k,1.25)+18.)*ab)*fim*(1.+.10*sin(x*.013-t*26.));}`,
campo:`var o=vec4f(0.);let v=p-MA;let r=length(v);let a=atan2(v.y,v.x);let nv0=niv(t);let ch=sm(.10,.30,t)*sm(${HA+.06},${HA},t);
 // aura vermelha do corpo: chama rasgada, só dele
 {let e=sm(.1,.6,t)*sm(${EX+.5},${EX},t);let w=vec2f(p.x-EU.x,EU.y+104.-p.y);if(e>0.&&abs(w.x)<260.){let s=chama(w,(92.+40.*nv0)*(1.+.12*car(t)),(250.+150.*nv0)*(1.+.12*car(t)),t*1.25,.7,VM*.55,RS*1.05,mix(LA,OU,.35));let b=sm(24.,60.,max(abs(p.x-EU.x),abs(p.y-EU.y)));o=por(o,s,e*.85*(.25+.75*b));}}
 // chão: brilho, pedras e rachaduras
 if(p.y>450.){let oP=o;let l=length(vec2f(p.x-MA.x,(p.y-PISO)*3.8));o=vec4f(o.rgb+(VM*ga(l,300.)*.35*sm(.1,1.,t)+AZ*ga(l,200.)*.5*nv0)*sm(${HA+.5},${HA},t),o.a);let k=racha(p,vec2f(230.,PISO+8.),t-${S[1]},70.+190.*nv0);o=vec4f(o.rgb+(RS*k.x*.9+OU*k.x*k.x*.14)*sm(${EX+.6},${EX},t),o.a);
  let k2=racha(p,vec2f(1080.,PISO+10.),t-${HI},360.);let s2=sm(${SO+.1},${SO-1.1},t);o=vec4f(o.rgb+(mix(LA,AZ,.25)*k2.x*1.05+OU*k2.x*k2.x*.2)*s2*(.5+.7*exp(-max(t-${EX},0.))),o.a);
  let y=(p.y-PISO)/140.;let f=liga(t)*sm(${HA},${HI},t);if(f>0.&&p.y>PISO-20.){let n=nv(vec2f(p.x*.0013-t*1.1,p.y*.012));let W=larg(p.x,t);o=vec4f(o.rgb+(AZ*.65*sm(1.2,-.1,y)+CI*pow(n.r,3.)*.8*sm(1.,0.,y))*f*sm(MA.x-40.,MA.x+250.,p.x)*sat(W/160.)*sm(PISO-20.,PISO+24.,p.y),o.a);}o=mix(oP,o,sm(450.,450.+48.,p.y));}
 // agulhas de luz que cruzam a esfera e giram a cada sílaba
 if(ch>0.&&r<760.){let g=a+t*.35+.8*(floor(nv0*4.+.01));for(var i=0;i<7;i++){let fi=f32(i);let d=(fract((g-fi*.8976-.35*h1(fi*3.))/TAU+.5)-.5)*TAU*r;let L=(90.+430.*h1(fi*7.+1.))*nv0*(1.+.5*car(t));let w=(1.1+2.4*nv0)*sm(L,0.,r);o=vec4f(o.rgb+(BC*ga(d,w+.4)*1.1+mix(AZ,CI,.4)*cauda(d,w*4.+1.)*.38)*sm(L,L*.15,r)*ch,o.a);}
  o=vec4f(o.rgb+bola(v,eR(t),t*1.4,CI,AZ)*ch+sol(v,(5.+15.*nv0)*(1.+.7*car(t)),AZ,t)*ch*.75,o.a);
  // anéis que se fecham e o pulso de cada sílaba
  for(var i=0;i<3;i++){let h=fract(t*1.5+f32(i)*.333);let e=gira(v,.6*f32(i)+t*.7)*vec2f(1.,2.4-.6*f32(i));o=vec4f(o.rgb+aro(length(e)-eR(t)-230.*(1.-h)*(1.-h),1.4)*jan(0.,.3,.8,1.,h)*mix(CI,RS,f32(i%2))*.75*nv0*ch,o.a);}}
 ${S.map((x,i)=>`{let z=(t-${F(x)})/.62;o=vec4f(o.rgb+abreAro(r,z,18.,${180+130*i}.,${(1.8+.5*i).toFixed(1)})*${i%2?'RS':'CI'}*${(.7+.12*i).toFixed(2)},o.a);}`).join("\n ")}
 // o feixe
 {let f=liga(t);if(f>0.&&p.x>MA.x-120.){let cab=MA.x+1250.*sm(${HA},${HI},t);let W=larg(p.x,t);let y=p.y-MA.y-(p.x-MA.x)*-.0075;let x=p.x-MA.x;let m=sm(cab+10.,cab-40.,p.x)*sm(-50.,14.,x+28.*(1.-q2(sat(abs(y)/max(W,1.))))-20.);if(abs(y)<W*2.6+70.&&m>0.){
   let n=nv(vec2f(x*.00085-t*1.55,y*.0030/(.5+W/220.)));let n2=nv(vec2f(x*.0021-t*2.7,y*.0075/(.5+W/220.)));let n3=nv(vec2f(x*.0052-t*4.1,y*.020/(.5+W/220.)));let k=abs(y)/W;let bd=k-(.86+.22*(n.r-.5)+.12*(n2.g-.5));let de=sm(.03,-.03,bd);let fi=pow(1.-abs(n2.r*2.-1.),3.);let f2=pow(1.-abs(n3.b*2.-1.),4.);let q=k+.45*(n.g-.5)+.25*(n2.b-.5);
   var c=mix(AZ*.50,AZ*1.0,sm(1.0,.55,q));c=mix(c,CI*.88,sm(.72,.30,q)*(.45+.55*fi));c=mix(c,BC*1.05,sm(.30,-.02,q)*.85);c+=CI*(fi*f2*.55+pow(sat(n3.r),7.)*.45)*sm(1.,.3,k);o=por(o,vec4f(c*de,de*.95),f*m);
   o=vec4f(o.rgb+f*m*(BC*ga(bd*W,3.2)*.9+CI*ga(bd*W,11.)*.7+(AZ*cauda(max(bd*W,0.),26.)*.75+RS*cauda(max(bd*W-14.,0.),20.)*.32*n.r*1.7)*(1.-de)),o.a);
   // fitas vermelhas e douradas que se enroscam por fora
   for(var i=0;i<3;i++){let fi2=f32(i);let ph=x*(.019-.0035*fi2)-t*(19.+2.*fi2)+fi2*2.1;let e=espira(x,y,W*(1.02+.07*fi2),ph,.017,4.6-.9*fi2,select(RS,OU,i==1));let mm=f*m*sm(20.,170.,x);o=vec4f(o.rgb*(1.-e.w*.8*mm)+e.rgb*mm,o.a);}
   }
   o=vec4f(o.rgb+sol(v,(15.+3.*sin(t*71.))*f,AZ,t)*.8*sm(${EX+.4},${EX},t),o.a);
   // boca do feixe: discos de pressão
   for(var i=0;i<3;i++){let h=fract(t*2.6+f32(i)*.333);let e=vec2f((p.x-MA.x-30.-230.*h)*3.2,p.y-MA.y);o=vec4f(o.rgb+aro(length(e)-(52.+130.*h),2.4)*jan(0.,.12,.5,1.,h)*mix(CI,BC,.5)*f*.75,o.a);}}}
 // cada alvo dentro do feixe
 for(var j=3u;j<6u;j++){let f=jan(${HI},${HI+.06},${EX-.02},${EX+.06},t);if(f<=0.){break;}let w=p-POS(j);let l=length(w);if(l>200.){continue;}let g=atan2(w.y,w.x);let n=nv(uni(g+t*1.5)*.22+vec2f(l*.004-t*1.1,f32(j)*.3));let d=length(w*vec2f(1.25,1.))-(56.+26.*n.r);o=vec4f(o.rgb+f*(BC*ga(d,3.)*.6+OU*ga(d-7.,6.)*.55+RS*cauda(max(d,0.),14.)*.35),o.a);}
 // estouro final
 {let q=t-${EX};if(q>0.&&q<2.){let b=vec2f(1075.,390.);let s=fogo(p-b,q,330.,mix(VM,LA,.3)*.7,LA*1.05,OU*1.05,BC*1.25);o=por(o,s,1.);let l=length(p-b);o=vec4f(o.rgb+CI*ga(l,170.)*exp(-q*7.)*1.7,o.a);for(var i=0;i<3;i++){let e=(p-b)*vec2f(1.,select(1.,3.,i==1));o=vec4f(o.rgb+abreAro(length(e),(q-.1*f32(i))/1.15,110.,900.,3.)*select(CI,OU,i==1)*.85,o.a);}}}
 return o;`,
parte:`
 if(i<1008u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.4+g*.37);let s=g*41.+floor(t*6.4+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);
  if(ch<9u){let f=sm(.3,1.4,t)*sm(${HA+.05},${HA},t);let an=TAU*m.x;let O=select(MA,EU,ch<4u);return raio(id,O+uni(an)*(20.+30.*m.y),O+uni(an+.4)*(70.+210.*m.z*niv(t)),s,.95,1.4+1.4*niv(t),select(mix(AZ,BC,m.y*.6),mix(VM,RS,m.z),ch<4u)*f*ci*2.1);}
  if(ch<16u){let f=jan(${HA+.08},${HA+.2},${EX},${EX+.1},t);let x=MA.x+120.+780.*m.x;let sd=select(-1.,1.,m.y>.5);let W=larg(x,t);return raio(id,vec2f(x,MA.y+sd*W*.9),vec2f(x+110.+150.*m.z,MA.y+sd*(W+30.+80.*m.y)),s,.9,2.2,select(mix(AZ,BC,.5),RS,m.z>.6)*f*ci*2.);}
  let q=t-${EX};let f=sm(0.,.04,q)*sm(1.1,.2,q);let an=TAU*m.x;return raio(id,MIRA+uni(an)*70.,MIRA+uni(an)*(240.+260.*m.y),s,.85,2.8,mix(CI,OU,step(.5,m.z))*f*ci*2.2);}
 // luz puxada
 if(i<1900u){let q=fract(t*(.9+.9*a.z)+a.x);let f=sm(.15,.6,t)*sm(${HA},${HA-.1},t)*sin(PI*q);let an=n*2.4+q*1.1;let r=(1.-q)*(1.-q)*(90.+420.*b.x*(.4+niv(t)))+eR(t)*1.5;let o=MA+uni(an)*r;return traco(o,o+uni(an+.25)*(4.+34.*(1.-q)*b.y),.5+1.3*b.z*b.z,select(mix(AZ,CI,b.y*.7),mix(VM,LA,b.y),a.y>.62)*f*1.4);}
 // pedrinhas que sobem
 if(i<1950u){let q=fract(t*(.45+.4*a.z)+a.x);let f=sm(.7,1.3,t)*sm(${HA+.3},${HA},t);return placa(vec2f(60.+400.*b.x,PISO+20.*a.y-230.*q*(.4+.6*b.y)),(3.+13.*b.z*b.z)*sm(0.,.1,q)*sm(1.,.75,q)*f,n+t*2.*(a.z-.5),.75,vec3f(.20,.12,.10),2.,1.,n,.35);}
 // riscos dentro e fora do feixe
 if(i<2900u){let L=.22+.22*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${HA}||t0>${EX+.05}){return nada();}let x=MA.x+20.+980.*q;let W=larg(x,t);let y=(h1(n+s)-.5)*2.*W*(.3+1.0*b.x);let o=vec2f(x,MA.y+y);return traco(o,o-vec2f(50.+130.*b.y,y*.10),.6+1.5*b.z*b.z,select(mix(AZ,CI,b.y),mix(RS,OU,b.y),abs(y)>W*.95)*sin(PI*q)*select(.75,1.6,abs(y)>W*.95));}
 // respingos nos alvos
 if(i<3500u){let L=.35+.4*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${HI}||t0>${EX}){return nada();}let j=3u+u32(h1(n+s)*2.99);let an=(h1(n*2.+s)-.5)*5.;let v=uni(an+PI)*(160.+520.*b.x)*vec2f(.7,1.);let tt=q*L;let o=POS(j)+v*tt+vec2f(150.*tt,260.*tt*tt);return traco(o,o-v*.05,.6+1.5*b.z*b.z,mix(CI,OU,step(.5,b.y))*(1.-q)*1.9);}
 if(i<3590u){return vapor(a,b,t-${EX}-.14*a.x,1.7,vec2f(1075.,480.),vec2f(420.,320.),130.,vec3f(.27,.15,.11),.55,4.);}
 if(i<3690u){return entulho(n,a,b,t-${EX}-.02*a.x,vec2f(1075.,PISO-20.),900.,vec3f(.21,.13,.10),1.1);}
 if(i<4900u){return fagulha(n,a,b,t-${EX}-.05*a.x,vec2f(1075.,400.),1300.,180.,1.5,select(mix(LA,OU,b.z),CI,a.z>.7));}
 return poeira(n,a,b,t,select(mix(VM,LA,b.y),CI,t>${HA}&&a.y>.5),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`
})};
/* Kirito · Starburst Stream: as duas lâminas acendem cruzadas, avançam, dezesseis cortes cada vez mais rápidos riscam o alvo, uma pausa, e o corte em X quebra tudo em polígonos de luz. só o efeito */
FX.kir=()=>{const LI=.22,AV=.92,C0=1.12;let T=[],x=C0;for(let i=0;i<16;i++){T.push(x);x+=.225*Math.pow(.90,i)+.035;}const PA=T[15]+.10,XX=PA+.42,QB=XX+.42,SO=6.1,FI=6.9,F=v=>v.toFixed(3);
return fxa({nome:"kir",dur:FI,n:5000,rocha:1,pesado:[1.5,3.3,4.2],
camera:`var s=.6*puls(t,${C0},5.)+2.0*puls(t,${F(XX)},3.2)+1.1*puls(t,${F(QB)},4.);${T.map((v,i)=>`s+=${(.28+.022*i).toFixed(2)}*puls(t,${F(v)},14.);`).join("")}return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.05*puls(t,${F(XX)},3.),mix(300.,1040.,sm(${AV},${C0},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let pa=jan(${F(PA)},${F(PA+.12)},${F(XX-.04)},${F(XX)},t);return vec4f(mix(vec3f(.040,.070,.20),vec3f(.055,.155,.32),sm(${C0},${F(PA)},t))*(1.-.65*pa)*(1.+.9*puls(t,${F(XX)},2.4)),.95*e);`,
onda:`let q=t-${F(XX)};if(q>0.&&q<1.){return vec4f(MIRA,q*1100.,1.5*exp(-q*2.8));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(1.9,1.2,t),.6*puls(t,.2,5.),1.-.75*jan(${AV},${C0},${F(XX+.5)},${F(XX+.9)},t),0.);}if(i==4u){var h=0.;${T.map(v=>`h+=puls(t,${F(v)},14.);`).join("")}let f=puls(t,${F(XX)},3.);return vec4f(.4*e,.35*min(h,1.4)+f,1.-.35*sm(${C0},${F(PA)},t)*sm(${F(QB+.6)},${F(QB)},t),.05*min(h,1.5)+.22*f);}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const AZ=vec3f(.050,.34,1.);const CI=vec3f(.20,.86,1.);const BC=vec3f(.90,.98,1.);const RX=vec3f(.42,.22,1.);const VM=vec3f(1.,.10,.30);
const PISO=560.;
fn cT(j:u32)->f32{return array<f32,16>(${T.map(F).join(",")})[j];}
fn cA(j:u32)->f32{let f=f32(j);return array<f32,8>(-.72,.62,-.12,1.35,2.6,-1.18,.28,-2.2)[j%8u]+.22*(h1(f*3.7)-.5);}
fn cC(j:u32)->vec2f{let h=h3(f32(j)*5.3+2.);return MIRA+(h.xy-.5)*vec2f(86.,92.);}
fn cCor(j:u32)->vec3f{return select(CI,RX,(j&1u)==1u);}
// as espadas: cruzam no peito e depois voam para o alvo
fn av(t:f32)->f32{let k=sat((t-${AV})/${(C0-AV).toFixed(2)});return k*k;}
// lâmina de luz: fio, cano e guarda. q.x ao longo a partir da guarda
fn espada(q:vec2f,L:f32,c:vec3f,t:f32,g:f32)->vec4f{let x=q.x;let W=8.2*sm(L+1.,L-40.,x)+.0;var d=max(abs(q.y)-W,max(-x,x-L));let m=sm(.9,-.9,d)*step(0.,x)*g;let k=x/L;let li=ga(fract(k*.8-t*1.3)-.5,.06);var cc=mix(c*.35,c*.95,step(0.,q.y))*(.7+.5*k)+BC*(ga(q.y,1.)*.7+ga(d+1.3,1.1)*.9)+BC*li*1.4;var o=vec4f(cc*m,m*.96);
 let gd=max(abs(x+5.)-4.5,abs(q.y)-21.+abs(x+5.)*1.2);let gm=sm(.8,-.8,gd);let ca=max(abs(x+27.)-18.,abs(q.y)-3.2);let cm=sm(.8,-.8,ca);let po=length(q-vec2f(-48.,0.))-5.5;let pm=sm(.8,-.8,po);o=por(o,vec4f((c*.4+BC*ga(gd+1.2,1.1)*.8)*gm,gm),g);o=por(o,vec4f((c*.18+c*.5*step(.5,fract(x*.16)))*cm,cm),g);o=por(o,vec4f((c*.5+BC*ga(po+1.2,1.)*.7)*pm,pm),g);
 let dd=max(d,0.);o=vec4f(o.rgb+c*(cauda(dd,6.)*.75+cauda(dd,22.)*.25)*(1.-m)*g*sm(-10.,12.,x)*sm(L+60.,L,x),o.a);return o;}
fn hexg(q:vec2f)->f32{let a=abs(q);return max(a.x*.866+a.y*.5,a.y);}`,
campo:`var o=vec4f(0.);let v=p-MIRA;let r=length(v);
 // chão: reflexo frio e linhas de velocidade
 if(p.y>PISO-70.){let oP=o;let y=(p.y-PISO)/150.;var h=0.;for(var j=0u;j<16u;j++){h+=puls(t,cT(j),9.);}let n=nv(vec2f(p.x*.0011-t*.8,p.y*.013));o=vec4f((AZ*ga(p.x-MIRA.x,330.)*(.18+.32*min(h,1.4))+CI*pow(n.r,3.)*.35*min(h,1.)*ga(p.x-MIRA.x,420.))*sm(1.2,0.,y)*sm(-.46,.22,y)*sm(${SO},${SO-1.},t),0.);let k=racha(p,vec2f(MIRA.x,PISO+10.),t-${F(XX)},330.);o=vec4f(o.rgb+(AZ*k.x+BC*k.x*k.x*.15)*sm(${SO+.1},${SO-1.},t),o.a);o=mix(oP,o,sm(PISO-70.,PISO-70.+48.,p.y));}
 // as duas espadas
 {let f=sm(${LI},${LI+.12},t)*sm(${C0+.14},${C0},t);if(f>0.){let k=av(t);for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let g=sm(${LI}+.12*f32(i),${LI+.42}+.12*f32(i),t);let ab=1.-pow(1.-g,3.);let an=mix(s*1.9-.0,-PI*.5+s*.62,ab)*(1.-k)+k*(s*.10);let C=mix(vec2f(190.-s*34.,430.),MIRA+vec2f(-190.,s*22.),k);let c=select(CI,RX,i==1);
   for(var h=2;h>=0;h--){if(h>0&&k<=0.){continue;}let dt=.018*f32(h);let kk=av(t-dt);let C2=mix(vec2f(190.-s*34.,430.),MIRA+vec2f(-190.,s*22.),kk);let q=gira(p-C2,-(mix(s*1.9,-PI*.5+s*.62,ab)*(1.-kk)+kk*s*.10));let e=espada(q,175.*g,c,t,f);o=por(o,e,select(.30,1.,h==0));}
   o=vec4f(o.rgb+sol(p-C-uni(an)*175.*g,9.*puls(t,${LI+.40}+.12*f32(i),4.),c,t),o.a);}
   if(k>0.&&k<1.){for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let y=p.y-(350.+s*(22.+30.*(1.-k)));let x1=mix(190.,1000.,k);let n=ns(vec2f(p.x*.02-t*30.,y*.12));o=vec4f(o.rgb+select(CI,RX,i==1)*(ga(y,3.)*1.2+cauda(y,12.)*.4*n)*sm(x1-520.,x1,p.x)*step(p.x,x1),o.a);}}}}
 // dezesseis cortes: cada um fica no ar um instante e risca uma marca que permanece
 for(var j=0u;j<16u;j++){let q=t-cT(j);if(q<0.){break;}let c=cC(j);let an=cA(j);let co=cCor(j);let w=p-c;let lw=length(w);if(lw<360.){let sd=select(-1.,1.,(j&2u)==2u);
   let z=q/.52;if(z<1.){o=por(o,corte(w,an,250.+4.*f32(j),19.+.6*f32(j),sd*.42,z,co),1.);}
   // cicatriz de luz
   let e=gira(w,-an);let L=118.+34.*h1(f32(j)*9.);let sc=ga(e.y+sd*.42*250.*(e.x*e.x/62500.-.35)*.55,1.3)*sm(1.,.4,abs(e.x)/L)*sm(.02,.10,q)*sm(${F(QB+.05)},${F(QB-.05)},t);let pu=.55+.9*sm(${F(PA)},${F(XX-.05)},t);o=vec4f(o.rgb+(mix(co,BC,.45)*sc*1.1+co*cauda(e.y+sd*.42*250.*(e.x*e.x/62500.-.35)*.55,6.)*sm(1.,.3,abs(e.x)/L)*.18*sm(${F(QB+.05)},${F(QB-.05)},t))*pu,o.a);
   let i0=exp(-q*16.);if(i0>.02){o=vec4f(o.rgb+(sol(w,10.*i0,co,t)*.9+mix(co,BC,.4)*aro(lw-20.-900.*q*(1.-q),1.8)*i0*1.2),o.a);}}}
 // contador: dezesseis marcas acendem em volta do alvo
 {let e=sm(${C0-.1},${C0+.1},t)*sm(${F(XX+.12)},${F(XX)},t);if(e>0.&&r>120.&&r<165.){let a=atan2(v.y,v.x)+PI*.5;let u0=fract(a/TAU)*16.;let id=u32(floor(u0));let on=sm(0.,.05,t-cT(id));let d=max(abs(fract(u0)-.5)/16.*TAU*r-19.,abs(r-142.)-2.4);let f=1.+2.5*puls(t,cT(id),7.);o=vec4f(o.rgb+e*(mix(AZ*.35,cCor(id)*1.1,on)*(sm(1.,-1.,d)*(.4+.9*on*f*.6)+cauda(max(d,0.),5.)*.35*on*f)),o.a);}}
 // pausa: o ar prende, a luz corre para o centro
 {let f=jan(${F(PA)},${F(PA+.15)},${F(XX-.05)},${F(XX)},t);if(f>0.){let R=300.*(1.-sm(${F(PA)},${F(XX)},t))+10.;o=vec4f(o.rgb+f*(CI*ga(r-R,2.4)*1.+sol(v,18.*sm(${F(PA)},${F(XX)},t),CI,t)),o.a);}}
 // o X
 for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let q=t-${F(XX)}-.05*f32(i);if(q<0.||q>1.1){continue;}let e=gira(v,-s*.70);let L=620.*sm(0.,.06,q);let x=abs(e.x)/max(L,1.);let W=(25.*exp(-q*4.5)+1.5)*pow(sat(1.-x),.55);let d=abs(e.y)-W;let c=select(CI,RX,i==1);let f=sm(1.1,.35,q);let m=sm(1.2,-1.2,d)*step(x,1.);o=vec4f(o.rgb+f*(mix(c,BC,.85)*m*1.7+(c*ga(max(d,0.),5.)*1.1+c*cauda(max(d,0.),20.)*.55)*sm(1.1,.6,x)),max(o.a,m*.8*f));}
 {let q=t-${F(XX)};if(q>0.&&q<1.5){o=vec4f(o.rgb+sol(v,44.*exp(-q*5.),CI,t)*sm(1.,.4,q)+abreAro(r,q/1.1,50.,880.,3.)*CI*.9+abreAro(length(v*vec2f(1.,2.8)),(q-.08)/1.1,40.,700.,2.4)*RX+abreAro(length(vec2f(v.x,(p.y-PISO-8.)*3.8)),(q-.04)/1.2,40.,820.,3.)*BC*.7,o.a);
  // estrelas de luz: oito rajadas finas
  let a=atan2(v.y,v.x);for(var i=0;i<8;i++){let g=f32(i)*.7854+.2;let d=(fract((a-g)/TAU+.5)-.5)*TAU*r;let L=(240.+260.*h1(f32(i)*3.))*(1.-exp(-q*9.));o=vec4f(o.rgb+(BC*ga(d,2.6)*1.+CI*cauda(d,9.)*.4)*sm(L,L*.2,r)*exp(-q*3.4),o.a);}}}
 // casca de polígonos que trinca e quebra
 {let q=t-${F(XX+.06)};if(q>0.&&t<${F(QB)}+.05){let R=128.*elast(q*2.2);if(r<R+20.){let s=v/27.;let g=vec2f(s.x+s.y*.57735,s.y*1.1547);let i0=floor(g);let f0=fract(g);let tr=step(1.,f0.x+f0.y);let bc=select(vec3f(f0,1.-f0.x-f0.y),vec3f(1.-f0,f0.x+f0.y-1.),tr>.5);let ed=min(bc.x,min(bc.y,bc.z));let id=h2(i0+vec2f(tr*.5+3.,1.));let k=sm(${F(QB-.3)},${F(QB)},t);let de=sm(R,R-3.,r);o=vec4f(o.rgb+de*(mix(AZ,CI,id)*(.08+.40*id*id)+BC*sm(.07,.0,ed)*(.35+1.0*k)+VM*step(.86,id)*.45)*sm(0.,.1,q),max(o.a,de*.35));o=vec4f(o.rgb+BC*ga(r-R,2.4)*1.1,o.a);}}}
 {let q=t-${F(QB)};if(q>0.&&q<1.){o=vec4f(o.rgb+(CI*ga(r,150.)*1.2+BC*ga(r,60.))*exp(-q*7.)+abreAro(r,q/.9,110.,520.,2.4)*mix(CI,BC,.4),o.a);}}
 return o;`,
parte:`
 // estilhaços de luz da corrida (os riscos azuis do vídeo)
 if(i<900u){let L=.28+.34*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;let f=jan(${AV-.35},${AV},${F(PA)},${F(PA+.1)},t0)*(1.-.35*sm(${C0+.1},${C0+.6},t));if(f<=0.||b.z<.72*sm(${C0+.05},${C0+.5},t0)+.25){return nada();}let y=70.+560.*h1(n+s);let x=-60.+1400.*q*(.6+.6*b.x)+200.*h1(n*2.+s);return traco(vec2f(x,y),vec2f(x-(40.+150.*b.y),y+(y-350.)*-.03),.5+1.5*b.z*b.z,select(select(AZ,CI,b.y>.5),VM,a.y>.90)*sin(PI*q)*f*1.0);}
 // luz que sobe pelas lâminas
 if(i<1200u){let q=fract(t*(1.+a.z)+a.x);let f=jan(${LI},${LI+.3},${AV},${C0},t)*sin(PI*q);let s=select(-1.,1.,b.x>.5);let an=-PI*.5+s*.62;let o=vec2f(190.-s*34.,430.)+uni(an)*(190.*q)+(b.yz-.5)*18.;return traco(o,o+uni(an)*(8.+18.*b.y),.5+1.*b.z,select(CI,RX,b.x>.5)*f*1.6);}
 // faíscas de cada corte
 if(i<2900u){let j=i%16u;let q=t-cT(j)-.015*a.x;let D=.25+.5*a.y;if(q<0.||q>D){return nada();}let an=cA(j)+select(0.,PI,b.z>.5)+(a.z-.5)*.9;let v=uni(an)*(150.+760.*b.x*b.x);let k=(1.-exp(-q*3.4))/3.4;let o=cC(j)+uni(cA(j))*(b.y-.5)*170.+v*k+vec2f(0.,260.*q*q);let w=v*exp(-q*3.4)+vec2f(0.,520.*q);return traco(o,o-w*.04,.5+1.5*b.y*b.y,mix(cCor(j),BC,b.x*.7)*sm(D,D*.2,q)*2.);}
 // puxão da pausa
 if(i<3200u){let q=(t-${F(PA)}-.12*a.x)/${(XX-PA-.12).toFixed(3)};if(q<0.||q>1.){return nada();}let g=n*2.4+q*.7;let r=(1.-q*q)*(140.+330.*b.x);let o=MIRA+uni(g)*r;return traco(o,o+uni(g)*(5.+40.*q*b.y),.5+1.2*b.z*b.z,mix(AZ,BC,b.y)*sm(0.,.2,q)*1.7);}
 if(i<3900u){return fagulha(n,a,b,t-${F(XX)}-.03*a.x,MIRA,1350.,150.,1.2,mix(select(CI,RX,a.z>.6),BC,b.z*.5));}
 // cacos poligonais: azuis, com alguns vermelhos
 if(i<4500u){let q=t-${F(QB)}-.05*a.x;let D=.9+1.*a.y;if(q<0.||q>D){return nada();}let g=n*2.4;let R0=128.*sqrt(b.x);let v=uni(g)*(90.+430.*b.y)+vec2f(0.,-90.);let k=(1.-exp(-q*1.9))/1.9;let o=MIRA+uni(g)*R0+v*k-vec2f(0.,30.*q);return placa(o,(4.+17.*b.z*b.z)*sm(D,D*.45,q),n+q*(a.x-.5)*11.,.55+.45*cos(q*7.+n),select(mix(AZ,CI,a.z),VM,a.z>.86),10.,sm(D,D*.5,q),0.,0.);}
 if(i<4540u){return entulho(n,a,b,t-${F(XX)}-.02*a.x,vec2f(MIRA.x,PISO+20.),700.,vec3f(.13,.16,.24),0.);}
 return poeira(n,a,b,t,select(mix(AZ,CI,b.y),RX,a.y>.7),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`,
desenho:`if(k.x<10.5){let d=max(-q.y-.45,max(q.x*.866+q.y*.5,-q.x*.866+q.y*.5)-.45);let m=sm(.04,-.04,d);return vec4f((c*(.32+.35*sm(-.4,.4,q.y))+vec3f(.85,.97,1.)*ga(d+.05,.06)*1.2)*m*k.y+c*cauda(max(d,0.),.12)*.35*k.y*sm(1.,.7,r),m*.6*k.y);}`
})};
/* Jin Woo · Mutilação: a sombra se espalha, três sombras se erguem do chão, seis adagas cercam o alvo no círculo roxo, cravam uma a uma e a chuva de estocadas fecha num estouro. só o efeito */
FX.jw=()=>{const SB=.18,ER=[.62,.80,.98],CI_=1.05,DG=1.35,ST=[2.28,2.42,2.54,2.64,2.73,2.81],MU=2.95,FN=4.15,SO=6.1,FI=6.9,F=v=>v.toFixed(3);
return fxa({nome:"jw",dur:FI,n:5200,rocha:1,fumo:1,pesado:[2.0,3.5,4.4],
camera:`var s=.55*jan(${MU},${MU+.1},${FN-.12},${FN-.05},t)+2.1*puls(t,${FN},3.);${ST.map(v=>`s+=.5*puls(t,${F(v)},11.);`).join("")}return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.05*puls(t,${FN},3.),mix(400.,1000.,sm(${CI_},${ST[0]},t)));`,
clima:`let e=sm(.05,.55,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.060,.055,.20),vec3f(.115,.050,.27),sm(${CI_},${MU},t))*(1.+.7*puls(t,${FN},2.4)),.97*e);`,
onda:`let q=t-${FN};if(q>0.&&q<1.){return vec4f(MIRA,q*1050.,1.5*exp(-q*2.8));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(2.4,1.8,t),.6*puls(t,.2,5.),1.,0.);}if(i==4u){var h=0.;${ST.map(v=>`h+=puls(t,${F(v)},10.);`).join("")}let f=puls(t,${FN},3.);return vec4f(.4*e,.7*min(h,1.4)+f+.25*jan(${MU},${MU+.1},${FN-.1},${FN},t),1.-.3*sm(${CI_},${DG},t)*sm(${FN+.8},${FN},t),.07*min(h,1.5)+.05*jan(${MU},${MU+.1},${FN-.1},${FN},t)*sin(t*80.)+.22*f);}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const RX=vec3f(.34,.090,1.);const LI=vec3f(.80,.56,1.);const AZ=vec3f(.060,.36,1.);const CI=vec3f(.24,.84,1.);const BC=vec3f(.93,.95,1.);const LA=vec3f(1.,.33,.080);const PR=vec3f(.010,.006,.030);
const PISO=560.;
fn sT(j:u32)->f32{return array<f32,6>(${ST.map(F).join(",")})[j];}
fn cor6(j:u32)->vec3f{return select(CI,LI,(j&1u)==1u);}
// adaga j: posição e giro. orbita, recua e crava
fn dA(j:u32,t:f32)->vec4f{let f=f32(j);let q=t-${DG}-.07*f;let en=1.-pow(1.-sat(q/.42),3.);let g=f*1.0472+t*1.25-.6;let T=sT(j);let re=sm(T-.24,T-.07,t);let k=sat((t-T+.07)/.07);let R=mix(mix(420.,176.,en)+44.*re,34.,k*k);let gx=min(g,(T-.1)*1.25-.6+f*1.0472);return vec4f(MIRA+uni(gx)*R,gx+PI,sm(0.,.12,q));}
fn adaga(q:vec2f,c:vec3f,t:f32,f:f32)->vec4f{let L=138.;let x=q.x;let y=q.y+.0011*x*x;let W=15.5*pow(sat(1.-x/L),.55)*sm(-4.,14.,x);let d=max(abs(y)-W,max(-x,x-L));let m=sm(.9,-.9,d);var cc=mix(PR*4.+c*.08,c*.42,step(0.,y))+BC*(ga(d+1.2,1.)*.95+ga(y,.8)*.35)+c*ga(fract(x/L-t*1.6)-.5,.08)*1.1;var o=vec4f(cc*m,m);let g=max(abs(x+4.)-4.6,abs(q.y)-24.+abs(x)*.6);let gm=sm(.8,-.8,g);o=por(o,vec4f((c*.35+BC*ga(g+1.,1.)*.7)*gm,gm),1.);let h=max(abs(x+29.)-20.,abs(q.y)-4.4);let hm=sm(.8,-.8,h);o=por(o,vec4f(c*(.12+.3*step(.5,fract(x*.18)))*hm,hm),1.);let dd=max(min(d,min(g,h)),0.);o=vec4f(o.rgb+c*(cauda(dd,5.)*.75+cauda(dd,18.)*.25)*(1.-m)*sm(70.,30.,dd),o.a);return o*f;}`,
campo:`var o=vec4f(0.);let v=p-MIRA;let r=length(v);let a=atan2(v.y,v.x);
 // sombra no chão: mancha viva com borda acesa
 if(p.y>PISO-60.){let oP=o;let w=vec2f(p.x-640.,(p.y-PISO-18.)*4.4);let g=sm(${SB},${CI_+.3},t)*sm(${SO+.2},${SO-1.},t);let n=nv(vec2f(p.x*.0016+t*.03,p.y*.007-t*.05));let n2=nv(vec2f(p.x*.0044-t*.06,p.y*.016+t*.05));let D=(780.+90.*sin(t*1.3))*g*(.72+.42*n.r+.16*(n2.r-.5));let l=length(w-vec2f(-430.*(1.-sm(${SB},${CI_},t)),0.));let d=l-D;let bz=sm(PISO-60.,PISO-8.,p.y);let m=sm(12.,-22.,d)*step(.01,g)*bz;o=sobre(o,PR+RX*.05*n2.g,m*.86);o=vec4f(o.rgb+(RX*ga(d,9.)*1.1+LI*ga(d,2.6)*.7+RX*pow(1.-abs(n2.b*2.-1.),9.)*m*.55)*sm(0.,.1,g)*bz,o.a);o=mix(oP,o,sm(PISO-60.,PISO-60.+48.,p.y));}
 // três sombras: colunas de chama escura com dois pontos de luz
 for(var j=0u;j<3u;j++){let f=f32(j);let T=array<f32,3>(${ER.map(F).join(",")})[j];let q=t-T;if(q<0.){continue;}let x0=430.+140.*f;let hh=(215.+40.*f32(j==1u))*(1.-exp(-q*4.2))*sm(${MU+.5},${MU+.05},t);if(hh<3.){continue;}let w=vec2f(p.x-x0-9.*sin(t*2.+f*2.+p.y*.02),PISO+20.-p.y);if(abs(w.x)>120.||w.y<-10.||w.y>hh*1.5){continue;}let k=w.y/hh;let n=nv(vec2f(w.x*.0065+f*.3,w.y*.0042-t*.75));let n2=nv(vec2f(w.x*.016,w.y*.009-t*1.5+f*.4));let W=46.*(1.05-.62*k)*(.70+.5*n.r)+9.*ga(k-.62,.10);let d=abs(w.x+22.*(n.g-.5)*k)-W;let m=sm(5.,-7.,d+34.*(n2.r-.45)*k)*sm(1.12,.72,k+.35*(n2.g-.5))*sm(-8.,12.,w.y);o=vec4f(o.rgb*(1.-m*.90)+(PR+RX*.16*n2.r*(1.-k))*m,max(o.a,m*.93));o=vec4f(o.rgb+(RX*ga(d+26.*(n2.r-.45)*k,5.)*.95+AZ*cauda(max(d,0.),12.)*.28)*sm(1.15,.7,k)*sm(-8.,20.,w.y),o.a);
  let e=vec2f(abs(w.x)-10.,w.y-hh*.70);let ol=length(e*vec2f(.55,1.)+vec2f(0.,e.x*.25))-2.4;let ac=sm(.35,.6,q)*sm(${MU+.3},${MU},t);o=vec4f(o.rgb+ac*(mix(AZ,BC,.6)*sm(1.,-1.,ol)*1.8+AZ*cauda(max(ol,0.),5.)*.9),o.a);
  o=vec4f(o.rgb+abreAro(length(vec2f(p.x-x0,(p.y-PISO-14.)*3.8)),q/.7,14.,130.,2.)*RX*1.1,o.a);}
 // círculo em volta do alvo: três aros graduados
 {let e=sm(${CI_},${CI_+.35},t)*sm(${FN+.06},${FN},t);if(e>0.&&r<260.){let z=elast((t-${CI_})*1.1);let n=nv(uni(a)*.2+vec2f(r*.002-t*.1,0.));o=sobre(o,PR,sm(196.*z,150.*z,r)*.42*e);o=vec4f(o.rgb+RX*ga(r,130.)*.30*e,o.a);
  for(var i=0;i<3;i++){let fi=f32(i);let R=(112.+34.*fi)*z;let g=a+t*(.7-.55*fi)*select(1.,-1.,i==1);let N=select(select(36.,24.,i==1),48.,i==2);let u0=fract(g/TAU*N)-.5;let tr=sm(.9,.0,abs(u0)/N*TAU*r-.7)*sm(9.,7.,abs(r-R-6.));let gr=sm(1.6,.4,abs(fract(g/TAU*6.)-.5)/6.*TAU*r-3.)*sm(13.,11.,abs(r-R));o=vec4f(o.rgb+e*mix(RX,select(LI,CI,i==1),.55)*(ga(r-R,1.8)*1.05+cauda(r-R,8.)*.26*(.6+.8*n.r)+tr*.6+gr*.8*step(f32(i),1.5)),o.a);}
  }}
 // adagas
 for(var j=0u;j<6u;j++){let T=sT(j);let d=dA(j,t);if(d.w<=0.||t>T+.35){continue;}let c=cor6(j);let f=sm(T+.35,T+.12,t);let w=p-d.xy;
  // rastro da órbita e do bote
  let q=t-T+.07;if(q<0.){let g=atan2(v.y,v.x);let R=length(d.xy-MIRA);let da=(fract((g-(d.z-PI))/TAU+.5)-.5)*TAU;if(da<0.&&da>-1.1){o=vec4f(o.rgb+c*(ga(r-R,3.)*.75+cauda(r-R,10.)*.2)*q2(1.+da/1.1)*d.w,o.a);}}
  if(dot(w,w)<34000.){let e=adaga(gira(w,-d.z)+vec2f(52.,0.),c,t,f*d.w);o=por(o,e,1.);}
  let h=t-T;if(h>0.&&h<.6){let e=gira(v,-(d.z));let L=430.*sm(0.,.05,h);let W=(9.*exp(-h*8.)+.8);let k=abs(e.x-30.)/L;o=vec4f(o.rgb+(BC*ga(e.y,W)*1.4+c*cauda(e.y,W*2.5)*.8)*sm(1.,.2,k)*sm(.6,.1,h)+sol(v,17.*exp(-h*9.),c,t)+abreAro(r,h/.55,16.,210.,2.)*c,o.a);}}
 // mutilação: dezenas de estocadas finas, brancas no fio, laranja no atrito
 {let f=jan(${MU},${MU+.08},${FN-.14},${FN-.06},t);if(f>0.&&r<620.){for(var i=0;i<13;i++){let fi=f32(i);let ra=15.+7.*sm(${MU},${FN},t);let c0=t*ra*.55+h1(fi*3.1);let id=floor(c0)*17.+fi;let z=fract(c0);let h=h3(id*1.7);let an=h.x*TAU;let e=gira(p-MIRA-(h.yz-.5)*vec2f(120.,130.),-an);let L=150.+230.*h1(id*2.3);let x=e.x/L;let ca=mix(-1.,1.,sm(0.,.35,z));let cu=mix(-1.,1.,sm(.15,1.,z));if(x<cu||x>ca){continue;}let y=e.y+.10*L*(x*x)*select(-1.,1.,h.y>.5);let W=(4.6*h.z+2.)*(1.-x*x)*sm(1.,.3,z);let c=select(select(AZ*1.1,RX*1.2,h.z>.45),LA,h.y>.78);let d=abs(y)-W;o=vec4f(o.rgb+f*(mix(c,BC,.8)*sm(1.,-1.,d)*1.3+c*cauda(max(d,0.),6.)*.55*(1.-x*x)),o.a);}
  let n=nv(uni(a+t*3.)*.2+vec2f(r*.002-t,0.));o=vec4f(o.rgb+f*(RX*cauda(r,90.)*.5*n.r+LI*ga(r,26.)*.8),o.a);}}
 // fim: dois talhos e o estouro violeta
 {let q=t-${FN};if(q>-.02&&q<2.){for(var i=0;i<2;i++){let s=f32(i)*2.-1.;o=por(o,corte(v,s*.55,470.,40.,s*.30,(q+.02-.03*f32(i))/.62,select(CI,RX*1.2,i==1)),1.);}
  if(q>0.){let s=fogo(v-vec2f(0.,30.),q,250.,PR*3.,RX*.75,mix(RX,LI,.6),BC);o=por(o,s,1.);o=vec4f(o.rgb+sol(v,34.*exp(-q*6.),LI,t)*sm(1.,.4,q)+abreAro(r,q/1.05,70.,860.,3.)*mix(RX,LI,.5)+abreAro(r,(q-.1)/1.05,50.,620.,2.2)*CI*.8+abreAro(length(vec2f(v.x,(p.y-PISO-10.)*3.8)),(q-.03)/1.2,50.,820.,3.)*LI*.8,o.a);}}
  if(p.y>450.){let oP=o;let k=racha(p,vec2f(MIRA.x,PISO+10.),q,330.);let s=sm(${SO+.1},${SO-1.1},t);o=vec4f(o.rgb+(RX*k.x*1.2+LI*k.x*k.x*.2)*s*(.5+.7*exp(-max(q,0.))),o.a);o=mix(oP,o,sm(450.,450.+48.,p.y));}}
 return o;`,
parte:`
 // fios de sombra que sobem do chão
 if(i<700u){if(b.x<.70){return nada();}let L=.9+.9*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${SB+.3}||t0>${SO-1.3}){return nada();}let x=mix(160.,1200.,h1(n+s));let o=vec2f(x+16.*sin(q*7.+n),PISO+40.*b.y-(60.+330.*(b.x-.6))*q);return traco(o,o+vec2f(3.*cos(q*7.+n),7.+18.*b.z),.6+1.5*b.z*b.z,select(mix(RX,LI,b.y*.6),AZ,a.y>.75)*sin(PI*q)*1.4);}
 if(i<760u){let L=1.2+.6*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${ER[0]}||t0>${MU}){return nada();}let j=floor(h1(n+s)*2.99);return placa(vec2f(430.+140.*j+(b.x-.5)*70.,PISO-10.-190.*q*(.5+.6*b.y)),(20.+38.*q)*(.7+.6*b.z),(a.z-.5)*2.,1.,vec3f(.050,.022,.13),3.,.55*sm(0.,.15,q)*sm(1.,.4,q),1.+q*36.,0.);}
 // relâmpagos
 if(i<1480u){let ch=(i-760u)/48u;let id=(i-760u)%48u;let g=f32(ch);let l=fract(t*6.4+g*.37);let s=g*41.+floor(t*6.4+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);
  if(ch<8u){let f=jan(${CI_+.2},${CI_+.4},${FN},${FN+.1},t)*step(.3,m.z);let an=TAU*m.x;return raio(id,MIRA+uni(an)*150.,MIRA+uni(an+.6*(m.y-.5)*3.)*(100.+130.*m.z),s,.9,1.6,mix(RX,CI,step(.6,m.y))*f*ci*2.);}
  let q=t-${FN};let f=sm(0.,.04,q)*sm(1.1,.2,q);let an=TAU*m.x;return raio(id,MIRA+uni(an)*50.,MIRA+uni(an)*(220.+250.*m.y),s,.85,2.8,mix(RX*1.2,CI,step(.65,m.z))*f*ci*2.2);}
 // faíscas de cada cravada
 if(i<2300u){let j=i%6u;let q=t-sT(j)-.015*a.x;let D=.3+.5*a.y;if(q<0.||q>D){return nada();}let an=dA(j,sT(j)).z+(a.z-.5)*1.3+select(0.,PI,b.z>.8);let v=uni(an)*(150.+800.*b.x*b.x);let k=(1.-exp(-q*3.))/3.;let o=MIRA+v*k+vec2f(0.,280.*q*q);return traco(o,o-(v*exp(-q*3.)+vec2f(0.,560.*q))*.04,.5+1.5*b.y*b.y,select(mix(cor6(j),BC,b.x*.6),LA,a.z>.72)*sm(D,D*.2,q)*2.);}
 // atrito da mutilação
 if(i<3300u){let L=.28+.4*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${MU}||t0>${FN-.08}){return nada();}let an=TAU*h1(n+s);let v=uni(an)*(140.+760.*b.x);let tt=q*L;let o=MIRA+(b.yz-.5)*90.+v*tt*(1.-.4*q)+vec2f(0.,240.*tt*tt);return traco(o,o-v*.05,.5+1.5*b.z*b.z,select(mix(AZ,BC,b.y*.5),LA,b.y>.55)*(1.-q)*1.9);}
 if(i<3360u){return vapor(a,b,t-${FN}-.12*a.x,1.6,vec2f(MIRA.x,470.),vec2f(330.,260.),115.,vec3f(.12,.070,.24),.55,0.);}
 if(i<3440u){return entulho(n,a,b,t-${FN}-.02*a.x,vec2f(MIRA.x,PISO-10.),820.,vec3f(.13,.11,.21),0.);}
 if(i<4700u){return fagulha(n,a,b,t-${FN}-.04*a.x,MIRA,1250.,170.,1.4,select(select(mix(RX,LI,b.z),CI,a.z>.65),LA,a.z>.9));}
 return poeira(n,a,b,t,select(mix(RX,LI,b.y),AZ,a.y>.6),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`
})};
/* Goku Blue Kaioken · Eu ainda não terminei!: quase apagado, o punho racha o chão, a aura azul volta, o Kaioken vermelho explode por cima em três pulsos e o HP se refaz. só o efeito */
FX.gbk=()=>{const PU=.95,AZL=1.35,KA=[2.05,2.45,2.90],PI_=3.45,SO=6.3,FI=7.1,F=v=>v.toFixed(3);
return fxa({nome:"gbk",dur:FI,n:4600,rocha:1,fumo:1,pesado:[2.6,3.5,4.0],
camera:`var s=.9*puls(t,${PU},5.)+.7*puls(t,${AZL},5.)${KA.map((v,i)=>`+${(.7+.3*i).toFixed(1)}*puls(t,${F(v)},5.)`).join("")}+2.0*puls(t,${PI_},2.8)+.14*jan(${KA[0]},${KA[2]},4.6,5.2,t);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.045*puls(t,${PI_},3.),300.);`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let ba=.5+.5*sin(t*7.);return vec4f(mix(mix(vec3f(.085,.030,.075)*(.7+.5*ba),vec3f(.060,.13,.33),sm(${AZL-.05},${AZL+.2},t)),vec3f(.30,.045,.13),sm(${KA[0]},${KA[2]},t))*(1.+.8*puls(t,${PI_},2.3)),.96*e);`,
onda:`${[PU,AZL,...KA].map(x=>`{let q=t-${F(x)};if(q>0.&&q<.38){return vec4f(EU,q*1000.,.8*exp(-q*5.));}}`).join("")}let q=t-${PI_};if(q>0.&&q<1.1){return vec4f(EU,q*1250.,1.8*exp(-q*2.4));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){let ap=mix(.35+.25*sin(t*9.),1.,sm(${AZL},${AZL+.2},t));return vec4f(e*ap,.9*puls(t,${AZL},4.)+.8*puls(t,${PI_},3.),mix(1.,mix(.45,1.,sm(${PU},${AZL+.1},t)),sm(.1,.4,t)*sm(${AZL+.6},${AZL+.5},t)),.05*jan(${KA[0]},${KA[2]},4.6,5.2,t)*sin(t*75.));}return vec4f(0.,.2*puls(t,${PI_+.6},4.)*step(3.,f32(i)),1.-.55*e,0.);`,
comum:`
const AZ=vec3f(.040,.36,1.);const CI=vec3f(.20,.90,1.);const BC=vec3f(.88,.98,1.);const VM=vec3f(1.,.030,.085);const RS=vec3f(1.,.17,.42);const VD=vec3f(.22,1.,.62);
const PISO=560.;const BX=190.;
fn pk(t:f32)->f32{return ${KA.map(v=>`puls(t,${F(v)},5.)`).join("+")}+1.4*puls(t,${PI_},3.);}
fn nk(t:f32)->f32{return .42*sm(${KA[0]-.04},${KA[0]+.10},t)+.26*sm(${KA[1]-.04},${KA[1]+.10},t)+.32*sm(${KA[2]-.04},${KA[2]+.10},t);}
fn some(t:f32)->f32{return sm(${SO+.2},${SO-.7},t);}`,
campo:`var o=vec4f(0.);let v=p-EU;let r=length(v);let a=atan2(v.y,v.x);let nk0=nk(t);let az=sm(${AZL},${AZL+.18},t)*some(t);let pp=pk(t);
 // chão: rachadura do punho e calor
 if(p.y>440.){let oP=o;let k=racha(p,vec2f(BX,PISO+14.),t-${PU},mix(130.,430.,sm(${AZL},${PI_+.2},t)));let s=sm(${SO+.1},${SO-1.1},t);let c=mix(mix(RS*.8,CI,sm(${AZL-.1},${AZL+.2},t)),VM*1.1,nk0);o=sobre(o,vec3f(.012,.008,.014),sm(170.,50.,k.y)*.7*sm(0.,.1,t-${PU})*s);o=vec4f(o.rgb+(c*k.x*1.05+BC*k.x*k.x*.13)*s*(.6+.6*pp),o.a);o=vec4f(o.rgb+(mix(AZ,VM,nk0)*ga(k.y,340.)*.55+CI*ga(k.y,130.)*.35)*az*(.8+.5*pp),o.a);o=mix(oP,o,sm(440.,440.+48.,p.y));}
 // batida do coração fraca
 {let f=sm(.15,.4,t)*sm(${AZL},${PU},t);if(f>0.){for(var i=0;i<2;i++){let z=fract(t*1.35-.16*f32(i));o=vec4f(o.rgb+abreAro(r,z,34.,92.,2.)*RS*.75*f,o.a);}o=vec4f(o.rgb+VM*ga(r,90.)*.30*f*(.6+.4*sin(t*9.)),o.a);}}
 // aura vermelha por fora, azul por dentro
 if(nk0>0.&&p.x<760.){let W=(120.+74.*nk0)*(1.+.13*pp);let H=(330.+215.*nk0)*(1.+.12*pp);let q=vec2f(p.x-BX,PISO+52.-p.y);let s=aura(q,W,H,t*1.15,.31,mix(VM,RS,.45)*1.1,VM);o=vec4f(o.rgb+s.rgb*nk0*some(t)*1.15,max(o.a,s.a*nk0*some(t)));let s2=aura(q,W*.80,H*.80,t*1.35,.77,VM*1.1,VM);o=vec4f(o.rgb+s2.rgb*vec3f(1.,.25,.4)*nk0*some(t)*.40,o.a);}
 if(az>0.&&p.x<620.){let g=elast((t-${AZL})*1.3);let q=vec2f(p.x-BX,PISO+38.-p.y);let s=aura(q,(98.+9.*sin(t*9.))*g*(1.+.10*pp),(300.+26.*nk0)*g*(1.+.10*pp),t*1.3,.1,CI,AZ);o=vec4f(o.rgb*(1.-sat(s.a*6.)*az*.88)+s.rgb*vec3f(.55,1.,1.)*az*mix(1.05,.95,nk0),max(o.a,s.a*3.*az));}
 // estouros: anéis finos no ar e no piso
 ${[PU,AZL,...KA].map((x,i)=>`{let q=t-${F(x)};if(q>0.&&q<1.1){let c=${i==0?'RS':i==1?'CI':'mix(VM,RS,.4)'};let g=length(vec2f(v.x,(p.y-PISO-10.)*3.8));o=vec4f(o.rgb+abreAro(${i==0?'g':'r'},q/.85,40.,${[300,420,460,560,680][i]}.,2.6)*c*.95+abreAro(g,(q-.05)/.9,30.,${[420,420,460,560,680][i]}.,2.4)*c*.6+(BC*ga(r,60.)*1.1+c*ga(r,170.)*.9)*exp(-q*8.)*${i==0?'.3':'1.'},o.a);}}`).join("\n ")}
 {let q=t-${PI_};if(q>0.&&q<1.8){let n=nv(uni(a)*.22+vec2f(r*.0009-q*.4,q*.1));let D=80.+1050.*(1.-exp(-q*2.2));let d=r-D*(.92+.16*n.r);o=vec4f(o.rgb+((BC*ga(d,4.)*1.1+RS*ga(d,16.)*.9+VM*cauda(d,50.)*.45)*exp(-q*2.2)+(BC*ga(r,70.)*1.3+CI*ga(r,190.)*.7)*exp(-q*7.5))+abreAro(r,(q-.10)/1.2,60.,980.,2.6)*CI*.8,o.a);
  let ra=pow(ns(vec2f(a*9.+3.,2.)),4.)*1.6;o=vec4f(o.rgb+RS*ra*ga(r-D*.6,D*.4+1.)*exp(-q*2.8)*.8,o.a);}}
 return o;`,
frente:`var o=vec4f(0.);let q=t-${PI_+.15};if(q<0.||p.x>420.){return o;}let v=p-EU;let l=length(v);let a=atan2(v.y,v.x);let e=sm(0.,.15,q)*sm(${SO+.35},${SO-.35},t);
 // HP que se refaz: arco que enche até fechar, em vinte e quatro gomos
 let ch=1.-pow(1.-sat(q/1.15),2.2);let u0=fract((a+PI*.5)/TAU);let on=sm(ch+.004,ch-.004,u0);let go=sm(.5,.42,abs(fract(u0*24.)-.5));let d=abs(l-88.)-5.;let c=mix(RS,VD,sm(.0,.75,u0));let ac=1.+1.6*ga(u0-ch,.03)*sm(1.,.98,ch)+1.6*puls(q,1.15,4.);
 o=vec4f(e*(vec3f(.05,.02,.05)*sm(1.,-1.,d-2.)+c*on*go*sm(1.,-1.,d)*1.05*ac+c*on*cauda(max(d,0.),7.)*.40*ac),e*sm(1.,-1.,d-2.)*.8);
 o=vec4f(o.rgb+e*(BC*ga(l-99.,1.1)*.6+BC*ga(l-77.,1.)*.45)+abreAro(l,(q-1.15)/.7,88.,150.,2.4)*VD,o.a);
 return o;`,
parte:`
 // relâmpago: rosa no começo e no Kaioken, azul no meio
 if(i<960u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.4+g*.37);let s=g*41.+floor(t*6.4+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);
  if(ch<4u){let f=sm(.3,.6,t)*sm(${AZL},${PU+.1},t)*step(.45,m.z);let an=TAU*m.x;return raio(id,EU+uni(an)*30.,EU+uni(an+.6)*(70.+50.*m.y),s,.95,1.3,RS*f*ci*1.6);}
  let f=sm(${AZL},${AZL+.1},t)*some(t)*(.45+.8*nk(t));if(ch<16u){let y=PISO-20.-(330.+190.*nk(t))*m.y;let sd=select(-1.,1.,m.x>.5);let w=(80.+80.*nk(t))*(1.-.5*m.y);return raio(id,vec2f(BX+sd*w*.5,y),vec2f(BX+sd*(w+30.+90.*m.z),y-60.+150.*(m.x-.3)),s,.95,1.9,select(mix(AZ,BC,.4),RS,f32(ch)*.0625<nk(t))*f*ci*1.5);}
  let q=t-${PI_};let f2=sm(0.,.04,q)*sm(1.2,.2,q);let an=(m.x-.5)*2.6;return raio(id,EU+uni(an)*80.,EU+uni(an)*(320.+380.*m.y),s,.85,2.8,mix(RS,CI,step(.6,m.z))*f2*ci*2.2);}
 // pedras do punho e pedras que flutuam
 if(i<1010u){return entulho(n,a,b,t-${PU}-.02*a.x,vec2f(BX,PISO+4.),440.,vec3f(.20,.17,.20),.35);}
 if(i<1050u){let q=fract(t*(.28+.3*a.z)+a.x);let f=sm(${AZL+.3},${KA[0]},t)*some(t);return placa(vec2f(30.+560.*b.x,PISO+30.*a.y-360.*q*(.4+.6*b.y)),(3.+15.*b.z*b.z)*sm(0.,.1,q)*sm(1.,.75,q)*f,n+t*2.*(a.z-.5),.75,vec3f(.20,.15,.18),2.,1.,n,.35*nk(t));}
 // fios que sobem dentro da aura
 if(i<2100u){let L=.45+.5*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${AZL}||t0>${SO-.7}){return nada();}let u0=(h1(n+s)-.5)*2.;let ve=step(b.x,nk(t0)*.75);let W=mix(105.,205.,ve);let o=vec2f(BX+u0*W*(1.-.35*q)+7.*sin(q*9.+n),PISO+24.-(270.+260.*ve)*q*(.6+.5*b.y));return traco(o,o+vec2f(0.,12.+34.*b.z),.4+1.1*b.z*b.z,mix(mix(AZ,CI,b.y*.7),mix(VM,RS,b.y),ve)*sin(PI*q)*.85*step(.5,a.y));}
 if(i<2160u){return vapor(a,b,t-${KA[2]}-.9*a.x,1.4,vec2f(BX,PISO+6.),vec2f(420.,90.),70.,vec3f(.30,.20,.26),.34,0.);}
 if(i<2500u){return fagulha(n,a,b,t-${AZL}-.03*a.x,EU,820.,120.,1.1,mix(AZ,BC,b.z));}
 if(i<3100u){let j=i%3u;return fagulha(n,a,b,t-array<f32,3>(${KA.map(F).join(",")})[j]-.02*a.x,EU,700.+160.*f32(j),120.,1.,mix(VM,RS,b.z));}
 if(i<4000u){return fagulha(n,a,b,t-${PI_}-.04*a.x,EU,1500.,140.,1.5,select(mix(VM,RS,b.z),mix(CI,BC,b.z),a.z>.6));}
 // cura
 if(i<4040u){let q=t-${PI_+.4}-1.3*a.x;let D=1.1+.4*a.y;if(q<0.||q>D){return nada();}let z=q/D;return placa(EU+vec2f((b.x-.5)*150.,70.-190.*z*(.6+.6*b.y)),(6.+8.*b.z)*sm(0.,.15,z)*sm(1.,.6,z),0.,1.,VD,10.,sm(0.,.15,z)*sm(1.,.6,z),0.,0.);}
 return poeira(n,a,b,t,mix(mix(RS*.6,AZ,sm(${AZL},${AZL+.3},t)),RS,nk(t)),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`,
desenho:`if(k.x<10.5){let a=abs(q);let d=min(max(a.x-.24,a.y-.80),max(a.y-.24,a.x-.80));let m=sm(.05,-.05,d);return vec4f((c*(.75+.5*sm(.7,-.7,q.y))+vec3f(1.)*ga(d+.12,.09)*.7)*m*k.y+c*cauda(max(d,0.),.14)*.35*k.y*sm(1.,.75,max(a.x,a.y)),m*k.y);}`
})};
/* Goku Instinto Superior · Jamais irei te perdoar!: a luz prateada sobe em silêncio, ele some, um risco branco atravessa a arena, tudo fica mudo por um instante e o soco chega. fica a marca prateada no alvo. só o efeito */
FX.gi=()=>{const AU=.25,SM=1.78,CH=1.98,MU=2.02,IM=2.52,SO=6.0,FI=6.8,F=v=>v.toFixed(3);
return fxa({nome:"gi",dur:FI,n:4800,rocha:1,fumo:1,pesado:[2.5,2.9,3.4],
camera:`let s=.10*sm(${AU},${SM},t)*step(t,${SM})+.9*puls(t,${CH},9.)+2.5*puls(t,${IM},2.5);return vec4f(sin(t*97.)*8.*s,cos(t*83.)*7.*s,.06*puls(t,${IM},3.)-.02*jan(${MU},${MU+.1},${IM-.05},${IM},t),mix(320.,1060.,sm(${SM},${CH},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let mu=jan(${MU},${MU+.08},${IM-.03},${IM},t);return vec4f(mix(mix(vec3f(.095,.095,.24),vec3f(.17,.15,.34),sm(${AU},${SM},t)),vec3f(.035,.035,.050),mu)*(1.+.9*puls(t,${IM},2.2)),.96*e);`,
onda:`let q=t-${IM};if(q>0.&&q<1.1){return vec4f(MIRA,q*1250.,2.0*exp(-q*2.3));}let r=t-${SM};if(r>0.&&r<.4){return vec4f(EU,r*900.,.7*exp(-r*5.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){let so=sm(${SM-.02},${SM+.05},t);return vec4f(e*(1.-.7*so),.7*puls(t,.25,4.),1.-.62*so*sm(${FI},${SO},t)-.10*so*sin(t*3.),0.);}if(i==4u){let f=puls(t,${IM},2.6);return vec4f(.4*e,1.*f,1.-.55*jan(${IM},${IM+.03},${IM+.5},${IM+1.1},t),.26*f+.05*jan(${MU},${MU+.05},${IM-.05},${IM},t)*sin(t*90.));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const PT=vec3f(.70,.80,1.);const BC=vec3f(.97,.98,1.);const AZ=vec3f(.16,.38,1.);const RX=vec3f(.46,.20,1.);const OU=vec3f(1.,.86,.40);const PISO=560.;
fn mudo(t:f32)->f32{return jan(${MU},${MU+.08},${IM-.03},${IM},t);}`,
campo:`var o=vec4f(0.);let e0=p-EU;let v=p-MIRA;let r=length(v);let a=atan2(v.y,v.x);let mu=mudo(t);
 // aura prateada: cortina de luz com fios que sobem
 {let f=sm(${AU},${AU+.6},t)*sm(${SM+.10},${SM-.04},t);if(f>0.&&p.x<560.){let q=vec2f(p.x-EU.x,PISO+30.-p.y);let g=sm(${AU},${SM-.2},t);let s=aura(q,86.+46.*g,250.+210.*g,t*.85,.2,PT,AZ);o=vec4f(o.rgb+s.rgb*f*1.05,s.a*f);let s2=aura(q,60.+34.*g,200.+170.*g,t*1.1,.6,mix(RX,PT,.4),RX);o=vec4f(o.rgb+s2.rgb*f*.62,o.a);
   let l=length(vec2f(q.x,(p.y-PISO-12.)*3.8));o=vec4f(o.rgb+(PT*ga(l,230.)*.38+RX*ga(l,360.)*.22)*f*step(430.,p.y)*sm(430.,540.,p.y)*sm(560.,400.,p.x),o.a);for(var i=0;i<3;i++){let h=fract(t*.8+f32(i)*.333);o=vec4f(o.rgb+aro(l-60.-260.*h,1.8)*PT*jan(0.,.15,.5,1.,h)*.6*f*step(440.,p.y),o.a);}}}
 // ele some: a silhueta de luz se desfaz em fatias
 {let q=t-${SM};if(q>0.&&q<.5){for(var i=0;i<3;i++){let fi=f32(i);let x=EU.x+q*(260.+300.*fi);let w=abs(p.x-x)-(34.-8.*fi)*sm(.5,0.,q);let sl=step(.42,ns(vec2f(fi*7.,p.y*.11+q*30.)));o=vec4f(o.rgb+(BC*sm(2.,-6.,w)*.55+PT*cauda(max(w,0.),14.)*.35)*sl*ga(p.y-350.,95.)*exp(-q*(6.+2.*fi)),o.a);}o=vec4f(o.rgb+abreAro(length(e0*vec2f(1.6,1.)),q/.5,40.,240.,2.6)*PT,o.a);}}
 // o risco que atravessa a arena
 {let q=t-${SM-.02};if(q>0.&&t<${IM+.6}){let k=sat(q/${(CH-SM+.02).toFixed(2)});let x1=mix(EU.x,1700.,pow(k,.7));let x0=mix(EU.x-60.,1000.,sm(${CH},${IM+.5},t));let y=p.y-350.-7.*nr(p.x*.012+floor(t*24.)*3.)*sm(${CH},${SM},t);let W=(2.2+13.*exp(-max(t-${CH},0.)*5.))*sm(x0-40.,x0+260.,p.x);let m=sm(1.,-1.,abs(y)-W)*step(p.x,x1)*step(x0-40.,p.x);let c=mix(PT,BC,mu);let f=mix(1.,.62,mu)*sm(${IM+.6},${IM+.1},t);o=vec4f(o.rgb+f*(BC*m*1.5+(c*ga(y,6.+W)*.9+mix(AZ,vec3f(.35),mu)*cauda(y,24.)*.45)*step(p.x,x1)*sm(x0-40.,x0+120.,p.x)),o.a);
   // rasgo no chão
   if(p.y>PISO-6.){let oP=o;let yy=(p.y-PISO-22.)*3.-9.*sin(p.x*.05)-14.*nr(p.x*.021);let ab=sm(EU.x,EU.x+160.,p.x)*step(p.x,x1);let ww=10.*ab;o=sobre(o,vec3f(.006),sm(3.,-3.,abs(yy)-ww)*.85*ab*sm(${SO},${SO-1.},t));o=vec4f(o.rgb+PT*(ga(abs(yy)-ww,3.)*.9+cauda(abs(yy)-ww,14.)*.25)*ab*(.35+.9*exp(-max(t-${IM},0.)*1.4))*sm(${SO},${SO-1.},t),o.a);o=mix(oP,o,sm(PISO-6.,PISO-6.+48.,p.y));}}}
 // instante mudo: traços finos convergem no alvo e um círculo se fecha
 if(mu>0.&&r<1100.){let n=ns(vec2f(a*26.,3.));let li=pow(n,7.)*2.2;let R=260.*(1.-sm(${MU},${IM},t))+34.;o=vec4f(o.rgb+mu*(vec3f(.75)*li*sm(R+20.,R+190.,r)*sm(1100.,420.,r)+BC*ga(r-R,1.8)*1.1+BC*ga(r,13.)*1.4),o.a);}
 // o soco
 {let q=t-${IM};if(q>0.&&q<2.2){
   // casca torcida de vento: branca com fiapos roxos e dourados
   let sw=a+r*.0062-q*6.;let n=nv(uni(sw)*.20+vec2f(r*.0010-q*.5,q*.1));let n2=nv(uni(sw*1.)*.46+vec2f(r*.0022-q*.9,.4));let D=70.+330.*(1.-exp(-q*4.2));let d=r-D*(.72+.55*n.r);let f=jan(0.,.03,.28,1.35,q);let fi=pow(1.-abs(n2.r*2.-1.),4.);let br=pow(sat(.5+.5*sin(sw*3.+n.g*3.)),3.);
   o=vec4f(o.rgb+f*((BC*ga(d,7.)*1.1+PT*ga(d,30.)*.75+RX*cauda(d,60.)*.40)+sm(20.,-120.,d)*(PT*fi*.34+BC*br*n2.g*.22+RX*(1.-br)*n.b*.42)+OU*pow(sat(.5+.5*cos(sw*2.+1.+n.b*2.)),14.)*ga(d+20.,44.)*1.0),max(o.a,f*.35*sm(20.,-60.,d)));
   o=vec4f(o.rgb+sol(v,38.*exp(-q*6.),PT,t)*sm(.9,.3,q),o.a);
   // cones de ar atrás do alvo e anéis de pressão de lado
   for(var i=0;i<4;i++){let fi2=f32(i);let z=(q-.05*fi2)/1.0;let e=vec2f((p.x-MIRA.x-40.-150.*fi2*sm(0.,.3,q))*3.4,v.y);o=vec4f(o.rgb+abreAro(length(e),z,30.,330.+110.*fi2,2.8)*mix(BC,PT,.5)*.9,o.a);}
   o=vec4f(o.rgb+abreAro(r,q/1.1,60.,1050.,3.2)*BC+abreAro(r,(q-.12)/1.2,40.,860.,2.4)*RX+abreAro(length(vec2f(v.x,(p.y-PISO-10.)*3.8)),(q-.03)/1.2,40.,980.,3.)*PT*.9,o.a);
   for(var i=0;i<9;i++){let g=f32(i)*.698+.35*h1(f32(i)*3.);let dd=(fract((a-g)/TAU+.5)-.5)*TAU*r;let L=(260.+330.*h1(f32(i)*5.))*(1.-exp(-q*10.));o=vec4f(o.rgb+(BC*ga(dd,3.)*1.+PT*cauda(dd,10.)*.4)*sm(L,L*.2,r)*exp(-q*3.6),o.a);}}
  if(p.y>450.){let oP=o;let k=racha(p,vec2f(MIRA.x,PISO+14.),q,390.);let s=sm(${SO+.1},${SO-1.1},t);o=vec4f(o.rgb+(PT*k.x*1.0+BC*k.x*k.x*.15)*s*(.4+.9*exp(-max(q,0.))),o.a);o=mix(oP,o,sm(450.,450.+48.,p.y));}}
 return o;`,
frente:`var o=vec4f(0.);
 // marca prateada no alvo: três garras de luz em volta de um losango, que bate a cada tempo
 let q=t-${IM+.95};if(q>0.&&p.x>900.){let v=p-MIRA;let l=length(v);let a=atan2(v.y,v.x);let e=sm(0.,.2,q)*sm(${SO+.35},${SO-.35},t);let R=mix(150.,72.,1.-pow(1.-sat(q/.35),3.));let pu=0.;let b=1.+.9*exp(-fract(q*1.15)*5.);let g=a+t*.5;let u0=(fract(g/TAU*3.)-.5)/3.*TAU;let w=7.5*sm(.80,.0,abs(u0));let d=abs(l-R-10.*u0)-w;let m=sm(1.,-1.,d);o=vec4f(e*(mix(PT*.7,BC,sm(0.,-4.,d))*m*b+PT*cauda(max(d,0.),8.)*.42*sm(.95,.5,abs(u0))*b+RX*ga(l-R-20.,1.4)*.7),e*m*.9);
  let z=fract(q*1.15);o=vec4f(o.rgb+abreAro(l,z,R,70.,1.8)*PT*.65*e+abreAro(l,q/.5,40.,180.,2.6)*BC,o.a);let di=abs(v.x)*.9+abs(v.y+104.)*.62-12.;let dm=sm(1.,-1.,di);o=por(o,vec4f((mix(RX,PT,step(0.,v.x))*(.6+.5*b)+BC*ga(di+1.6,1.3))*dm,dm),e);}
 // INALVEJÁVEL: o contorno dele vira só um brilho que treme
 let q2=t-${IM+.7};if(q2>0.&&p.x<420.){let v=p-EU;let l=length(v);let a=atan2(v.y,v.x);let e=sm(0.,.4,q2)*sm(${SO+.35},${SO-.35},t);let n=nv(uni(a+t*.4)*.2+vec2f(0.,t*.15));let d=l-74.-8.*(n.r-.5);let sl=.35+.65*step(.35,ns(vec2f(3.,p.y*.08-t*5.)));o=vec4f(o.rgb+e*sl*(PT*ga(d,2.)*.95+AZ*cauda(d,9.)*.40+BC*ga(d,2.5)*pow(sat(cos(a-t*2.2)),20.)*1.4),o.a);}
 return o;`,
parte:`
 // pó de luz que sobe da aura
 if(i<1100u){let L=.7+.8*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${AU}||t0>${SM}){return nada();}let g=sm(${AU},${SM},t0);let u0=(h1(n+s)-.5)*2.;let o=vec2f(EU.x+u0*(90.+110.*g)*(1.-.3*q)+10.*sin(q*7.+n),PISO+26.-(210.+280.*g)*q*(.5+.6*b.y));return traco(o,o+vec2f(0.,4.+22.*b.z*b.z),.5+1.6*b.x*b.x*b.x,mix(select(AZ,RX,a.y>.6),BC,b.y)*sin(PI*q)*1.0*step(.4,b.y+b.x));}
 if(i<1130u){let q=fract(t*(.35+.3*a.z)+a.x);let f=sm(.6,1.2,t)*sm(${IM+.2},${IM},t);return placa(vec2f(40.+1200.*b.x,PISO+40.*a.y-330.*q*(.4+.6*b.y)),(4.+17.*b.z*b.z)*sm(0.,.1,q)*sm(1.,.75,q)*f,n+t*1.4*(a.z-.5),.75,vec3f(.15,.13,.23)*(1.-.6*mudo(t)),2.,1.,n,0.);}
 // relâmpago fino
 if(i<1610u){let ch=(i-1130u)/48u;let id=(i-1130u)%48u;let g=f32(ch);let l=fract(t*6.+g*.37);let s=g*41.+floor(t*6.+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);if(ch<4u){let f=jan(.7,1.1,${SM-.05},${SM},t)*step(.4,m.z);let sd=select(-1.,1.,m.x>.5);return raio(id,EU+vec2f(sd*50.,120.*(m.y-.5)),EU+vec2f(sd*(110.+80.*m.z),200.*(m.x-.5)),s,.9,1.5,mix(AZ,BC,.5)*f*ci*1.8);}let q=t-${IM};let f=sm(0.,.04,q)*sm(1.1,.2,q);let an=TAU*m.x;return raio(id,MIRA+uni(an)*70.,MIRA+uni(an)*(260.+300.*m.y),s,.85,2.8,mix(PT,RX,step(.55,m.z))*f*ci*2.2);}
 // riscos da passagem
 if(i<2300u){if((b.x>.36&&b.x<.64)||a.z>.45){return nada();}let q=t-${SM}-.20*a.x;let D=.25+.5*a.y;if(q<0.||q>D){return nada();}let x=EU.x+(1400.-EU.x)*a.x;let o=vec2f(x+260.*q,350.+(b.x-.5)*(b.x-.5)*sign(b.x-.5)*560.);return traco(o,o-vec2f(60.+190.*b.y,0.),.5+1.4*b.z*b.z,mix(AZ,PT,b.y)*sm(D,D*.2,q)*1.3*(1.-.5*mudo(t)));}
 if(i<3700u){let q=t-${IM}-.03*a.x;let D=.5+1.3*a.y;if(q<0.||q>D){return nada();}let u0=uni(n*2.4);let v=u0*(140.+1350.*b.x*b.x)+vec2f(330.*b.z,0.);let k=(1.-exp(-q*2.3))/2.3;let o=MIRA+v*k+vec2f(0.,150.*q*q);return traco(o,o-v*.045*exp(-q*2.3),.6+1.7*b.y*b.y,select(select(mix(PT,BC,b.z),RX,a.z>.72),OU,a.z>.90)*sm(D,D*.25,q)*2.1);}
 if(i<3780u){return vapor(a,b,t-${IM}-.12*a.x,1.6,vec2f(MIRA.x+40.,480.),vec2f(420.,260.),120.,vec3f(.34,.32,.44),.42,0.);}
 if(i<3880u){return entulho(n,a,b,t-${IM}-.02*a.x,vec2f(MIRA.x,PISO),930.,vec3f(.19,.17,.26),0.);}
 return poeira(n,a,b,t,mix(select(AZ,RX,a.y>.6),PT,b.y),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t)*(1.-.9*mudo(t)));`
})};
/* Kefla · Você Não Conseguirá Desviar Nessa Distância!!: uma esfera verde e uma vermelha giram juntas, viram um redemoinho só, são arremessadas em hélice e engolem o time inimigo. ficam as estrelas do ATORDOAMENTO. só o efeito */
FX.kf=()=>{const NA=.20,FU=1.25,LC=2.10,HI=2.60,EX=3.72,SO=6.1,FI=6.9;
return fxa({nome:"kf",dur:FI,n:5000,rocha:1,fumo:1,pesado:[2.0,3.2,4.0],
camera:`let s=.5*puls(t,${FU},5.)+.9*puls(t,${LC},6.)+1.*puls(t,${HI},4.)+.5*jan(${HI},${HI+.1},${EX-.05},${EX},t)+2.3*puls(t,${EX},2.5);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*7.*s,.05*puls(t,${EX},3.),mix(360.,980.,sm(${LC},${HI},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.10,.085,.040),mix(vec3f(.25,.060,.045),vec3f(.12,.20,.045),.5+.5*sin(t*4.)),sm(.3,${FU},t))*(1.+.7*puls(t,${EX},2.2)),.95*e);`,
onda:`let q=t-${EX};if(q>0.&&q<1.1){return vec4f(MIRA,q*1100.,1.8*exp(-q*2.4));}let r=t-${FU};if(r>0.&&r<.4){return vec4f(bC(t),r*900.,.7*exp(-r*5.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(2.8,2.2,t),.6*puls(t,.2,5.),1.,0.);}if(i>2u){let f=puls(t,${EX},3.);return vec4f(.35*e,.7*puls(t,${HI},5.)+f,1.-.92*sm(${HI+.02},${HI+.2},t)*sm(${EX+1.},${EX+.4},t),.07*jan(${HI},${HI+.05},${EX},${EX+.1},t)+.22*f+.02*sm(${EX+1.2},${EX+1.6},t));}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const VD=vec3f(.36,1.,.060);const VL=vec3f(.80,1.,.30);const VM=vec3f(1.,.045,.090);const RS=vec3f(1.,.30,.30);const BC=vec3f(1.,.99,.88);const PISO=560.;
fn jt(t:f32)->f32{return sm(${NA+.3},${FU},t);}
fn bC(t:f32)->vec2f{let k=sat((t-${LC})/${(HI-LC).toFixed(2)});let e=k*k;let A=vec2f(318.,300.)+vec2f(-34.*jan(${LC-.25},${LC-.04},${LC},${LC+.08},t),0.);return mix(A,vec2f(1066.,350.),e)-vec2f(0.,50.*sin(PI*k));}
fn bR(t:f32)->f32{return 24.+54.*sm(${FU},${LC-.2},t)+5.*sin(t*31.)*step(${FU},t)+136.*sm(${HI},${HI+.75},t)+26.*sm(${EX-.25},${EX},t);}
// as duas esferas antes de se juntarem
fn duas(j:f32,t:f32)->vec2f{let k=jt(t);let g=t*4.2+9.*k*k+j*PI;return vec2f(318.,300.)+vec2f(cos(g)*118.,sin(g)*96.)*(1.-k*.94);}
// redemoinho: duas lâminas de cor que se enrolam, com fio claro entre elas
fn rede(v:vec2f,R:f32,t:f32)->vec4f{let r=length(v);if(r>R*2.4||R<2.){return vec4f(0.);}let k=r/R;let a=atan2(v.y,v.x);let z=sqrt(max(1.-k*k,0.));let m=sm(1.012,.985,k);let n=nv(uni(a+k*2.2)*k*.21+vec2f(t*.10,-t*.07));let n2=nv(uni(a-k*3.+t*2.)*k*.55+vec2f(.3,t*.2));let ph=a*2.+4.6*pow(k,.75)-t*10.5+(n.r-.5)*1.5;let s=sin(ph);let mi=sm(-.16,.16,s);
 var c=mix(VM*(.42+.75*n2.r),VD*(.36+.75*n2.g),mi);let gi=pow(sat(cos(ph*3.+n2.b*3.)),8.);c+=mix(RS,VL,mi)*gi*.42;c+=mix(RS,VL,mi)*pow(1.-z,2.2)*.85;c+=BC*(ga(s,.13)*.85*sm(.03,.2,k)+ga(r,R*.22)*1.35);c*=m;let fo=max(r-R,0.);c+=(BC*ga(r-R,1.6+R*.012)*.85)+mix(VM,VD,.5+.5*sin(a-t*5.))*(cauda(fo,R*.14+3.)*.65+cauda(fo,R*.5)*.42)*(1.-m)*sm(2.4,1.4,k);
 let l2=nv(vec2f(a/TAU*2.-t*1.1+k*.4,k*.25));c+=mix(VM,VD,step(.5,fract((a-t*5.)/TAU+k*.4)))*pow(l2.b,4.)*ga(k-1.16,.15)*(1.-m)*1.2;return vec4f(c,m*.95);}`,
campo:`var o=vec4f(0.);let c=bC(t);let R=bR(t);let v=p-c;let r=length(v);let on=sm(${FU-.10},${FU+.02},t)*step(t,${EX});
 // chão
 if(p.y>450.){let oP=o;let w=vec2f(p.x-c.x,(p.y-PISO-12.)*3.7);let l=length(w);let h=sat(1.-(PISO-c.y-R)/330.);let a=atan2(w.y,w.x);o=vec4f(mix(VM,VD,.5+.5*sin(a+t*5.))*(ga(l,R*2.3+80.)*.45)*sm(.3,1.,t)*step(t,${EX})*(.35+.8*h*h),0.);
  let mo=jan(${HI},${HI+.15},${EX-.02},${EX},t);if(mo>0.){let s=a*2.+l*.022-t*16.;o=vec4f(o.rgb+(VD*pow(sat(sin(s)),5.)+VM*1.1*pow(sat(-sin(s)),5.)+BC*pow(sat(sin(s*3.)),18.)*.5)*ga(l-230.,200.)*.62*mo,o.a);}
  let k=racha(p,vec2f(1066.,PISO+12.),t-${HI},370.);let s=sm(${SO+.1},${SO-1.1},t);o=sobre(o,vec3f(.010,.010,.006),sm(330.,120.,k.y)*.6*sm(0.,.2,t-${HI})*s);o=vec4f(o.rgb+(mix(VM,VD,.5+.5*sin(atan2(p.y-PISO,p.x-1066.)*3.))*k.x*1.1+BC*k.x*k.x*.15)*s*(.5+.7*exp(-max(t-${EX},0.))),o.a);
  if(p.y>PISO&&on>0.){let q=vec2f(p.x+4.*sin(p.y*.33+t*4.),2.*PISO-p.y-(p.y-PISO)*.4)-c;let s2=rede(q,R,t);o=vec4f(o.rgb+s2.rgb*.32*sm(725.,PISO,p.y),o.a);}o=mix(oP,o,sm(450.,450.+48.,p.y));}
 // duas esferas e os arcos que deixam
 if(t<${FU+.05}){let f=sm(${NA},${NA+.15},t);for(var j=0;j<2;j++){let fj=f32(j);let cc=select(VD,VM,j==1);let q=duas(fj,t);let w=p-q;let RR=(9.+17.*sm(${NA},${NA+.7},t))*(1.+.08*sin(t*37.+fj));o=vec4f(o.rgb+(bola(w,RR,t*1.3,mix(cc,select(VL,RS,j==1),.5),cc)*vec3f(1.,.98,.9)+sol(w,7.,cc,t)*.7)*f,o.a);
   var dm=1e4;var km=0.;var pa=q;for(var i=1;i<12;i++){let pb=duas(fj,t-.024*f32(i));let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let d=length(p-pa-e*x);if(d<dm){dm=d;km=(f32(i)-1.+x)/11.;}pa=pb;}let W=RR*.62*(1.-km);o=vec4f(o.rgb+f*(mix(cc,BC,.55)*sm(1.,-W,dm-W)*1.1+cc*cauda(max(dm-W,0.),8.)*.6)*(1.-km)*(1.-km),o.a);}}
 // junção
 {let q=t-${FU+.0};if(q>0.&&q<1.){o=vec4f(o.rgb+sol(v,26.*exp(-q*6.),VL,t)*sm(.8,.3,q)+abreAro(r,q/.8,30.,340.,2.4)*VD+abreAro(r,(q-.08)/.8,24.,250.,2.2)*VM,o.a);}}
 // hélice do arremesso
 {let f=jan(${LC+.05},${LC+.15},${HI+.15},${HI+.45},t);if(f>0.&&p.x>250.&&p.x<c.x&&t<${EX}){let k=sat((p.x-300.)/766.);let yc=mix(300.,350.,k)-50.*sin(PI*sqrt(k));let x=p.x;for(var j=0;j<2;j++){let ph=x*.021-t*21.+f32(j)*PI;let am=(26.+30.*k);let dp=cos(ph);let d=(p.y-yc-am*sin(ph))/sqrt(1.+.44*am*am*.00176*dp*dp*2.);let cc=select(VD,VM,j==1);let w=4.6*(.7+.4*dp);o=vec4f(o.rgb+f*sm(c.x-900.*(1.-.0),c.x-30.,x)*mix(.35,1.,sm(-.4,.4,dp))*(mix(cc,BC,.6)*ga(d,w)*1.3+cc*cauda(d,w*2.6)*.6),o.a);}let n=nv(vec2f(x*.0015-t*2.4,(p.y-yc)*.012));o=vec4f(o.rgb+f*mix(VM,VD,n.g)*pow(n.r,2.5)*sm(70.,10.,abs(p.y-yc))*sm(c.x-700.,c.x,x),o.a);}}
 if(on>0.){let s=rede(v,R,t);let ap=sm(${EX-.32},${EX},t);o=por(o,vec4f(s.rgb*(1.+.25*ap),s.a),on);o=vec4f(o.rgb+BC*ga(r,R*.6*ap+1.)*ap*.9,o.a);
  // anéis inclinados
  for(var i=0;i<2;i++){let e=gira(v,.55-1.1*f32(i)+.2*sin(t*2.))*vec2f(1.,3.4);let l=length(e)-R*(1.28+.16*f32(i));let a=atan2(e.y,e.x);if(e.y<0.||r>R){o=vec4f(o.rgb+select(VD,VM,i==1)*(ga(l,3.)*1.+cauda(l,10.)*.35)*q2(sat(.5+.5*cos(a-t*(10.+3.*f32(i)))))*on*select(.3,1.,e.y>0.),o.a);}}}
 // estouro em duas cores
 {let q=t-${EX};if(q>0.&&q<2.){let b=vec2f(1066.,370.);let w=p-b;let l=length(w);let a=atan2(w.y,w.x);let sw=a+l*.0052-q*3.;let mi=sm(-.35,.35,sin(sw*2.));let s=fogo(w,q,330.,mix(VM,VD*.6,mi)*.42,mix(VM,VD,mi)*1.,mix(RS,VL,mi),BC*1.15);o=por(o,s,1.);o=vec4f(o.rgb+sol(w,40.*exp(-q*6.),mix(VM,VD,.5),t)*sm(.9,.3,q)+abreAro(l,q/1.1,110.,960.,3.)*VD+abreAro(l,(q-.1)/1.1,80.,760.,2.6)*VM+abreAro(length(vec2f(w.x,(p.y-PISO-10.)*3.8)),(q-.03)/1.2,60.,960.,3.)*BC*.7,o.a);}}
 return o;`,
frente:`var o=vec4f(0.);if(t<${EX+.85}||p.x<930.){return o;}
 // ATORDOAMENTO: três estrelas que rodam em cima de cada inimigo
 for(var j=3u;j<6u;j++){let q=t-${EX+.9}-.10*f32(j-3u);if(q<0.){continue;}let v=p-POS(j)-vec2f(0.,-50.);if(abs(v.y)>60.||abs(v.x)>110.){continue;}let e=elast(q*1.2)*sm(${SO+.35},${SO-.3},t);let l=length(v*vec2f(1.,3.6))-58.;o=vec4f(o.rgb+VL*(ga(l,2.4)*.55+cauda(l,8.)*.18)*e*select(.45,1.,v.y>0.),o.a);
  for(var i=0;i<3;i++){let g=t*3.6+f32(i)*2.094;let s=.72+.28*sin(g);let c=vec2f(cos(g)*58.,sin(g)*16.);let d=sEstrela(gira(v-c,t*2.+f32(i))/s,5.,15.*e+.1,6.6*e+.1)*s;let m=sm(1.,-1.,d);let cc=select(VL,RS,i==1);o=por(o,vec4f((cc*(.75+.4*s)+BC*ga(d+2.5,2.)*.6)*m,m),e*s);o=vec4f(o.rgb+cc*cauda(max(d,0.),6.)*.5*(1.-m)*e*s,o.a);}}
 return o;`,
parte:`
 if(i<960u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.2+g*.37);let s=g*41.+floor(t*6.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);let cc=select(VD,VM,(ch&1u)==1u);
  if(ch<5u){let f=jan(${NA+.3},${NA+.5},${FU-.05},${FU},t);let A=duas(f32(ch&1u),t);let B=duas(f32((ch+1u)&1u),t);return raio(id,A,B,s,.55,1.6,mix(cc,BC,.3)*f*ci*2.);}
  if(ch<13u){let f=jan(${FU+.2},${FU+.4},${EX-.03},${EX},t)*step(.3,m.z);let c=bC(t);let R=bR(t);let an=TAU*m.x;return raio(id,c+uni(an)*R,c+uni(an+(m.y-.5)*1.4)*R*(1.25+.4*m.z),s,.9,1.9,cc*f*ci*2.);}
  let q=t-${EX};let f=sm(0.,.04,q)*sm(1.2,.2,q);let an=TAU*m.x;return raio(id,MIRA+uni(an)*80.,MIRA+uni(an)*(270.+280.*m.y),s,.85,2.8,cc*f*ci*2.3);}
 // energia puxada
 if(i<1900u){let q=fract(t*(.8+.8*a.z)+a.x);let f=jan(${NA},${NA+.4},${LC-.1},${LC},t)*sin(PI*q);let an=n*2.4+q*2.2;let r=(1.-q)*(1.-q)*(150.+320.*b.x)+30.+bR(t)*.7*step(${FU},t);let o=vec2f(318.,300.)+uni(an)*r;return traco(o,o+uni(an+1.0)*(5.+30.*(1.-q)*b.y),.5+1.3*b.z*b.z,select(mix(VD,VL,b.y),mix(VM,RS,b.y),a.y>.5)*f*1.5);}
 if(i<2300u){let T=${LC}+${(HI-LC).toFixed(2)}*a.x;let q=t-T;let D=.3+.5*a.y;if(q<0.||q>D){return nada();}let o=bC(T)+uni(n*2.4)*bR(T)*b.x+vec2f(0.,60.*q*q);return traco(o,o-vec2f(20.+50.*b.y,-6.),.5+1.5*b.z*b.z,select(VD,VM,b.z>.5)*sm(D,D*.2,q)*1.8);}
 if(i<3000u){let L=.35+.45*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${HI}||t0>${EX}){return nada();}let g=TAU*h1(n+s);let v=uni(g-1.25)*(240.+480.*b.x);let tt=q*L;let o=bC(t0)+uni(g)*bR(t0)+v*tt+vec2f(0.,180.*tt*tt);return traco(o,o-v*.045,.6+1.5*b.z*b.z,select(mix(VD,VL,b.y),mix(VM,RS,b.y),b.x>.5)*(1.-q)*1.9);}
 if(i<3040u){let q=fract(t*1.1+a.x);let f=jan(${HI+.2},${HI+.5},${EX},${EX+.05},t);let g=n*2.4-t*6.;let r=230.+130.*b.x;return placa(vec2f(1066.+cos(g)*r,PISO-10.+sin(g)*r*.22-190.*q*b.y),(5.+17.*b.z*b.z)*f*sin(PI*q),n+t*5.,.75,vec3f(.20,.17,.10),2.,1.,n,.3);}
 if(i<3120u){return vapor(a,b,t-${EX}-.12*a.x,1.6,vec2f(1066.,480.),vec2f(420.,300.),120.,vec3f(.24,.20,.13),.48,1.5);}
 if(i<3210u){return entulho(n,a,b,t-${EX}-.02*a.x,vec2f(1066.,PISO-10.),900.,vec3f(.20,.17,.10),.7);}
 if(i<4600u){return fagulha(n,a,b,t-${EX}-.04*a.x,vec2f(1066.,370.),1350.,170.,1.5,select(mix(VD,VL,b.z),mix(VM,RS,b.z),a.z>.5));}
 return poeira(n,a,b,t,select(mix(VD,VL,b.y),VM,a.y>.5),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`
})};
/* Turles · Explosão Meteoro!: a bola rosa nasce na palma, cola no alvo, abre engolindo só ele com garras lilás que saem do ponto da mão, e o corpo se desfaz num clarão vertical sobre o chão preto e pontudo. alvo único: nada encosta nos outros dois. só o efeito */
FX.tu=()=>{const CG=.15,DA=.86,CO=1.10,AB=1.40,UP=2.55,SO=4.9,FI=5.6;
return fxa({nome:"tu",dur:FI,n:3600,rocha:1,fumo:1,pesado:[1.8,2.4,2.9],
camera:`let s=.45*puls(t,${CO},8.)+.9*puls(t,${AB},5.)+.32*jan(${AB+.1},${AB+.3},${UP-.1},${UP},t)+2.1*puls(t,${UP},2.8);return vec4f(sin(t*97.)*7.*s,cos(t*83.)*8.*s,.05*puls(t,${UP},3.),mix(320.,1090.,sm(${DA},${AB},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let ne=sm(${AB-.04},${AB+.04},t);return vec4f(mix(vec3f(.060,.085,.21),vec3f(.115,.030,.20),ne)*(1.+.45*puls(t,${AB},5.)+.9*puls(t,${UP},2.4)),.96*e);`,
onda:`let q=t-${UP};if(q>0.&&q<.32){return vec4f(MIRA,q*760.,1.1*exp(-q*5.));}let r=t-${AB};if(r>0.&&r<.28){return vec4f(PA,r*620.,.7*exp(-r*6.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(2.,1.4,t),.6*puls(t,.2,5.),1.,0.);}if(i==4u){return vec4f(.6*e,.9*puls(t,${CO},6.),1.-.96*sm(${AB},${AB+.16},t)*sm(${SO-.5},${SO-1.1},t),.045*puls(t,${CO},7.)+.03*jan(${CO},${CO+.1},${AB},${AB+.1},t)*sin(t*80.));}return vec4f(0.,0.,1.-.45*e,0.);`,
comum:`
const RS=vec3f(1.,.20,.66);const RC=vec3f(1.,.74,.93);const RX=vec3f(.46,.080,1.);const LI=vec3f(.56,.44,1.);const BC=vec3f(1.,.97,1.);const PR=vec3f(.012,.003,.024);const TE=vec3f(.12,.42,.46);
const MA=vec2f(276.,346.);const PISO=560.;const BA=452.;
// ponto da palma no alvo e para onde a bola cresce
const PA=vec2f(1012.,318.);const DI=vec2f(.925,.380);
fn bR(t:f32)->f32{let a=(6.+25.*sm(${CG},${DA-.1},t))*(1.+.05*sin(t*43.));let q=t-${AB};return select(mix(a,17.+2.*sin(t*60.),sm(${DA},${CO},t)),17.+103.*(1.-exp(-q*7.5)*cos(q*9.))+2.5*sin(t*31.)+9.*sm(${UP-.22},${UP},t),q>0.);}
fn bC(t:f32)->vec2f{if(t<${CO}){let k=sat((t-${DA})/${(CO-DA).toFixed(2)});return mix(MA,PA,k*k)-vec2f(26.*jan(${DA-.16},${DA-.03},${DA},${DA+.06},t),26.*sin(PI*k));}return PA+DI*(bR(t)-17.)*.80;}
// recorte: os outros dois inimigos ficam limpos na frente da luz
fn livre(p:vec2f)->f32{return oco(p-POS(3u),50.)*oco(p-POS(5u),50.);}`,
campo:`var o=vec4f(0.);let c=bC(t);let R=bR(t);let v=p-c;let r=length(v);let ne=sm(${AB-.04},${AB+.04},t)*sm(${SO},${SO-1.},t);let lv=livre(p);
 // cena do vídeo: horizonte rosado, chão magenta com sombras compridas
 {let e=sm(.15,.8,t)*sm(${SO+.1},${SO-1.},t);let y=PISO-10.-p.y;let n=nv(vec2f(p.x*.0011+t*.02,p.y*.010));let f=mix(.45,1.,ne);if(y>0.){o=vec4f((RX*exp(-y*.016)*(.16+.30*n.r)+RS*pow(n.g,3.)*exp(-y*.022)*.40)*e*f*sm(0.,46.,y),0.);}else{let so=q2(1.-abs(nv(vec2f(p.x*.0007+p.y*.0016,p.y*.0060)).g*2.-1.));o=vec4f((mix(RX*.20,RS*.42,sm(.30,.75,n.r))*exp(y*.010)*(1.-.75*so)*sm(4.,-44.,y)+RS*ga(p.x-1090.,260.)*.42*exp(y*.012)*sm(${AB},${AB+.3},t))*e*f*sm(0.,-26.,y),0.);}}
 // faixas verdes-água que a explosão empurra, só do lado da mão
 {let f=jan(${AB+.1},${AB+.5},${UP+.8},${UP+1.6},t);if(f>0.&&p.x>780.&&p.x<1010.){for(var i=0;i<4;i++){let fi=f32(i);let D=150.+34.*fi+14.*fract(t*.7+fi*.3);let w=(p-vec2f(1096.,330.))*vec2f(1.,.62);let d=length(w)-D;let n=nv(vec2f(p.y*.0021-t*.35+fi*.3,fi*.2)).r;o=vec4f(o.rgb+TE*ga(d,8.+5.*fi)*(.42-.08*fi)*pow(n,1.6)*1.5*f*sm(1010.,950.,p.x)*sm(780.,860.,p.x),o.a);}}}
 // a bola na palma: meias-luas que se fecham em volta
 {let f=sm(${CG},${CG+.2},t)*sm(${CO+.05},${DA+.1},t);if(f>0.&&r<330.){let a=atan2(v.y,v.x);for(var i=0;i<4;i++){let fi=f32(i);let D=R*(1.40+.38*fi)*(1.+.03*sin(t*9.-fi));let g=a+.5*sin(t*1.7+fi)*.6;let w=(2.+2.8*(1.-fi*.2))*pow(sat(cos(g*.5)),3.);let d=abs(r-D)-w;let k=sm(${CG+.2}+.11*fi,${CG+.4}+.11*fi,t);let cc=select(RS,RX,(i&1)==1);o=vec4f(o.rgb+f*k*(mix(cc,BC,.5)*sm(1.,-1.,d)*q2(sat(cos(g*.5)))+cc*cauda(max(d,0.),6.)*.40*pow(sat(cos(g*.5)),4.)),o.a);}
   for(var i=0;i<3;i++){let h=fract(t*1.6+f32(i)*.333);o=vec4f(o.rgb+aro(r-R-200.*(1.-h)*(1.-h),1.3)*jan(0.,.3,.8,1.,h)*select(RS,RX,i==1)*.6*f*sm(${DA},${DA-.15},t),o.a);}}}
 // o bote: risco fino da palma até o alvo
 {let f=jan(${DA+.02},${DA+.06},${CO},${CO+.25},t);if(f>0.&&p.x>MA.x-20.&&p.x<c.x){let k=sat((p.x-MA.x)/(PA.x-MA.x));let yc=mix(MA.y,PA.y,k)-26.*sin(PI*sqrt(k));let y=p.y-yc;let w=.8+7.*q2(sat((p.x-c.x)/520.+1.));o=vec4f(o.rgb+f*(BC*ga(y,w)*1.1+RS*cauda(y,w*2.6)*.55)*pow(sat((p.x-c.x)/620.+1.),1.5),o.a);}}
 // bola antes de abrir
 if(t>${CG}&&t<${AB+.05}){let f=sm(${CG},${CG+.2},t)*sm(${AB+.05},${AB},t);o=vec4f(o.rgb+(bola(v,R,t*1.2,RC,RS)*vec3f(1.,.90,.98)+sol(v,7.+10.*puls(t,${CO},5.)+5.*sm(${CO},${AB},t),RS,t)*.6)*f,o.a);
  let q=t-${CO};if(q>0.){o=vec4f(o.rgb+abreAro(r,q/.35,14.,88.,2.)*RC+abreAro(length(v*vec2f(2.4,1.)),(q-.06)/.35,12.,96.,2.)*RX,o.a);}}
 // a bola aberta: clarão branco-rosado com garras lilás que nascem na palma
 if(t>${AB}&&t<${UP+.12}&&r<R+150.){let f=sm(${AB},${AB+.05},t)*sm(${UP+.12},${UP},t);let ti=floor(t*12.);let n=nv(v*.0030+vec2f(t*.06,-t*.05));let ed=r-R-2.5*(n.r-.5)*4.;let m=sm(1.5,-2.5,ed);let k=sat(r/R);
  let lz=length(v+DI*R*.0-vec2f(R*.30,R*.22))/R;var b=mix(vec3f(.86,.74,.84),vec3f(.80,.40,.68),sm(.15,1.05,lz+.45*(n.g-.5)));b=mix(b,vec3f(.42,.34,.92),sm(.80,1.,k)*.80);
  // garras: seguem a curva da esfera, grossas na palma e finas na ponta
  let w=p-PA;let rh=length(w);let an=atan2(w.y*DI.x-w.x*DI.y,dot(w,DI));let pal=sm(R*.40,R*.06,rh+7.*(nv(vec2f(an*.5,t*.2)).r-.5));b=mix(b,vec3f(.23,.12,.66),pal*.95);
  let ab=sm(${AB+.02},${AB+.42},t);for(var i=0;i<13;i++){let fi=f32(i);let u0=fi/12.*2.-1.;let th=u0*1.92*(1.-.33*pow(rh/(R*1.7),1.2)*abs(u0))+.045*sin(rh*.05+fi*2.+ti*1.7);let L=R*(1.28-.42*u0*u0)*(.82+.20*h1(fi*3.+floor(t*8.)*.7))*ab;let x=rh/max(L,1.);if(x>1.){continue;}let dd=abs(an-th)*rh;let wi=R*.074*pow(1.-x,.72)+.5;let g=sm(1.1,-1.1,dd-wi);b=mix(b,mix(vec3f(.21,.11,.64),vec3f(.40,.27,.88),x),g*.96);}
  // riscos de tinta na parte de baixo, trocando a cada desenho
  let q=gira(v,-.55);let ce=vec2f(floor(q.x/17.),floor(q.y/6.));let h=h3(ce.x*7.1+ce.y*31.7+ti*3.3);let fq=vec2f(fract(q.x/17.),fract(q.y/6.)-.5);let ri=step(.70,h.x)*sm(.24,.10,abs(fq.y+.25*(h.y-.5)))*sm(.0,.15,fq.x)*sm(.35+.6*h.z,.2+.6*h.z,fq.x)*sm(.05,.55,v.y/R)*sm(.35,.6,rh/R);b=mix(b,mix(PR,vec3f(.16,.05,.34),h.y),ri*.88*ab);
  let br=sm(${UP-.25},${UP},t);b=mix(b,BC*1.05,br*.55);o=por(o,vec4f(b*m,m),f);
  let fo=max(ed,0.);o=vec4f(o.rgb+f*(1.-m)*lv*(vec3f(.46,.56,1.)*ga(fo,8.)*.70+LI*cauda(fo,14.)*.42+RX*cauda(fo,34.)*.24*sm(150.,60.,fo)),o.a);
  let z=t-${AB};o=vec4f(o.rgb+lv*(abreAro(r,z/.45,30.,150.,2.4)*RC+abreAro(r,(z-.08)/.5,24.,190.,2.)*RX),o.a);}
 // clarão vertical: o corpo se desfaz para cima
 {let q=t-${UP};if(q>0.&&q<2.1&&abs(p.x-1090.)<230.){let f=jan(0.,.05,.75,1.75,q);let x=p.x-1090.;let h=BA-p.y;let ti=floor(t*15.);let W=(118.+16.*exp(-q*6.))*(1.-.16*sm(.8,1.8,q));let tp=430.*(1.-exp(-q*9.));
   let ja=9.*ns(vec2f(h*.05+t*7.,3.+step(0.,x)*5.))-4.+7.*(ns(vec2f(h*.013-t*3.,9.))-.5);let dx=abs(x)-W+ja+.055*max(h,0.);let co=sm(2.,-7.,dx)*sm(-2.,6.,h)*sm(tp,tp-170.,h+44.*ns(vec2f(x*.09,ti)));let al=mix(1.,.10,sm(90.,300.,h));
   let fa=ns(vec2f(x*.020+4.,1.+t*.5));let f2=ns(vec2f(x*.075,t*2.));var b=mix(vec3f(.90,.80,.90),vec3f(.86,.46,.76),sm(.35,.80,fa));b=mix(b,vec3f(.50,.38,.95),sm(.66,1.,f2)*.55);
   // riscos pretos que correm para cima
   let rx=floor((x+400.)/4.2);let hr=h3(rx*3.7+floor(t*9.+h1(rx)*4.)*.0);let po=fract(h*.0032-t*(1.5+1.3*hr.y)+hr.z);let st=step(.60,hr.x)*sm(.40,.30,abs(fract((x+400.)/4.2)-.5))*jan(0.,.05,.10+.24*hr.y,.36+.2*hr.y,po)*sm(30.,90.,h);b=mix(b,PR,st*.92*sm(1.6,.5,q));
   // massa escura do alvo: sobe, se rasga em franjas e some
   let su=70.*q+60.*q*q;let mw=vec2f(x*1.05,(h-86.-su)*1.0);let nm=nv(vec2f(x*.0044,h*.0015-q*.35));let fr=ns(vec2f(x*.16,2.))*46.*sat(.25+q*1.2);let bl=length(mw*vec2f(1.,select(.86,1.15,mw.y>0.)))-(82.-26.*q)+46.*(nm.r-.5)+fr*sm(-20.,50.,abs(mw.y));let bm=sm(2.,-4.,bl)*sm(1.05,.55,q+.55*(nm.g-.5));let bc=mix(vec3f(.018,.003,.045),vec3f(.085,.014,.18),sm(.35,.75,nm.b+.25*sin(x*.05)));b=mix(b,bc+LI*.16*ga(bl+3.,2.),bm);
   let ma=co*mix(al,1.,bm*.8)*lv;o=por(o,vec4f(b*ma,ma),f);o=vec4f(o.rgb+f*lv*(RC*ga(max(dx,0.),7.)*.55+LI*cauda(max(dx,0.),17.)*.42+RX*cauda(max(dx,0.),44.)*.22*sm(110.,40.,dx))*(1.-co)*sm(-6.,24.,h)*sm(300.,40.,h),o.a);
   // chão preto e pontudo na frente da luz
   let id=floor((x+400.)/19.+.5*ns(vec2f(1.,x*.01)));let tr=1.-abs(fract((x+400.)/19.+.5*ns(vec2f(1.,x*.01)))*2.-1.);let al2=(7.+42.*pow(h1(id*5.3),1.6))*pow(tr,1.5)*sm(0.,.10,q)*sm(1.,.72,abs(x)/(W+34.));let base=sqrt(max(1.-x*x/((W+34.)*(W+34.)),0.))*17.;let dk=sm(1.2,-1.2,h-al2-3.)*sm(-base-2.,-base+2.,h)*step(abs(x),W+34.);let fk=sm(0.,.06,q)*sm(${SO-.3-UP},${SO-1.3-UP},q);o=por(o,vec4f(PR*dk,dk),fk*lv);o=vec4f(o.rgb+RS*ga(h-al2-3.,1.6)*step(abs(x),W+30.)*.8*fk*lv*sm(.9,.3,q),o.a);}
  if(q>0.&&q<.9){let l=length(p-MIRA);o=vec4f(o.rgb+lv*(sol(p-MIRA,14.*exp(-q*12.),RS,t)*sm(200.,60.,l)*sm(.7,.2,q)+abreAro(l,q/.5,60.,120.,2.8)*RC+abreAro(length(vec2f(p.x-1090.,(p.y-BA)*4.2)),(q-.02)/.6,60.,130.,2.4)*RS),o.a);}}
 return o;`,
parte:`
 if(i<864u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*6.2+g*.37);let s=g*41.+floor(t*6.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);let R=bR(t);let c=bC(t);let an=TAU*m.x;
  if(ch<6u){let f=jan(${CG+.25},${CG+.5},${DA},${DA+.05},t);return raio(id,c+uni(an)*R,c+uni(an+(m.y-.5)*1.2)*(R+24.+70.*m.z),s,.95,1.5,mix(RS,LI,m.y)*f*ci*2.);}
  if(ch<13u){let an=(m.x-.5)*1.7+select(0.,PI,m.y>.5);let f=jan(${CO},${CO+.04},${UP-.02},${UP+.05},t)*step(.25,m.z);return raio(id,c+uni(an)*R*.96,c+uni(an+(m.z-.5)*.5)*(R+12.+34.*m.z),s,.95,1.6,mix(LI,BC,m.y*.5)*f*ci*2.);}
  let q=t-${UP};let f=sm(0.,.03,q)*sm(.8,.15,q);let sd=select(-1.,1.,m.x>.5);return raio(id,vec2f(1090.+sd*100.,BA-20.-60.*m.y),vec2f(1090.+sd*(150.+60.*m.z),BA-30.-120.*m.y),s,.9,2.,mix(RS,LI,m.z)*f*ci*2.);}
 // energia puxada para a palma
 if(i<1450u){let q=fract(t*(1.+.9*a.z)+a.x);let f=jan(${CG},${CG+.3},${DA-.08},${DA},t)*sin(PI*q);let an=n*2.4+q*1.6;let r=(1.-q)*(1.-q)*(90.+250.*b.x)+bR(t)*1.4;let o=MA+uni(an)*r;return traco(o,o+uni(an+.5)*(5.+28.*(1.-q)*b.y),.5+1.3*b.z*b.z,select(mix(RS,RC,b.y),mix(RX,LI,b.y),a.y>.5)*f*1.5);}
 // rastro do bote
 if(i<1650u){let T=${DA}+${(CO-DA).toFixed(2)}*a.x;let q=t-T;let D=.2+.35*a.y;if(q<0.||q>D){return nada();}let o=bC(T)+(b.xy-.5)*24.+vec2f(0.,50.*q*q);return traco(o,o-vec2f(16.+46.*b.y,-3.),.5+1.3*b.z*b.z,mix(RS,RC,b.y)*sm(D,D*.2,q)*1.7);}
 // batida da palma e abertura
 if(i<2050u){let h=i%2u;let q=t-select(${CO},${AB},h==1u)-.02*a.x;let D=.22+.35*a.y;if(q<0.||q>D){return nada();}let vv=uni(n*2.4)*(70.+300.*b.x*b.x);let k=(1.-exp(-q*4.))/4.;let o=PA+vv*k*1.6+vec2f(0.,160.*q*q);return traco(o,o-vv*.04*exp(-q*4.),.5+1.3*b.y*b.y,mix(RS,RC,b.z)*sm(D,D*.25,q)*1.8);}
 // lascas pretas que sobem dos dois lados do corpo
 if(i<2240u){let q=t-${UP}-.55*a.x*a.x;let D=.8+.9*a.y;if(q<0.||q>D){return nada();}let sd=select(-1.,1.,a.z>.5);let x=sd*(54.+66.*b.x);let o=vec2f(1090.+x+sd*22.*q,BA-16.-(40.+230.*b.y)*(1.-exp(-q*2.4))-60.*q);return placa(o,(3.+13.*b.z*b.z)*sm(D,D*.55,q)*sm(0.,.06,q),n+q*(b.x-.5)*9.,.45+.5*b.y,PR,10.,sm(D,D*.6,q),0.,0.);}
 // faíscas do estouro: abrem curtas, para cima e para os lados
 if(i<2900u){let q=t-${UP}-.04*a.x;let D=.35+.65*a.y;if(q<0.||q>D){return nada();}let sd=select(-1.,1.,b.x>.5);let vv=vec2f(sd*(60.+230.*a.z*a.z),-(80.+430.*b.y));let k=(1.-exp(-q*3.))/3.;let o=vec2f(1090.+sd*(60.+60.*a.z),BA-24.)+vv*k+vec2f(0.,240.*q*q);return traco(o,o-(vv*exp(-q*3.)+vec2f(0.,480.*q))*.04,.5+1.4*b.z*b.z,select(mix(RS,RC,b.z*.5),LI,a.z>.6)*sm(D,D*.25,q)*1.4*step(.4,b.x+.2*a.y));}
 if(i<2930u){let q=t-${UP}-.02*a.x;if(q<0.||q>1.6){return nada();}let sd=select(-1.,1.,a.y>.5);let vv=vec2f(sd*(60.+200.*b.x),-(120.+260.*b.y));let k=(1.-exp(-q*1.4))/1.4;let o=vec2f(1090.+sd*90.,BA)+vv*k+vec2f(0.,360.*q*q);if(o.y>PISO+60.){return nada();}return placa(o,(4.+11.*b.z*b.z)*sm(1.6,1.,q),n+q*(a.z-.5)*9.,.8,vec3f(.16,.09,.19),2.,1.,n,.1);}
 // fumaça baixa que fica no lugar dele
 if(i<2965u){let q=t-${UP+.55}-.5*a.x;let D=1.1+.5*b.x;if(q<0.||q>D){return nada();}return placa(vec2f(1090.+(a.y-.5)*170.,BA-14.-(20.+60.*b.y)*q),(24.+40.*q)*(.6+.6*b.z),(a.z-.5)*2.,1.,vec3f(.17,.10,.22),3.,.36*sm(0.,.2,q)*sm(D,D*.4,q),4.+q*30.,0.);}
 return poeira(n,a,b,t,select(mix(RX,LI,b.y),RS,a.y>.6),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`,
desenho:`if(k.x<10.5){let d=max(abs(q.x)*.9+abs(q.y)*.55-.8,-q.y*.8+q.x*.4-.7);let m=sm(.06,-.06,d);return vec4f(c*m*k.y+vec3f(.70,.25,1.)*ga(d,.09)*.45*k.y,m*k.y);}`
})};
/* Sakura · Cura de Katsuyu!: o losango da testa se abre em pétalas de luz, três ramos floridos correm até os aliados, a flor desabrocha em cada um e cinco botões acesos contam os turnos. só o efeito */
FX.sak=()=>{const SE=.18,AB=.95,RM=1.35,CH=[2.45,2.62,2.79],SO=6.4,FI=7.2,F=v=>v.toFixed(3);
return fxa({nome:"sak",dur:FI,n:4400,pesado:[1.3,2.8,3.4],
camera:`let s=.5*puls(t,${AB},5.)${CH.map(v=>`+.22*puls(t,${F(v)},7.)`).join("")};return vec4f(sin(t*97.)*5.*s,cos(t*83.)*5.*s,0.,640.);`,
clima:`let e=sm(.05,.6,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.12,.055,.13),vec3f(.050,.17,.125),sm(${AB},${CH[0]},t))*(1.+.35*puls(t,${CH[1]},2.)),.94*e);`,
onda:`let q=t-${AB};if(q>0.&&q<.7){return vec4f(CO,q*800.,.6*exp(-q*3.5));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i<3u){let T=cT(i);return vec4f(e*(select(0.,.8,i==1u)*sm(1.4,.8,t)+sm(T,T+.15,t)),.7*puls(t,T,3.),1.,.05*puls(t,T,4.));}return vec4f(0.,0.,1.-.7*e,0.);`,
comum:`
const VD=vec3f(.080,1.,.50);const VC=vec3f(.55,1.,.80);const RS=vec3f(1.,.30,.58);const RC=vec3f(1.,.74,.86);const BC=vec3f(.98,1.,.98);const RX=vec3f(.52,.16,1.);
const CO=vec2f(660.,300.);const PISO=560.;
fn cT(j:u32)->f32{return array<f32,3>(${CH.map(F).join(",")})[j];}
fn some(t:f32)->f32{return sm(${SO+.15},${SO-.75},t);}
// ramo de cada aliado
fn ramo(j:u32,k:f32,t:f32)->vec2f{let y=f32(j)-1.;let D=POS(j)+vec2f(78.,0.);let B=vec2f(560.,CO.y+y*200.+40.);let C=vec2f(400.,D.y-y*70.+select(0.,-90.,j==1u));let u0=1.-k;return u0*u0*u0*CO+3.*u0*u0*k*B+3.*u0*k*k*C+k*k*k*D+vec2f(0.,5.*sin(k*8.+t*1.6+y)*sin(PI*k));}
fn cab(j:u32,t:f32)->f32{return sm(${RM}+.10*f32(j),cT(j),t);}
// flor de cinco pétalas com corte na ponta. ab = quanto abriu. x = luz da pétala, y = distância, z = perto do miolo
fn flor(q0:vec2f,R:f32,ab:f32,gi:f32)->vec3f{let q=gira(q0,gi);let r=length(q)/R;let a=atan2(q.y,q.x);let s=(fract(a/TAU*5.+.5)-.5)/5.*TAU;let w=.60*mix(.35,1.,ab);let k=s/w;let co=.12*exp(-k*k*30.);let l=(1.-pow(abs(k),2.3)*.42-co)*mix(.55,1.,ab);let d=max((r-l)*R,(abs(s)-w)*r*R);let lu=.55+.45*r+.22*cos(k*9.)*r-.18*exp(-abs(k)*14.);return vec3f(lu,d,r);}
fn floresc(q:vec2f,R:f32,ab:f32,gi:f32,f:f32)->vec4f{if(R<1.||length(q)>R*1.8){return vec4f(0.);}let b=flor(q,R*.97,ab,gi+.628);let c=flor(q,R*.80,ab,gi);var o=vec4f(0.);let mb=sm(1.,-1.,b.y);o=vec4f((mix(RS*vec3f(.42,.30,.36),RS*vec3f(.80,1.05,.85),b.z*b.x)+RC*ga(b.y+1.4,1.0)*.50)*mb,mb*.92);let mc=sm(1.,-1.,c.y);o=por(o,vec4f((mix(RS*vec3f(.55,.40,.45),mix(RS,RC,.55)*.82,c.z*c.x)+RC*ga(c.y+1.4,1.0)*.65)*mc,mc*.95),1.);let a=atan2(q.y,q.x);let r=length(q)/R;let es=sm(.055,.0,abs(fract(a/TAU*13.)-.5)*r*.5)*sm(.40,.36,r)*step(.05,r)+sm(.045,.02,length(vec2f((fract(a/TAU*13.)-.5)*r*.48,r-.38)));o=vec4f(o.rgb+vec3f(1.,.78,.25)*es*.62*mc+RC*ga(r,.09)*.7,o.a);o=vec4f(o.rgb+RS*cauda(max(min(b.y,c.y),0.),R*.14)*.22*(1.-max(mb,mc)),o.a);return o*f;}`,
campo:`var o=vec4f(0.);let v=p-CO;let r=length(v);let a=atan2(v.y,v.x);let so=some(t);
 // luz do corpo dela até o centro
 {let q=(t-.10)/.55;if(q>0.&&q<1.2){let k=sat(q);let c=mix(EU,CO,k*k*(3.-2.*k))-vec2f(0.,70.*sin(PI*k));o=vec4f(sol(p-c,9.*sm(0.,.2,q)*sm(1.2,1.,q),RS,t),0.);}}
 // chão: poça de luz verde com ondas calmas
 if(p.y>450.){let oP=o;let l=length(vec2f(p.x-520.,(p.y-PISO-20.)*3.9));let e=sm(${AB},${CH[0]},t)*so;let n=nv(vec2f(p.x*.0018+t*.03,p.y*.012-t*.05));var on=0.;for(var i=0;i<3;i++){let h=fract(t*.42+f32(i)*.333);on+=ga(l-60.-640.*h,5.)*jan(0.,.1,.5,1.,h);}o=vec4f(o.rgb+(VD*ga(l,460.)*.075+VC*on*.30+VD*pow(n.r,3.)*.20*ga(l,560.))*e*sm(450.,540.,p.y),o.a);o=mix(oP,o,sm(450.,450.+48.,p.y));}
 // o selo: losango que acende e solta linhas pelo ar
 {let e=sm(${SE+.35},${SE+.6},t)*so;if(e>0.&&r<460.){let ab=sm(${AB},${AB+.5},t);let g=t*.35;
   o=vec4f(o.rgb+(RS*ga(r,190.)*.10+VD*ga(r,240.)*.10*ab)*e*sm(460.,330.,r),o.a);
   // faixas do selo: oito linhas que saem em ângulo e dobram
   for(var i=0;i<8;i++){let fi=f32(i);let q=gira(v,-(fi*.7854+.3927*0.));let L=(120.+70.*f32(i%2))*sm(.05*fi,.55+.05*fi,(t-${AB})*1.1);if(L<1.||q.x<0.||q.x>L+20.){continue;}let y=q.y-16.*sm(.35,.60,q.x/(120.+70.*f32(i%2)));let w=4.6*sm(L,L-60.,q.x)*sm(18.,40.,q.x);let d=abs(y)-w;let m=sm(1.,-1.,d)*step(.4,w);o=vec4f(o.rgb+e*(mix(RX,RS,.4)*m*.95+BC*ga(d+1.,1.)*.45*step(.4,w)+RX*cauda(max(d,0.),7.)*.40*step(.4,w)),max(o.a,m*.5*e));}
   for(var i=0;i<3;i++){let R=(74.+46.*f32(i))*elast((t-${AB}-.06*f32(i))*1.1);let s=a+t*select(.5,-.4,i==1);let tr=sm(.30,.24,abs(fract(s/TAU*(10.+6.*f32(i)))-.5));o=vec4f(o.rgb+e*mix(VC,RS,f32(i%2)*.8)*(ga(r-R,1.4)*.70+cauda(r-R,6.)*.14+ga(r-R-7.,2.2)*tr*.4)*step(1.,f32(i))*step(4.,R),o.a);}
   // flor grande que abre
   let fl=floresc(v,150.*sm(${AB-.05},${AB+.75},t)*(1.+.02*sin(t*2.4)),sm(${AB},${AB+.9},t),.3+.18*t,1.);o=por(o,fl,e*.92);
   let dl=abs(v.x)*1.15+abs(v.y)*.70-(12.+19.*sm(${SE+.35},${AB},t))*(1.+.25*puls(t,${AB},4.));let m=sm(1.,-1.,dl);o=por(o,vec4f((mix(RX,RS,.45)*(.75+.5*step(0.,v.x))+BC*ga(dl+2.4,1.8)*1.0)*m,m),e);o=vec4f(o.rgb+mix(RX,RS,.5)*cauda(max(dl,0.),11.)*.6*(1.-m)*e,o.a);
   let q=t-${AB};if(q>0.&&q<1.){o=vec4f(o.rgb+abreAro(r,q/.9,40.,420.,2.4)*RC+abreAro(r,(q-.1)/.9,30.,300.,2.)*VC,o.a);}}}
 // ramos: caule de luz torcido em dois fios
 for(var j=0u;j<3u;j++){let kb=cab(j,t);if(kb<=0.||so<=0.){continue;}var dm=1e4;var km=0.;var sg=1.;var pa=ramo(j,.10*kb,t);for(var i=1;i<=18;i++){let k=mix(.10*kb,kb,f32(i)/18.);let pb=ramo(j,k,t);let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let w=p-pa-e*x;let d=length(w);if(d<dm){dm=d;km=mix(.10*kb,kb,(f32(i)-1.+x)/18.);sg=sign(w.x*e.y-w.y*e.x);}pa=pb;}if(dm>70.){continue;}
  let y=dm*sg;let f=.8*so*sm(.10,.2,km);for(var i=0;i<2;i++){let ph=km*34.-t*2.4+f32(i)*PI+f32(j);let d=y-5.5*sin(ph);let fr=.55+.45*cos(ph);o=vec4f(o.rgb+f*(mix(VD,VC,.6)*ga(d,1.9)*1.25+VD*cauda(d,6.)*.38)*fr,o.a);}let pu=ga(fract(km*1.4-t*.9)-.5,.05);o=vec4f(o.rgb+f*(BC*pu*ga(y,6.)*1.3+VD*cauda(y,24.)*.13),o.a);if(kb<1.){o=vec4f(o.rgb+sol(p-ramo(j,kb,t),9.,VC,t)*sm(0.,.1,kb),o.a);}
  // flores e folhas no caminho
  for(var i=0;i<5;i++){let fi=f32(i);let kf=.24+.155*fi;let g=sm(kf,kf+.16,kb);if(g<=0.){continue;}let c=ramo(j,kf,t);let lado=select(-1.,1.,(i&1)==1);let q=p-c-vec2f(3.,lado*13.);if(dot(q,q)>1700.){continue;}o=por(o,floresc(q,(13.+5.*h1(fi*3.+f32(j)))*elast(g*.8),g,fi+t*.3,1.),so);}}
 return o;`,
frente:`var o=vec4f(0.);if(p.x>330.){return o;}let so=sm(${SO+.35},${SO-.35},t);
 for(var j=0u;j<3u;j++){let q=t-cT(j);if(q<0.){continue;}let v=p-POS(j);let l=length(v);let a=atan2(v.y,v.x);
  // véu de cura que sobe
  if(abs(v.x)<76.&&v.y<72.&&v.y>-120.){let n=nv(vec2f(v.x*.006+f32(j)*.4,p.y*.0020+t*.42));o=vec4f(o.rgb+mix(VD,VC,n.g)*q2(n.r)*.5*ga(v.x,46.)*sm(-120.,-10.,v.y)*sm(72.,40.,v.y)*so*(.55+.7*exp(-q*1.5)),o.a);}
  if(l>140.){continue;}let e=sm(0.,.15,q)*so;
  // pétalas grandes atrás do retrato: só a coroa aparece
  let b=oco(v,43.);let R=88.*elast(q*.9);let f=floresc(v,R,sm(0.,.6,q),.2*t+f32(j),1.);o=por(o,f*vec4f(vec3f(.92),1.),e*b*.85*sm(4.5,2.2,q*.75));
  o=vec4f(o.rgb+e*(VC*ga(l-R*.80,1.8)*.85+VD*cauda(l-R*.80,7.)*.34),o.a);
  // cinco botões: um por turno
  for(var i=0;i<5;i++){let g=-PI*.5+f32(i)*1.2566+0.*t;let c=uni(g)*66.;let z=q-.28-.11*f32(i);if(z<0.){continue;}let w=v-c;if(dot(w,w)>900.){continue;}let s=elast(z*1.4);let d=length(w)-7.5*s;let m=sm(1.,-1.,d);let ba=1.+.5*exp(-fract(t*.9+f32(i)*.2)*4.);o=por(o,vec4f((VD*.7*ba+VC*sm(3.,-7.,length(w-vec2f(-2.,-2.5))-2.)+BC*ga(d+1.4,1.1)*.8)*m,m),e);o=vec4f(o.rgb+VD*cauda(max(d,0.),6.)*.65*ba*(1.-m)*e*s,o.a);}
  o=vec4f(o.rgb+(BC*ga(l,40.)*1.2+VC*ga(l,80.)*.6)*exp(-q*5.)+abreAro(l,q/.8,34.,130.,2.2)*VC+abreAro(l,(q-.1)/.8,30.,90.,1.8)*RS,o.a);}
 return o;`,
parte:`
 // pétalas: rodam em volta do selo, depois são levadas pelo ar
 if(i<260u){let L=2.0+1.6*a.z;let p0=(t+a.x*6.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${SE}||t0>${SO-1.2}){return nada();}let g=n*2.4+q*3.2+s;let r=60.+330.*q*(.5+.6*b.x);let o=CO+vec2f(cos(g)*r*1.35-150.*q*q,sin(g)*r*.75+90.*q*q+12.*sin(q*13.+n));return placa(o,(7.+11.*b.z)*sm(0.,.12,q)*sm(1.,.7,q),n+q*7.+sin(t*2.+n),.62+.38*sin(q*17.+n),mix(RS*.9,RC,b.y),5.,.95*sm(0.,.1,q)*some(t),1.,0.);}
 // pólen e chakra puxados para o selo
 if(i<900u){let q=fract(t*(.6+.6*a.z)+a.x);let f=jan(${SE},${SE+.5},${AB},${AB+.3},t)*sin(PI*q);let an=n*2.4+q*1.5;let r=(1.-q)*(1.-q)*(130.+330.*b.x)+16.;let o=CO+uni(an)*r;return traco(o,o+uni(an+.5)*(4.+22.*(1.-q)*b.y),.5+1.2*b.z*b.z,select(mix(RS,RC,b.y),VC,a.y>.6)*f*1.5);}
 if(i<1300u){return fagulha(n,a,b,t-${AB}-.05*a.x,CO,620.,60.,1.3,select(mix(RS,RC,b.z),VC,a.z>.5));}
 // pó ao longo dos ramos
 if(i<2100u){let j=i%3u;let L=.8+.9*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;let kb=cab(j,t0);if(kb<=.02||t0>${SO-1.}){return nada();}let k=h1(n+s)*kb;let o=ramo(j,k,t0)+(b.xy-.5)*30.*(.4+q)+vec2f(0.,-34.*q);return traco(o,o+vec2f(-3.,-3.-7.*b.z),.5+1.3*b.z*b.z,select(mix(VD,VC,b.y),RC,a.y>.75)*sin(PI*q)*.85*step(.5,b.y+.2*a.y));}
 // centelhas e cruzes de cura
 if(i<2900u){let j=i%3u;let L=.9+.9*a.z;let p0=(t-cT(j)+a.x*L)/L;let q=fract(p0);let s=floor(p0)*3.;if(t-q*L<cT(j)){return nada();}let g=TAU*h1(n+s);let o=POS(j)+vec2f(cos(g)*(50.+30.*b.x),sin(g)*50.+20.-95.*q);return traco(o,o+vec2f(0.,4.+12.*b.y),.5+1.2*b.z*b.z,select(mix(VD,VC,b.y),RC,a.y>.8)*sin(PI*q)*some(t)*.95*step(.45,a.y));}
 if(i<2945u){let j=i%3u;let q=t-cT(j)-.2-2.2*a.x;let D=1.1+.5*a.y;if(q<0.||q>D){return nada();}let z=q/D;return placa(POS(j)+vec2f((b.x-.5)*120.+6.*sin(q*5.+n),50.-140.*z*(.6+.6*b.y)),(5.+7.*b.z)*sm(0.,.15,z)*sm(1.,.6,z),0.,1.,VD,10.,sm(0.,.15,z)*sm(1.,.6,z)*some(t),0.,0.);}
 if(i<3400u){return nada();}
 return poeira(n,a,b,t,select(mix(VD,VC,b.y),RC,a.y>.65),sm(.1,.7,t)*sm(${FI-.1},${SO-.3},t)*.9);`,
desenho:`if(k.x<10.5){let a=abs(q);let d=min(max(a.x-.24,a.y-.80),max(a.y-.24,a.x-.80));let m=sm(.05,-.05,d);return vec4f((c*(.75+.5*sm(.7,-.7,q.y))+vec3f(1.)*ga(d+.12,.09)*.7)*m*k.y+c*cauda(max(d,0.),.14)*.35*k.y*sm(1.,.75,max(a.x,a.y)),m*k.y);}`
})};
/* Levi · Não está se divertindo!?: os ganchos cravam no alto, ele sobe pelos cabos, gira em volta do alvo cortando e desce num talho só que racha a arena. lâmina: arte do próprio jogo. só o efeito */
FX.lv=()=>{const HK=.20,DA=.72,OR=1.30,C=[1.44,1.66,1.86,2.04,2.20],SU=2.36,FN=2.98,SO=5.7,FI=6.5,F=v=>v.toFixed(3);
return fxa({nome:"lv",dur:FI,n:4600,rocha:1,fumo:1,tx:[ARTE_LAMINA],pesado:[1.8,2.2,3.2],
camera:`var s=.25*puls(t,${HK+.2},8.)+2.0*puls(t,${FN},3.);${C.map((v,i)=>`s+=${(.45+.08*i).toFixed(2)}*puls(t,${F(v)},10.);`).join("")}return vec4f(sin(t*97.)*8.*s,cos(t*83.)*8.*s,.05*puls(t,${FN},3.),mix(320.,1040.,sm(${DA},${OR},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let pa=jan(${SU+.1},${SU+.3},${FN-.05},${FN},t);return vec4f(mix(vec3f(.055,.085,.105),vec3f(.060,.150,.190),sm(${DA},${OR+.4},t))*(1.-.5*pa)*(1.+1.*puls(t,${FN},2.5)),.95*e);`,
onda:`let q=t-${FN};if(q>0.&&q<1.){return vec4f(MIRA,q*1150.,1.6*exp(-q*2.7));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*(sm(1.1,.7,t)+sm(${FN+.5},${FN+.8},t)),.6*puls(t,.2,5.)+.7*puls(t,${FN+.7},4.),1.-.8*jan(${DA},${DA+.12},${FN+.4},${FN+.7},t),0.);}if(i==4u){var h=0.;${C.map(v=>`h+=puls(t,${F(v)},10.);`).join("")}let f=puls(t,${FN},3.);return vec4f(.4*e,.5*min(h,1.4)+f,1.,.06*min(h,1.5)+.22*f);}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const AC=vec3f(.56,.82,.92);const CI=vec3f(.20,.80,1.);const AZ=vec3f(.060,.30,.55);const BC=vec3f(.95,1.,1.);const VM=vec3f(1.,.055,.060);
const PISO=560.;const G1=vec2f(560.,14.);const G2=vec2f(1010.,6.);
fn cT(j:u32)->f32{return array<f32,5>(${C.map(F).join(",")})[j];}
// caminho do voo
fn voo(t:f32)->vec2f{let k=sat((t-${DA})/${(OR-DA).toFixed(2)});if(k<1.){let u0=1.-k*k*(1.6-.6*k);let v=1.-u0;return u0*u0*u0*EU+3.*u0*u0*v*vec2f(330.,600.)+3.*u0*v*v*vec2f(660.,40.)+v*v*v*vec2f(915.,210.);}
 let q=sat((t-${OR})/${(SU-OR).toFixed(2)});if(q<1.){let g=-2.46+q*(14.6+1.5*q);let R=mix(vec2f(226.,150.),vec2f(178.,136.),q);return MIRA+gira(uni(g)*R,-.32);}
 let P=MIRA+gira(uni(-2.46+16.1)*vec2f(178.,136.),-.32);let z=sm(${SU},${SU+.34},t);let A=mix(P,vec2f(830.,64.),z)-vec2f(0.,6.*sin((t-${SU})*9.));let w=sat((t-${FN-.13})/.13);return mix(A,vec2f(1330.,640.),w*w);}
fn noar(t:f32)->f32{return sm(${DA},${DA+.06},t)*sm(${FN+.16},${FN+.06},t);}
// lâmina do jogo: q.x ao longo a partir da guarda, L = tamanho do desenho
fn lamina(q:vec2f,L:f32)->vec4f{let u0=vec2f(q.x/L+.215,q.y/(L*.205)+.54);if(any(u0<vec2f(.002))||any(u0>vec2f(.998))){return vec4f(0.);}let c=textureSampleLevel(tx0,sl,u0,0.);return vec4f(c.rgb*1.15+BC*pow(c.r,3.)*.35*c.a,c.a);}
fn cabo(p:vec2f,A:vec2f,B:vec2f,fo:f32,t:f32)->vec3f{let e=B-A;let L=max(length(e),1.);let U=e/L;let x=dot(p-A,U);let y=dot(p-A,vec2f(-U.y,U.x))-fo*4.*sat(x/L)*(1.-sat(x/L))-sin(x*.06-t*70.)*fo*.05*sin(PI*sat(x/L));if(x<0.||x>L){return vec3f(0.);}return AC*(ga(y,1.1)*.85+cauda(y,4.)*.16)+BC*ga(y,1.)*ga(fract(x/L*1.2-t*2.4)-.5,.05)*1.2;}`,
campo:`var o=vec4f(0.);let v=p-MIRA;let r=length(v);let a=atan2(v.y,v.x);let H=voo(t);let na=noar(t);
 // luz fria de cima e névoa rente ao chão
 {let e=sm(.1,.7,t)*sm(${SO},${SO-1.},t);let x=p.x+p.y*.35;let fx=pow(ns(vec2f(x*.010+t*.07,3.))*.6+ns(vec2f(x*.027-t*.11,8.))*.4,3.4);o=vec4f(AC*fx*.40*sm(560.,30.,p.y)*e,0.);if(p.y>PISO-60.){let oP=o;let n=nv(vec2f(p.x*.0013-t*.10,p.y*.0065));o=vec4f(o.rgb+AC*pow(n.r,2.5)*.26*sm(PISO-60.,PISO+30.,p.y)*e,o.a);o=mix(oP,o,sm(PISO-60.,PISO-60.+48.,p.y));}}
 // ganchos e cabos
 {let f1=sm(${HK},${HK+.17},t);let f2=sm(${HK+.12},${HK+.29},t);let sai=sm(${FN-.05},${FN-.2},t);let O=select(EU,H,t>${DA});let te=1.-sm(${HK+.3},${DA},t);if(t>${HK}&&sai>0.){let A=mix(EU,G1,f1);let B=mix(EU,G2,f2);let s1=sm(${OR+.1},${OR-.1},t);o=vec4f(o.rgb+cabo(p,O,A,18.*te+7.*puls(t,${HK+.17},7.)*sin(t*60.),t)*s1+cabo(p,O,B,26.*te+9.*puls(t,${HK+.29},7.)*sin(t*54.),t)*sai,o.a);
   for(var i=0;i<2;i++){let g=select(A,B,i==1);let ff=select(f1,f2,i==1);let T=select(${F(HK+.17)},${F(HK+.29)},i==1);let q=p-g;let d=max(abs(q.x)*.9+abs(q.y)*.7-9.,-9.);o=vec4f(o.rgb+(BC*sm(1.,-1.,d)*1.1+AC*cauda(max(d,0.),6.)*.5+sol(q,13.*puls(t,T,6.),CI,t))*select(s1,sai,i==1),o.a);}}}
 // rastro do voo: jato de gás branco com miolo ciano
 if(na>0.||t<${FN+.7}){var dm=1e4;var km=1.;var pa=H;let te=min(t,${FN+.02});pa=voo(te);for(var i=1;i<24;i++){let tt=te-.018*f32(i);if(tt<${DA}){break;}let pb=voo(tt);let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let w=p-pa-e*x;let d=length(w);if(d<dm){dm=d;km=(f32(i)-1.+x)/23.;}pa=pb;}
  let vi=sm(${DA},${DA+.1},t)*sm(${FN+.45},${FN},t);if(dm<120.){let n=nv(p*.0042+vec2f(-t*.4,t*.2));let W=(5.+34.*km)*(.7+.7*n.r);let f=pow(1.-km,1.25)*vi;o=vec4f(o.rgb+f*(BC*ga(dm,2.6+2.*km)*1.15+CI*cauda(dm,7.)*.55+AC*sm(W,W*.1,dm)*pow(n.g,1.6)*.42),max(o.a,f*.22*sm(W,0.,dm)));}}
 // cinco talhos em volta do alvo
 for(var j=0u;j<5u;j++){let q=t-cT(j);if(q<0.||q>.6){continue;}let h=h3(f32(j)*4.1+1.);let an=array<f32,5>(.45,-.62,1.32,-.12,2.35)[j];let w=v-(h.xy-.5)*60.;o=por(o,corte(w,an,270.,16.+2.5*f32(j),select(-.40,.40,(j&1u)==1u),q/.5,CI),1.);let e=gira(w,-an-.22);for(var s=0;s<3;s++){let y=e.y-(f32(s)-1.)*17.;o=vec4f(o.rgb+BC*ga(y,.9)*sm(330.,60.,abs(e.x))*exp(-q*9.)*.8,o.a);}o=vec4f(o.rgb+sol(w,13.*exp(-q*12.),CI,t)+abreAro(r,q/.5,20.,170.,1.8)*AC,o.a);}
 // marcas vermelhas que os talhos deixam
 for(var j=0u;j<5u;j++){let q=t-cT(j)-.05;if(q<0.||t>${FN}+.02){continue;}let h=h3(f32(j)*4.1+1.);let an=array<f32,5>(.45,-.62,1.32,-.12,2.35)[j];let e=gira(v-(h.xy-.5)*60.,-an);o=vec4f(o.rgb+(VM*(ga(e.y,1.6)*1.1+cauda(e.y,6.)*.28)+BC*ga(e.y,.7)*.4)*sm(96.,30.,abs(e.x))*sm(0.,.06,q),o.a);}
 // lâminas em mãos: cruzam e giram com ele
 if(na>0.){let di=normalize(voo(t)-voo(t-.012)+vec2f(.001,0.));let an=atan2(di.y,di.x);let sp=select(0.,(t-${OR})*17.,t>${OR}&&t<${SU});for(var g=2;g>=0;g--){let tt=t-.013*f32(g);let c=voo(tt);let sp2=sp-.013*f32(g)*17.*step(${OR},t)*step(t,${SU});for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let q=gira(p-c,-(an+s*mix(.55,.95,sm(${OR},${OR+.1},t))+sp2+select(0.,PI,i==1&&sp!=0.)));let e=lamina(vec2f(q.x-8.,q.y*s),190.);o=por(o,e*vec4f(vec3f(1.25),1.),na*select(.26,1.,g==0));}}
  o=vec4f(o.rgb+sol(p-H,7.+22.*jan(${SU+.25},${SU+.45},${FN-.08},${FN},t),CI,t)*na*.8,o.a);}
 // o talho final: uma lua enorme e a linha que abre a arena
 {let q=t-${FN};if(q>-.04&&q<2.2){let an=.86;o=por(o,corte(v-vec2f(-30.,-10.),an,650.,62.,.20,(q+.04)/.72,CI),1.);let e=gira(v,-an);let L=760.*sm(-.02,.05,q);let W=(15.*exp(-max(q,0.)*6.)+1.2)*sm(1.6,.6,q);let k=abs(e.x)/L;let y=e.y+6.*nr(e.x*.02);let d=abs(y)-W*sqrt(max(1.-k,0.));o=vec4f(o.rgb+(BC*sm(1.,-1.,d)*1.5+CI*cauda(max(d,0.),10.)*.75)*sm(1.,.6,k)*sm(1.6,.3,q),o.a);
   if(q>0.){o=vec4f(o.rgb+sol(v,42.*exp(-q*6.),CI,t)*sm(.9,.3,q)+abreAro(r,q/1.,50.,860.,3.)*mix(CI,BC,.5)+abreAro(r,(q-.09)/1.,40.,620.,2.2)*AC*.8+abreAro(length(vec2f(v.x,(p.y-PISO-10.)*3.8)),(q-.03)/1.1,50.,900.,2.8)*BC*.7,o.a);
    // lufada em leque
    let sw=ns(vec2f(a*16.,2.));o=vec4f(o.rgb+AC*pow(sw,5.)*1.2*ga(r-520.*(1.-exp(-q*4.)),170.)*exp(-q*2.6),o.a);}}
  if(p.y>450.){let oP=o;let k=racha(p,vec2f(MIRA.x+20.,PISO+14.),q,300.);o=vec4f(o.rgb+(mix(CI,AC,.4)*k.x*.95+BC*k.x*k.x*.14)*sm(${SO+.1},${SO-1.1},t)*(.4+.8*exp(-max(q,0.))),o.a);o=mix(oP,o,sm(450.,450.+48.,p.y));}}
 return o;`,
frente:`var o=vec4f(0.);
 // redução de dano: duas lâminas cruzadas em guarda e o escudo de aço
 let q=t-${FN+.72};if(q>0.&&p.x<460.){let v=p-EU;let l=length(v);let a=atan2(v.y,v.x);let e=sm(0.,.15,q)*sm(${SO+.35},${SO-.35},t);let k=1.-pow(1.-sat(q/.3),3.);let mo=oco(v,46.);for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let an=-PI*.5+s*.80;let c=EU+vec2f(-s*70.,70.)*mix(2.2,1.,k);let w=gira(p-c,-an);o=por(o,lamina(vec2f(w.x-14.,w.y*s),210.)*vec4f(vec3f(1.2),1.),e*(.25+.75*mo));}
  let R=100.*elast(q*1.2);let hx=abs(fract(a/TAU*8.+t*.06)-.5);o=vec4f(o.rgb+e*(AC*ga(l-R,2.)*1.+CI*cauda(l-R,8.)*.40+BC*ga(l-R-8.,2.4)*sm(.32,.28,hx)*.7+BC*ga(l-R,3.)*pow(sat(cos(a-t*2.4)),20.)*1.4)+abreAro(l,q/.7,40.,200.,2.4)*AC,o.a);}
 return o;`,
parte:`
 // gás dos propulsores
 if(i<110u){let L=.55+.4*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if(t0<${DA}||t0>${FN-.12}){return nada();}let o=voo(t0)+(b.xy-.5)*(20.+70.*q)-vec2f(0.,30.*q);return placa(o,(12.+46.*q)*(.6+.7*b.z),(a.z-.5)*3.,1.,vec3f(.42,.56,.62),3.,.34*sm(0.,.1,q)*sm(1.,.3,q),1.+q*38.,0.);}
 // faísca do gancho
 if(i<300u){let h=i%2u;let q=t-select(${F(HK+.17)},${F(HK+.29)},h==1u)-.02*a.x;let D=.3+.4*a.y;if(q<0.||q>D){return nada();}let g=select(G1,G2,h==1u);let vv=uni(.4+2.3*b.x)*(90.+330.*b.y);let o=g+vv*q+vec2f(0.,360.*q*q);return traco(o,o-(vv+vec2f(0.,720.*q))*.04,.6+1.2*b.z*b.z,mix(CI,BC,b.x)*sm(D,D*.25,q)*1.8);}
 // riscos de vento do voo
 if(i<1300u){if(b.x>.13){return nada();}let L=.22+.35*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${DA}||t0>${FN}){return nada();}let c=voo(t0);let d=normalize(voo(t0)-voo(t0-.012)+vec2f(.001,0.));let o=c+(vec2f(h1(n+s),h1(n*2.+s))-.5)*76.-d*70.*q;return traco(o,o-d*(24.+80.*b.y),.45+1.1*b.z*b.z,mix(CI,AC,b.y)*sin(PI*q)*1.);}
 if(i<2500u){let j=i%5u;let q=t-cT(j)-.015*a.x;let D=.25+.5*a.y;if(q<0.||q>D){return nada();}let an=array<f32,5>(.45,-.62,1.32,-.12,2.35)[j]+select(0.,PI,b.z>.5)+(a.z-.5)*.8;let vv=uni(an)*(150.+780.*b.x*b.x);let k=(1.-exp(-q*3.2))/3.2;let o=MIRA+vv*k+vec2f(0.,300.*q*q);return traco(o,o-(vv*exp(-q*3.2)+vec2f(0.,600.*q))*.04,.5+1.5*b.y*b.y,select(mix(CI,BC,b.x*.8),VM,a.z>.74)*sm(D,D*.2,q)*1.9);}
 if(i<3700u){return fagulha(n,a,b,t-${FN}-.03*a.x,MIRA,1400.,190.,1.3,select(mix(CI,BC,b.z),VM,a.z>.88));}
 if(i<3770u){return vapor(a,b,t-${FN}-.10*a.x,1.5,vec2f(1100.,500.),vec2f(440.,260.),110.,vec3f(.30,.38,.42),.40,0.);}
 if(i<3860u){return entulho(n,a,b,t-${FN}-.02*a.x,vec2f(1100.,PISO-6.),840.,vec3f(.17,.20,.22),0.);}
 return poeira(n,a,b,t,mix(AZ*1.6,AC,b.y),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t)*.9);`
})};
/* Mikasa · Se Eu Vencer, Eu Vivo: as feridas já abertas acendem nos inimigos, o cachecol vermelho risca o ar entre os cabos, ela passa pelos três e tudo estoura em dobro. ficam os ponteiros travados da recarga. lâmina: arte do próprio jogo. só o efeito */
FX.mik=()=>{const FE=.25,HK=.45,DA=.88,P=[1.62,1.98,2.34],FN=2.92,F2=3.26,SO=5.9,FI=6.7,F=v=>v.toFixed(3);
return fxa({nome:"mik",dur:FI,n:4700,rocha:1,fumo:1,tx:[ARTE_LAMINA],pesado:[2.2,3.1,3.6],
camera:`var s=1.7*puls(t,${FN},3.6)+1.9*puls(t,${F2},3.);${P.map((v,i)=>`s+=.65*puls(t,${F(v)},9.);`).join("")}return vec4f(sin(t*97.)*8.*s,cos(t*83.)*8.*s,.045*puls(t,${F2},3.),mix(320.,1040.,sm(${DA},${P[0]},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);let pa=jan(${P[2]+.15},${P[2]+.3},${FN-.05},${FN},t);return vec4f(mix(vec3f(.17,.095,.060),vec3f(.27,.075,.060),sm(${DA},${FN},t))*(1.-.55*pa)*(1.+.8*puls(t,${FN},3.)+.8*puls(t,${F2},2.6)),.95*e);`,
onda:`let q=t-${FN};let r=t-${F2};if(r>0.&&r<1.){return vec4f(MIRA,r*1150.,1.7*exp(-r*2.7));}if(q>0.&&q<.4){return vec4f(MIRA,q*1100.,1.2*exp(-q*4.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(1.3,.8,t),.6*puls(t,.2,5.),1.-.8*jan(${DA},${DA+.12},${F2+.4},${F2+.8},t),0.);}if(i>2u){let T=pT(i-3u);let f=puls(t,${FN},4.)+puls(t,${F2},3.);return vec4f(.35*e,.7*puls(t,T,6.)+.7*f,1.,.06*puls(t,T,7.)+.15*f+.012*sin(t*40.)*sm(${FE},${FE+.4},t)*step(t,${FN}));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const VM=vec3f(1.,.030,.045);const VC=vec3f(1.,.24,.20);const CA=vec3f(.62,.020,.035);const AC=vec3f(.86,.88,.92);const BC=vec3f(1.,.98,.95);const LA=vec3f(1.,.48,.14);
const PISO=560.;const G1=vec2f(610.,8.);const G2=vec2f(1236.,40.);
fn pT(j:u32)->f32{return array<f32,3>(${P.map(F).join(",")})[array<u32,3>(0u,2u,1u)[j]];}
// voo: por cima, passa pelo de cima, mergulha no de baixo e volta no do meio
fn hm(A:vec2f,B:vec2f,Ta:vec2f,Tb:vec2f,k:f32)->vec2f{let k2=k*k;let k3=k2*k;return A*(2.*k3-3.*k2+1.)+Ta*(k3-2.*k2+k)+B*(-2.*k3+3.*k2)+Tb*(k3-k2);}
fn voo(t:f32)->vec2f{let E0=POS(3u);let E1=POS(4u);let E2=POS(5u);if(t<${P[0]}){let k=sat((t-${DA})/${(P[0]-DA).toFixed(2)});return hm(EU,E0,vec2f(300.,-1100.),vec2f(1000.,420.),k*(.55+.45*k));}if(t<${P[1]}){return hm(E0,E2,vec2f(900.,380.),vec2f(-1000.,330.),(t-${P[0]})/${(P[1]-P[0]).toFixed(2)});}if(t<${P[2]}){return hm(E2,E1,vec2f(-900.,300.),vec2f(1100.,-300.),(t-${P[1]})/${(P[2]-P[1]).toFixed(2)});}let k=1.-exp(-(t-${P[2]})*3.6);return E1+vec2f(290.,-80.)*vec2f(k,k)*vec2f(1.05,1.)+vec2f(0.,-250.*k*k);}
fn noar(t:f32)->f32{return sm(${DA},${DA+.06},t)*sm(${P[2]+.34},${P[2]+.14},t);}
fn lamina(q:vec2f,L:f32)->vec4f{let u0=vec2f(q.x/L+.215,q.y/(L*.205)+.54);if(any(u0<vec2f(.002))||any(u0>vec2f(.998))){return vec4f(0.);}let c=textureSampleLevel(tx0,sl,u0,0.);return vec4f(c.rgb*1.15+BC*pow(c.r,3.)*.35*c.a,c.a);}
fn cabo(p:vec2f,A:vec2f,B:vec2f,fo:f32,t:f32)->vec3f{let e=B-A;let L=max(length(e),1.);let U=e/L;let x=dot(p-A,U);let y=dot(p-A,vec2f(-U.y,U.x))-fo*4.*sat(x/L)*(1.-sat(x/L));if(x<0.||x>L){return vec3f(0.);}return AC*(ga(y,1.1)*.8+cauda(y,4.)*.15)+LA*ga(y,1.)*ga(fract(x/L*1.2-t*2.4)-.5,.05)*1.2;}
// três rasgos de garra. s = quanto abriram
fn garra(v:vec2f,s:f32,t:f32)->vec4f{var o=vec4f(0.);for(var i=0;i<3;i++){let fi=f32(i)-1.;let e=gira(v-vec2f(fi*19.,fi*5.),-1.06);let L=(52.-9.*abs(fi))*s;let x=e.x/max(L,1.);let y=e.y+5.*x*x+1.8*nr(e.x*.10+f32(i)*7.);let W=5.4*pow(max(1.-x*x,0.),.8);let d=select(9e2,abs(y)-W,abs(x)<1.);let m=sm(1.,-1.,d);o=por(o,vec4f((CA*.5+VM*(.55+.5*sin(t*8.+fi*2.))*sm(-W,0.,d)+VC*ga(d+1.,1.2)*.9)*m,m),1.);o=vec4f(o.rgb+VM*cauda(max(abs(y)-W,0.),5.)*.45*(1.-m)*sm(1.15,.8,abs(x)),o.a);}return o;}`,
campo:`var o=vec4f(0.);let H=voo(t);let na=noar(t);
 // fim de tarde: poeira dourada e luz baixa
 {let e=sm(.1,.7,t)*sm(${SO},${SO-1.},t);let n=nv(vec2f(p.x*.0008-t*.03,p.y*.0022));let x=p.x-p.y*.5;let fx=pow(ns(vec2f(x*.008+t*.05,3.))*.6+ns(vec2f(x*.024-t*.09,8.))*.4,3.3);o=vec4f((LA*fx*.36+LA*pow(n.r,3.)*.13)*sm(620.,60.,p.y)*e,0.);if(p.y>PISO-60.){let oP=o;let m=nv(vec2f(p.x*.0013-t*.12,p.y*.0065));o=vec4f(o.rgb+mix(LA,VM,.4)*pow(m.r,2.6)*.24*sm(PISO-60.,PISO+30.,p.y)*e,o.a);o=mix(oP,o,sm(PISO-60.,PISO-60.+48.,p.y));}}
 // cabos
 if(t>${HK}&&t<${P[2]+.2}){let O=select(EU,H,t>${DA});let f1=sm(${HK},${HK+.18},t);let f2=sm(${P[0]-.35},${P[0]-.20},t);let te=1.-sm(${HK+.2},${DA},t);let s1=sm(${P[0]},${P[0]-.12},t);let s2=sm(${P[2]+.2},${P[2]},t);let A=mix(EU,G1,f1);o=vec4f(o.rgb+cabo(p,O,A,22.*te,t)*s1+cabo(p,O,mix(O,G2,f2),0.,t)*s2*step(.01,f2)+sol(p-G1,13.*puls(t,${HK+.18},6.),LA,t)+sol(p-G2,11.*puls(t,${P[0]-.20},6.),LA,t),o.a);}
 // o cachecol: fita longa de pano que segue o voo, com dobras e pontas desfiadas
 if(t>${DA}&&t<${FN+.4}){var dm=1e4;var km=1.;var sg=0.;var pa=voo(t);let N=26;for(var i=1;i<N;i++){let f=f32(i);let tt=max(t-.0185*f,${DA-.0});let on=vec2f(9.*sin(f*.62-t*13.),13.*cos(f*.5-t*11.))*sat(f/9.)+vec2f(0.,34.*q2(f/25.));let pb=voo(tt)+on;let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let w=p-pa-e*x;let d=length(w);if(d<dm){dm=d;km=(f-1.+x)/25.;sg=(w.x*e.y-w.y*e.x)/max(length(e),.5);}pa=pb;}
  let viv=sm(${FN+.25},${FN-.05},t)*sm(${DA},${DA+.1},t);if(dm<60.&&viv>0.){let W=(19.+6.*sin(km*14.-t*7.))*sm(0.,.05,km)*(1.-.25*km);let fr=sm(1.,.90,km+.07*ns(vec2f(sg*.5,3.)));let d=abs(sg)-W;let m=sm(1.2,-1.2,max(d,dm-W-1.))*fr;let y=sg/max(W,1.);let n=nv(vec2f(km*1.6,y*.10+.3));let do2=sin(y*4.2+km*22.-t*6.+n.r*3.);let lu=.42+.40*do2+.25*sm(.9,-.7,y);let tr=.90+.10*step(.5,fract(km*170.));var c=mix(CA*.42,VM*.82,sat(lu))*tr+VC*pow(sat(do2),7.)*.42+VC*ga(d+1.2,1.1)*.5;let li=sm(.6,.3,abs(fract(km*11.)-.5)*2.)*step(.82,km);c=mix(c,c*.55,li);o=por(o,vec4f(c*m,m*.97),viv);o=vec4f(o.rgb+VM*cauda(max(d,0.),9.)*.34*(1.-m)*viv*sm(1.,.8,km),o.a);}}
 // lâminas
 if(na>0.){let di=normalize(voo(t)-voo(t-.012)+vec2f(.001,0.));let an=atan2(di.y,di.x);let sp=sin(t*9.)*.25;for(var g=2;g>=0;g--){let c=voo(t-.012*f32(g));for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let q=gira(p-c,-(an+s*(.48+sp)));o=por(o,lamina(vec2f(q.x-8.,q.y*s),196.)*vec4f(vec3f(1.2),1.),na*select(.26,1.,g==0));}}}
 // cada passagem: talho duplo de aço com sangue de luz
 for(var j=0u;j<3u;j++){let q=t-pT(j);let v=p-POS(3u+j);if(q>0.&&q<.7){let an=array<f32,3>(.42,-.34,2.72)[j];o=por(o,corte(v,an,300.,24.,.36,q/.55,mix(VC,AC,.45)),1.);o=por(o,corte(v,an+.9,230.,15.,-.34,(q-.05)/.5,VM),1.);o=vec4f(o.rgb+sol(v,19.*exp(-q*10.),VC,t)+abreAro(length(v),q/.55,20.,190.,2.2)*VC,o.a);}}
 // pausa: linhas vermelhas ligam as três feridas
 {let f=jan(${P[2]+.12},${P[2]+.30},${FN-.02},${FN},t);if(f>0.){let y=p.y;let x=p.x-1090.-6.*nr(y*.03+floor(t*20.));o=vec4f(o.rgb+f*(VM*ga(x,1.8)*1.1+VM*cauda(x,8.)*.3)*sm(170.,200.,y)*sm(530.,500.,y),o.a);for(var j=3u;j<6u;j++){let l=length(p-POS(j));let R=150.*(1.-sm(${P[2]+.12},${FN},t))+26.;o=vec4f(o.rgb+f*(VC*ga(l-R,2.)*.9+sol(p-POS(j),10.*f,VM,t)*.8),o.a);}}}
 // estouro em dobro
 for(var h=0;h<2;h++){let T=select(${FN},${F2},h==1);let q=t-T;if(q<0.||q>1.6){continue;}let G=select(.62,1.,h==1);for(var j=0u;j<3u;j++){let q1=q-.045*f32(j);let v=p-POS(3u+j);let l=length(v);if(q1<=0.){continue;}let s=fogo(v,q1*1.15,175.*G,CA*.30,VM*.75,VC*.85,BC);o=por(o,s,.95);o=vec4f(o.rgb+sol(v,(15.+15.*G)*exp(-q1*8.),VM,t)+abreAro(l,q1/.8,30.,340.*G,2.6)*VC,o.a);
   for(var i=0;i<3;i++){let e=gira(v-vec2f((f32(i)-1.)*22.,0.),-1.06);let L=(170.+250.*G)*sm(0.,.06,q1);let W=(8.*G)*exp(-q1*6.)+.6;let x=abs(e.x)/L;o=vec4f(o.rgb+(BC*ga(e.y,W)*1.1+VM*cauda(e.y,W*3.)*.7)*sm(1.,.2,x)*sm(.8,.15,q1),o.a);}}
  if(h==1){let v=p-MIRA;o=vec4f(o.rgb+abreAro(length(v),q/1.1,100.,900.,3.)*VC+abreAro(length(vec2f(v.x,(p.y-PISO-10.)*3.8)),(q-.03)/1.2,60.,940.,3.)*LA*.8,o.a);}}
 if(p.y>450.){let oP=o;let k=racha(p,vec2f(1090.,PISO+12.),t-${F2},320.);o=vec4f(o.rgb+(VM*k.x*1.05+VC*k.x*k.x*.15)*sm(${SO+.1},${SO-1.1},t)*(.45+.8*exp(-max(t-${F2},0.))),o.a);o=mix(oP,o,sm(450.,450.+48.,p.y));}
 return o;`,
frente:`var o=vec4f(0.);if(p.x<900.){return o;}
 for(var j=0u;j<3u;j++){let v=p-POS(3u+j);let l=length(v);if(l>140.){continue;}
  // feridas: DILACERAÇÃO acumulada
  let ab=sm(${FE}+.10*f32(j),${FE+.3}+.10*f32(j),t)*step(t,${FN}+.045*f32(j));if(ab>0.){o=por(o,garra(v,ab*(1.+.25*sm(${P[2]},${FN},t)+.2*puls(t,pT(j),5.)),t),1.);}
  // +2 de recarga: mostrador com ponteiro preso
  let q=t-${F2+.75}-.10*f32(j);if(q>0.){let e=sm(0.,.15,q)*sm(${SO+.35},${SO-.35},t);let a=atan2(v.y,v.x);let R=68.*elast(q*1.2);let u0=fract((a+PI*.5)/TAU);let se=sm(1.,0.,u0*0.+step(2./12.*sm(.1,.7,q),u0));let tk=sm(1.2,.2,abs(fract(u0*12.+.5)-.5)/12.*TAU*l-1.6)*sm(7.,5.,abs(l-R+9.));let co=sm(1.,-1.,abs(l-R)-3.4);o=vec4f(o.rgb+e*(CA*.5*co+VC*co*se*1.1+VC*cauda(max(abs(l-R)-3.4,0.),6.)*.40*se+AC*tk*.75+VM*ga(l-R-8.,1.2)*.6),max(o.a,co*e*.8));
   let g=-PI*.5+TAU*2./12.*sm(.1,.7,q)+.03*sin(t*50.)*exp(-q*2.);let w=gira(v,-g);let po=sm(1.,-1.,abs(w.y)-2.3*sm(R,R*.5,w.x))*step(44.,w.x)*step(w.x,R-6.);o=por(o,vec4f((VC*.6+BC*.7)*po,po),e);o=vec4f(o.rgb+abreAro(l,q/.6,34.,110.,2.)*VC*e,o.a);}}
 return o;`,
parte:`
 if(i<70u){let L=.55+.4*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if(t0<${DA}||t0>${P[2]}){return nada();}let o=voo(t0)+(b.xy-.5)*(20.+70.*q)-vec2f(0.,30.*q);return placa(o,(12.+42.*q)*(.6+.7*b.z),(a.z-.5)*3.,1.,vec3f(.50,.40,.34),3.,.28*sm(0.,.1,q)*sm(1.,.3,q),1.+q*38.,0.);}
 // gotas de luz que pingam das feridas
 if(i<400u){let j=i%3u;let L=.6+.6*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${FE+.4}||t0>${FN}){return nada();}let tt=q*L;let o=POS(3u+j)+vec2f((h1(n+s)-.5)*62.,(h1(n*2.+s)-.5)*50.)+vec2f((b.x-.5)*40.*tt,30.*tt+230.*tt*tt);return traco(o,o-vec2f(0.,5.+22.*tt),.7+1.3*b.z*b.z,mix(VM,VC,b.y)*(1.-q)*1.5);}
 // vento do voo
 if(i<1200u){if(b.x>.10){return nada();}let L=.22+.35*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${DA}||t0>${P[2]+.1}){return nada();}let d=normalize(voo(t0)-voo(t0-.012)+vec2f(.001,0.));let o=voo(t0)+(vec2f(h1(n+s),h1(n*2.+s))-.5)*76.-d*70.*q;return traco(o,o-d*(24.+80.*b.y),.45+1.1*b.z*b.z,mix(LA,AC,b.y)*sin(PI*q)*.9);}
 if(i<2100u){let j=i%3u;let q=t-pT(j)-.015*a.x;let D=.3+.5*a.y;if(q<0.||q>D){return nada();}let an=array<f32,3>(.42,-.34,2.72)[j]+(a.z-.5)*1.2;let vv=uni(an)*(150.+820.*b.x*b.x);let k=(1.-exp(-q*3.))/3.;let o=POS(3u+j)+vv*k+vec2f(0.,330.*q*q);return traco(o,o-(vv*exp(-q*3.)+vec2f(0.,660.*q))*.04,.5+1.5*b.y*b.y,select(mix(VM,VC,b.x),AC,a.z>.68)*sm(D,D*.2,q)*1.9);}
 if(i<2700u){let j=i%3u;return fagulha(n,a,b,t-${FN}-.045*f32(j)-.02*a.x,POS(3u+j),760.,260.,.9,mix(VM,VC,b.z));}
 if(i<3900u){let j=i%3u;return fagulha(n,a,b,t-${F2}-.045*f32(j)-.02*a.x,POS(3u+j),1150.,240.,1.3,select(mix(VM,VC,b.z),LA,a.z>.75));}
 if(i<3960u){return vapor(a,b,t-${F2}-.10*a.x,1.4,vec2f(1090.,470.),vec2f(400.,320.),110.,vec3f(.24,.12,.10),.42,.3);}
 if(i<4030u){return entulho(n,a,b,t-${F2}-.02*a.x,vec2f(1090.,PISO-6.),800.,vec3f(.21,.14,.11),.08);}
 return poeira(n,a,b,t,mix(LA,VC,b.y*.6),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t)*.9);`
})};
/* Hange · Dediquem seus corações!: seis lanças de trovão cravam nos inimigos, duas em cada um, piscam e detonam em cadeia; os aliados ganham o domo de luz enquanto a chama dela se apaga. lança: arte do próprio jogo. só o efeito */
FX.hange=()=>{const LC=i=>.30+.17*i,VO=.42,EN=1.78,DT=i=>2.30+.15*i,FN=3.30,DO=[2.85,3.02],AP=3.75,SO=6.3,FI=7.1,F=v=>v.toFixed(3),I6=[0,1,2,3,4,5];
return fxa({nome:"hange",dur:FI,n:5400,rocha:1,fumo:1,tx:[ARTE_LANCA],pesado:[2.6,3.0,3.5],
camera:`var s=.25*jan(${EN},${EN+.1},${DT(0)},${DT(0)+.1},t)+2.2*puls(t,${FN},2.7);${I6.map(i=>`s+=.45*puls(t,${F(LC(i)+VO)},10.)+.95*puls(t,${F(DT(i))},6.);`).join("")}return vec4f(sin(t*97.)*8.*s,cos(t*83.)*8.*s,.045*puls(t,${FN},3.),mix(420.,960.,sm(.6,1.6,t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.115,.090,.135),vec3f(.29,.115,.045),sm(${EN},${DT(2)},t)*sm(${AP+1.2},${AP},t)*.8+.2)*(1.+.6*puls(t,${FN},2.2)),.95*e);`,
onda:`let q=t-${FN};if(q>0.&&q<1.){return vec4f(MIRA,q*1150.,1.8*exp(-q*2.5));}${[0,2,4].map(i=>`{let r=t-${F(DT(i))};if(r>0.&&r<.3){return vec4f(aL(${i}u),r*1000.,.9*exp(-r*6.));}}`).join("")}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){let q=sm(${AP},${AP+1.7},t);return vec4f(e*(1.-q),.6*puls(t,.2,5.)+.5*jan(${EN},${EN+.2},${DT(5)},${FN},t),1.-.80*q,0.);}if(i<3u){return vec4f(e*sm(${DO[0]},${DO[0]+.2},t),.8*puls(t,${DO[0]}+.09*f32(i),4.),1.,0.);}let j=i-3u;let T0=${F(DT(0))}+.15*f32(j);let f=puls(t,T0,5.)+puls(t,T0+.45,5.)+puls(t,${FN},3.);return vec4f(.35*e,f,1.-.8*sm(${FN},${FN+.06},t)*sm(${FN+1.},${FN+.4},t),.05*puls(t,.72+.17*f32(j),8.)+.17*min(f,1.5)+.015*sin(t*60.)*sm(${EN},${EN+.2},t)*step(t,${FN}));`,
comum:`
const LA=vec3f(1.,.33,.035);const AM=vec3f(1.,.74,.20);const BC=vec3f(1.,.97,.88);const VM=vec3f(1.,.050,.035);const AC=vec3f(.70,.80,.95);const VD=vec3f(.18,.95,.62);const VC=vec3f(.70,1.,.88);const PISO=560.;
fn lT(j:u32)->f32{return ${F(LC(0))}+.17*f32(j);}
fn dT(j:u32)->f32{return ${F(DT(0))}+.15*f32(j);}
// alvo: a ordem percorre os três e volta
fn alvo(j:u32)->u32{return 3u+(j%3u);}
fn aA(j:u32)->f32{return array<f32,6>(.40,.05,-.42,.72,-.24,-.70)[j];}
fn aL(j:u32)->vec2f{return POS(alvo(j))+array<vec2f,6>(vec2f(-22.,-14.),vec2f(-24.,-10.),vec2f(-20.,12.),vec2f(10.,-26.),vec2f(6.,22.),vec2f(16.,24.))[j];}
// voo: sai do ombro, sobe um pouco e desce reto no alvo
fn lp(j:u32,t:f32)->vec2f{let k=sat((t-lT(j))/${VO});let B=aL(j);let d=uni(aA(j));let A=EU+vec2f(36.,-20.);let C=B-d*420.;let e=k*k*(1.6-.6*k);let u0=1.-e;return u0*u0*A+2.*u0*e*C+e*e*B;}
fn lanc(q:vec2f,L:f32)->vec4f{let u0=vec2f(q.x/L+.965,q.y/(L*.205)+.50);if(any(u0<vec2f(.002))||any(u0>vec2f(.998))){return vec4f(0.);}let c=textureSampleLevel(tx0,sl,u0,0.);return vec4f(c.rgb*1.2+BC*pow(c.b,4.)*.4*c.a,c.a);}`,
campo:`var o=vec4f(0.);
 // vento de chegada e brasa no chão
 {let e=sm(.1,.7,t)*sm(${SO},${SO-1.},t);if(p.y>PISO-60.){let oP=o;let n=nv(vec2f(p.x*.0013-t*.1,p.y*.0065));o=vec4f(mix(AC,LA,sm(${EN},${FN},t))*pow(n.r,2.6)*.24*sm(PISO-60.,PISO+30.,p.y)*e,0.);let k=racha(p,vec2f(1090.,PISO+12.),t-${F(DT(0))},mix(150.,400.,sm(${DT(0)},${FN+.2},t)));o=sobre(o,vec3f(.012,.007,.005),sm(330.,120.,k.y)*.65*sm(${DT(1)},${FN},t)*sm(${SO+.1},${SO-1.},t));o=vec4f(o.rgb+(LA*k.x*1.05+AM*k.x*k.x*.18)*sm(${SO+.1},${SO-1.1},t)*(.5+.8*exp(-max(t-${FN},0.))),o.a);o=mix(oP,o,sm(PISO-60.,PISO-60.+48.,p.y));}}
 // fios de disparo: esticam do corpo dela até cada lança
 {let f=jan(${EN-.25},${EN},${DT(0)-.02},${DT(0)+.05},t);if(f>0.){for(var j=0u;j<6u;j++){let A=EU+vec2f(20.,0.);let B=aL(j)-uni(aA(j))*150.;let e=B-A;let L=length(e);let U=e/L;let x=dot(p-A,U);let y=dot(p-A,vec2f(-U.y,U.x))-(26.*(1.-sm(${EN-.1},${EN+.12},t)))*4.*sat(x/L)*(1.-sat(x/L))-1.2*sin(x*.09-t*90.)*step(${EN},t);if(x<0.||x>L){continue;}let pu=sm(${EN+.1},${DT(0)},t);o=vec4f(o.rgb+f*(AC*(ga(y,.9)*.55+cauda(y,3.5)*.10)+mix(AM,BC,.4)*ga(y,1.4)*ga(x/L-pu,.05)*1.9),o.a);}}}
 // rastro de fogo das lanças
 for(var j=0u;j<6u;j++){let q=t-lT(j);if(q<0.||q>${VO+.35}){continue;}let H=lp(j,t);let d0=normalize(lp(j,min(t,lT(j)+${VO-.01}))-lp(j,min(t,lT(j)+${VO-.01})-.012)+vec2f(.001,0.));let b=H-d0*92.;let w=p-b;let x=-dot(w,d0);let y=dot(w,vec2f(-d0.y,d0.x));let vi=sm(${VO+.25},${VO},q);if(x>-6.&&x<330.&&abs(y)<50.){let n=nv(vec2f(x*.005-t*3.2,y*.016));let W=(9.-.014*x)*(.7+.7*n.r);let d=abs(y)-W;o=vec4f(o.rgb+vi*(mix(LA,BC,sm(0.,-W,d)*exp(-x*.012))*sm(2.,-4.,d)*exp(-x*.0085)*1.3+LA*cauda(max(d,0.),9.)*.5*exp(-x*.010)),o.a);}
   o=vec4f(o.rgb+sol(b,0.,LA,t)*0.+vi*(AM*ga(length(w),15.)*1.2+LA*cauda(length(w),16.)*.45),o.a);
   let h=q-${VO};if(h>0.){let l=length(p-aL(j));o=vec4f(o.rgb+sol(p-aL(j),13.*exp(-h*13.),AM,t)+abreAro(l,h/.4,10.,110.,1.8)*AM*.8,o.a);}}
 // as lanças
 for(var j=0u;j<6u;j++){let q=t-lT(j);if(q<0.||t>dT(j)+.02){continue;}let H=lp(j,t);let tc=min(t,lT(j)+${VO-.01});let d0=normalize(lp(j,tc)-lp(j,tc-.012)+vec2f(.001,0.));let h=q-${VO};let an=atan2(d0.y,d0.x)+select(0.,.07*exp(-h*8.)*sin(h*70.),h>0.);let c=lanc(gira(p-H,-an),172.);o=por(o,c,sm(0.,.06,q));
  // carga: ponto vermelho que pisca cada vez mais rápido
  if(h>0.){let b=H-uni(an)*50.;let pu=pow(.5+.5*sin(t*mix(10.,55.,sm(${EN},${DT(0)},t))+f32(j)*1.3),4.);o=vec4f(o.rgb+(VM*cauda(length(p-b),8.)*1.1+BC*ga(length(p-b),3.))*pu*1.3,o.a);}}
 // detonação em cadeia
 for(var j=0u;j<6u;j++){let q=t-dT(j);if(q<=0.||q>1.4){continue;}let B=aL(j);let v=p-B;let l=length(v);if(l<430.){let s=fogo(v,q*1.1,170.+18.*f32(j%3u),VM*.35,LA*1.,AM,BC);o=por(o,s,1.);o=vec4f(o.rgb+sol(v,25.*exp(-q*8.),AM,t),o.a);}o=vec4f(o.rgb+abreAro(l,q/.7,26.,290.,2.6)*AM*.9,o.a);
  let a=atan2(v.y,v.x);for(var i=0;i<4;i++){let g=f32(i)*1.57+h1(f32(j)*7.+f32(i))*1.4;let dd=(fract((a-g)/TAU+.5)-.5)*TAU*l;let L=(130.+150.*h1(f32(j)*3.+f32(i)*5.))*(1.-exp(-q*12.));o=vec4f(o.rgb+AM*(ga(dd,2.4)+.3*cauda(dd,8.))*sm(L,L*.2,l)*exp(-q*6.),o.a);}}
 {let q=t-${FN};if(q>0.&&q<2.){let v=p-MIRA;let l=length(v);let s=fogo(v-vec2f(0.,20.),q,360.,VM*.32,LA*1.,AM*1.05,BC*1.2);o=por(o,s,1.);o=vec4f(o.rgb+sol(v,42.*exp(-q*6.),AM,t)*sm(.9,.3,q)+abreAro(l,q/1.1,110.,960.,3.2)*AM+abreAro(l,(q-.1)/1.1,80.,740.,2.4)*LA+abreAro(length(vec2f(v.x,(p.y-PISO-10.)*3.8)),(q-.03)/1.2,60.,980.,3.)*BC*.8,o.a);}}
 return o;`,
frente:`var o=vec4f(0.);if(p.x>430.){return o;}
 // aliados: domo de BARREIRA e asas de luz em volta (IMUNIDADE)
 for(var i=0u;i<3u;i+=2u){let q=t-${DO[0]}-.09*f32(i);if(q<0.){continue;}let v=p-POS(i);let l=length(v);if(l>170.){continue;}let a=atan2(v.y,v.x);let e=sm(0.,.12,q)*sm(${SO+.35},${SO-.35},t);let R=70.*elast(q*1.2);let k=l/max(R,1.);let n=nv(uni(a)*.16+vec2f(l*.002-t*.1,f32(i)*.3));let de=step(l,R);
  let g=vec2f(v.x*.5+v.y*.2887,v.y*.57735)/14.;let i0=floor(g+t*.0);let f0=fract(g);let bc=select(vec3f(f0,1.-f0.x-f0.y),vec3f(1.-f0,f0.x+f0.y-1.),f0.x+f0.y>1.);let ed=min(bc.x,min(bc.y,bc.z));let on=ga(fract(q*.6)*2.2-k-.1,.2);
  o=vec4f(o.rgb+e*(de*(VD*sm(.07,.0,ed)*(.14+.7*pow(sat(k),3.)+.7*on)+VD*pow(sat(k),4.)*.32)+VC*ga(l-R,2.)*1.1+VD*cauda(l-R,8.)*.45+BC*ga(l-R,3.)*pow(sat(cos(a-t*2.2)),18.)*1.4),max(o.a,.10*de*e));
  let u0=a/TAU*10.+t*.22;let d=(fract(u0)-.5)/10.*TAU*l;let x=(l-R-10.)/15.;let m=sm(1.,-1.,abs(d)-6.5*(1.-x))*step(0.,x)*step(x,1.);o=vec4f(o.rgb+e*VC*m*.85,o.a);
  o=vec4f(o.rgb+(BC*ga(l,38.)*1.2+VD*ga(l,74.)*.6)*exp(-q*5.)+abreAro(l,q/.8,34.,150.,2.2)*VC,o.a);}
 // Hange: arde de dentro para fora e se desfaz em cinza
 {let q=t-${AP-.45};if(q>0.&&t<${SO}){let v=p-EU;let e=jan(0.,.5,1.6,2.3,q);let s=chama(vec2f(v.x,74.-v.y),64.,190.,t*1.15,.3,VM*.7,LA,AM);let b=oco(v,44.);o=por(o,s,e*.85*(.3+.7*b));let qd=max(abs(v.x),abs(v.y));if(qd<44.){let n=nv(p*.0065+vec2f(.3,0.)).r+.35*(nv(p*.021).g-.5);let lim=sm(.35,1.9,q)*1.25-.12;let br=ga(n-lim,.035);o=vec4f(o.rgb+(LA*br*1.5+AM*ga(n-lim,.014)*1.2)*sm(44.,38.,qd)*sm(2.6,2.,q),o.a);}}}
 return o;`,
parte:`
 // fumaça dos foguetes
 if(i<150u){let j=i%6u;let k=a.x;let T=lT(j)+${VO}*k;let q=t-T;let D=.7+.6*a.y;if(q<0.||q>D){return nada();}let o=lp(j,T)+(b.xy-.5)*14.+vec2f(0.,-22.*q);let z=q/D;return placa(o,(9.+30.*z)*(.6+.7*b.z),(a.z-.5)*3.,1.,vec3f(.34,.31,.33),3.,.36*sm(0.,.1,z)*sm(1.,.3,z),1.+z*36.,1.2*exp(-q*7.));}
 if(i<800u){let j=i%6u;let k=a.x;let T=lT(j)+${VO}*k;let q=t-T;let D=.2+.4*a.y;if(q<0.||q>D){return nada();}let d=normalize(lp(j,T+.01)-lp(j,T)+vec2f(.001,0.));let o=lp(j,T)-d*90.+(b.xy-.5)*10.-d*130.*q+(b.zx-.5)*70.*q+vec2f(0.,120.*q*q);return traco(o,o+d*(8.+22.*b.y),.5+1.3*b.z*b.z,mix(LA,AM,b.y)*sm(D,D*.2,q)*1.7);}
 if(i<1300u){let j=i%6u;let q=t-lT(j)-${VO}-.01*a.x;let D=.25+.4*a.y;if(q<0.||q>D){return nada();}let vv=uni(aA(j)+PI+(a.z-.5)*2.2)*(120.+430.*b.x);let o=aL(j)+vv*q*(1.-.5*q)+vec2f(0.,420.*q*q);return traco(o,o-(vv+vec2f(0.,840.*q))*.035,.5+1.3*b.z*b.z,mix(AM,BC,b.y)*sm(D,D*.2,q)*1.8);}
 // explosões
 if(i<2900u){let j=i%6u;return fagulha(n,a,b,t-dT(j)-.02*a.x,aL(j),900.,250.,1.,mix(LA,AM,b.z));}
 if(i<2960u){let j=i%6u;return entulho(n,a,b,t-dT(j)-.02*a.x,vec2f(aL(j).x,min(aL(j).y+60.,PISO)),560.,vec3f(.20,.15,.11),1.);}
 if(i<3030u){let j=i%6u;return vapor(a,b,t-dT(j)-.08*a.x,1.2,aL(j),vec2f(150.,150.),66.,vec3f(.20,.14,.11),.42,4.);}
 if(i<3130u){return vapor(a,b,t-${FN}-.14*a.x,1.8,vec2f(1090.,470.),vec2f(440.,340.),135.,vec3f(.24,.16,.12),.55,4.);}
 if(i<3220u){return entulho(n,a,b,t-${FN}-.02*a.x,vec2f(1090.,PISO-10.),930.,vec3f(.20,.14,.10),1.1);}
 if(i<4500u){return fagulha(n,a,b,t-${FN}-.04*a.x,MIRA,1400.,190.,1.5,mix(LA,AM,b.z));}
 // cinzas dela, levadas para o alto
 if(i<4900u){let L=.9+1.*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${AP-.3}||t0>${AP+1.5}){return nada();}let o=EU+vec2f((h1(n+s)-.5)*78.,(h1(n*2.+s)-.5)*70.)+vec2f(30.*sin(q*5.+n)+60.*q*q,-(80.+210.*b.x)*q);return traco(o,o+vec2f(-2.,5.+9.*b.y),.6+1.5*b.z*b.z,mix(LA,AM,b.y)*sin(PI*q)*1.7);}
 return poeira(n,a,b,t,mix(AC*.7,LA,sm(${EN},${DT(1)},t)),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`
})};
/* Armin · Titã Colossal!: a sombra cobre o time inimigo, um raio dourado parte o alto, o pé desce e esmaga tudo; o vapor escaldante varre a arena e deixa cada um superaquecido. pé: arte do próprio jogo. só o efeito */
FX.armin=()=>{const SB=.15,RA=1.05,QU=1.42,IM=1.98,VP=2.75,SU=3.15,SO=6.3,FI=7.1,F=v=>v.toFixed(3);
return fxa({nome:"armin",dur:FI,n:5200,rocha:1,fumo:1,tx:[ARTE_PE],pesado:[2.1,2.6,3.4],
camera:`let s=.14*sm(.4,${QU},t)*step(t,${IM})+.8*puls(t,${RA},6.)+3.0*puls(t,${IM},2.3)+.25*jan(${VP},${VP+.3},4.2,4.8,t);return vec4f(sin(t*97.)*8.*s,cos(t*83.)*10.*s,.06*puls(t,${IM},2.6),mix(560.,1000.,sm(.4,${QU},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(mix(vec3f(.075,.055,.070),vec3f(.22,.10,.040),sm(${RA-.02},${RA+.05},t)),vec3f(.33,.105,.050),sm(${IM-.02},${IM+.1},t))*(1.+1.1*puls(t,${RA},6.)+.9*puls(t,${IM},2.2)),.96*e);`,
onda:`let q=t-${IM};if(q>0.&&q<1.2){return vec4f(CB,q*1100.,2.2*exp(-q*2.1));}let r=t-${RA};if(r>0.&&r<.35){return vec4f(1060.,60.,r*1300.,1.*exp(-r*5.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(2.6,2.,t),.6*puls(t,.2,5.)+.5*puls(t,${RA},4.),1.,0.);}if(i>2u){let f=puls(t,${IM},2.6);return vec4f(.35*e,f,1.-.98*sm(${IM-.10},${IM-.02},t)*sm(${SU+.35},${SU+.9},t),.02*sm(.5,${IM},t)*step(t,${IM})*sin(t*70.)+.24*f);}return vec4f(0.,0.,1.-.6*e,.06*puls(t,${IM},4.));`,
comum:`
const LA=vec3f(1.,.32,.035);const AM=vec3f(1.,.72,.16);const CL=vec3f(1.,.95,.70);const VM=vec3f(.95,.050,.020);const VA=vec3f(1.,.86,.74);const PISO=560.;const CB=vec2f(1040.,585.);
// altura da sola: cai pesado, afunda um dedo e some subindo no vapor
fn sola(t:f32)->f32{let k=sat((t-${QU})/${(IM-QU).toFixed(2)});let q=max(t-${IM},0.);return CB.y+22.-(1.-k*k*k)*760.+6.*exp(-q*9.)*sin(q*60.)-700.*pow(sm(${SU},${SU+1.0},t),1.6);}
fn pe(p:vec2f,t:f32)->vec4f{let W=432.;let H=835.;let k=sat((t-${QU})/${(IM-QU).toFixed(2)});let q=vec2f(p.x-CB.x-26.-70.*(1.-k),p.y-sola(t));let u0=vec2f(q.x/W+.5,q.y/H+.965);if(u0.x<.003||u0.x>.997||u0.y>.997){return vec4f(0.);}let v=clamp(u0.y,.004,.997);let c=textureSampleLevel(tx0,sl,vec2f(u0.x,v),0.);let n=nv(vec2f(q.x*.0030,q.y*.0019-t*.10));let n2=nv(vec2f(q.x*.0085,q.y*.0032-t*.25));let l=dot(c.rgb,vec3f(.4,.5,.1));let qe=sm(-520.,40.,q.y);var o=pow(max(c.rgb,vec3f(0.)),vec3f(1.45))*(.55+.75*n.r)*1.05;let ve=pow(1.-abs(n2.g*2.-1.),10.);o+=c.a*(LA*ve*(.25+1.1*qe)*(.7+.5*sin(t*5.+q.y*.02))+AM*pow(sat(l*1.25),5.)*.55+LA*qe*qe*.10);return vec4f(o,c.a);}`,
campo:`var o=vec4f(0.);let q=t-${IM};
 // sombra que cresce no chão e nos retratos
 {let f=sm(${SB},${IM-.1},t)*sm(${SU+.7},${SU},t);let k=sm(${SB},${IM},t);let w=vec2f(p.x-CB.x-10.,(p.y-CB.y+20.*(1.-k))*3.1);let l=length(w);let R=130.+190.*k;let n=nv(vec2f(p.x*.0022,p.y*.008+t*.05)).r;o=vec4f(vec3f(.006,.003,.004)*f,.88*f*sm(R*(1.06+.1*(n-.5)),R*.55,l));let co=sm(200.,60.,abs(p.x-CB.x-20.))*sm(PISO+20.,PISO-500.*k,p.y)*.42*f*step(t,${IM});o=sobre(o,vec3f(.004,.002,.003),co);o=vec4f(o.rgb+LA*ga(l-R*1.05,9.)*.55*f*k*step(t,${IM}),o.a);}
 // nuvens acesas no alto e o raio que parte o teto
 {let cn=sm(.3,.9,t)*sm(${IM+1.2},${IM+.2},t);if(cn>0.&&p.y<290.){let n=nv(vec2f(p.x*.0010+t*.03,p.y*.0024));let n2=nv(vec2f(p.x*.0030-t*.05,p.y*.0062)+(n.rg-.5)*.2);let d=n.r*.68+n2.r*.32-p.y/290.*.60+.08;let m=sm(.26,.50,d)*cn;let lu=ga(p.x-1060.,330.)*(.30+1.5*puls(t,${RA},3.5)+.5*sm(${RA},${QU},t));let c=vec3f(.050,.026,.030)*(.5+n.g)+(LA*.55+AM*.6*sm(.4,.9,n2.g))*lu*sm(.85,.30,d);o=por(o,vec4f(c*m,m*.90),1.);}
  let z=t-${RA};if(z>-.05&&z<.75){o=vec4f(o.rgb+lanca(p,vec2f(1190.,-60.),vec2f(1050.,PISO+10.),0.,720.*sm(-.05,.04,z),22.*exp(-z*3.)+3.,5.,LA,t)*sm(.7,.2,z)*1.25+lanca(p,vec2f(880.,-60.),vec2f(1040.,PISO+10.),0.,720.*sm(.0,.08,z),12.*exp(-z*3.)+2.,17.,AM*.9,t)*sm(.6,.15,z)+sol(p-vec2f(1046.,PISO),26.*exp(-z*6.),AM,t)*step(0.,z),o.a);}}
 // chão: cratera, magma e reflexo quente
 if(p.y>440.){let oP=o;let k=racha(p,CB+vec2f(0.,6.),q,470.);if(q>0.){let s=sm(${SO+.1},${SO-1.1},t);let n=nv(vec2f(p.x*.002,(p.y-500.)*.008));o=sobre(o,vec3f(.014,.006,.004),sm(420.,170.,k.y*(.8+.5*n.r))*.80*sm(0.,.06,q)*s);let pl=pow(1.-abs(nv(vec2f(p.x*.0012,p.y*.0046)).g*2.-1.),10.);o=vec4f(o.rgb+(LA*(k.x*1.10+pl*.6*sm(560.,120.,k.y))+AM*k.x*k.x*.24)*s*(.55+.9*exp(-q*1.2)),o.a);o=vec4f(o.rgb+(LA*ga(k.y,330.)*.8+AM*ga(k.y,190.)*.5)*exp(-q*1.5),o.a);}o=mix(oP,o,sm(440.,440.+48.,p.y));}
 // o pé
 if(t>${QU}&&t<${SU+1.}){let cl=sm(${SU+.9},${SU+.25},t);for(var g=2;g>=0;g--){if(g>0&&t>${IM+.03}){continue;}let c=pe(p,t-.013*f32(g));o=por(o,vec4f(c.rgb*(1.+.9*puls(t,${IM},5.)),c.a),cl*select(.28,1.,g==0));}
  // calor que sai da pele e ar esmagado embaixo da sola
  let s=sola(t);let w=vec2f(p.x-CB.x,p.y-s);let n=nv(vec2f(p.x*.0040,p.y*.0030+t*.9));o=vec4f(o.rgb+LA*pow(n.r,3.)*.55*sm(330.,120.,abs(w.x))*sm(40.,-60.,w.y)*sm(-760.,-200.,w.y)*cl,o.a);let f=jan(${QU+.1},${QU+.35},${IM},${IM+.05},t);if(f>0.){let e=w-vec2f(0.,30.);let ar=ga(length(vec2f(e.x*.50,max(e.y,0.)*1.9+max(-e.y,0.)*6.))-116.,9.);o=vec4f(o.rgb+f*(CL*ar*.75+LA*ga(length(vec2f(e.x*.5,e.y*1.9)),115.)*.45),o.a);}}
 // pancada: luz rasteira, três muralhas de pressão, coroa de terra
 if(q>0.&&q<2.2){let w=p-CB;let g=length(vec2f(w.x,w.y*3.6));let a=atan2(w.y*3.6,w.x);let n=nv(vec2f(a*1.1,g*.0016-q*.4));o=vec4f(o.rgb+(CL*ga(w.y,16.+20.*exp(-q*6.))*ga(w.x,560.)*1.7+AM*ga(length(w*vec2f(.6,1.)),200.)*1.3)*exp(-q*6.5),o.a);for(var i=0;i<4;i++){let z=(q-.11*f32(i))/1.35;let D=190.+1000.*(1.-pow(1.-sat(z),2.3));if(z>0.&&z<1.){let d=g-D*(.96+.08*n.r);o=vec4f(o.rgb+jan(0.,.05,.3,1.,z)*((CL*ga(d,4.)*1.+AM*ga(d,16.)*.6)*select(.45,1.,w.y>0.)),o.a);
    // parede que sobe da frente da onda
    let x=abs(w.x)/max(D,1.);if(x<1.&&i<2){let y0=CB.y-sqrt(1.-x*x)*D/3.6*0.;let hh=(150.-90.*z)*sqrt(1.-x*x);let k=(y0-p.y)/max(hh,1.);if(k>0.&&k<1.4&&i==0){let m2=nv(vec2f(p.x*.0060,p.y*.0050+t*1.2));let m=sm(1.,.2,k+.7*(m2.r-.4))*sm(.55,1.,x);o=vec4f(o.rgb+mix(LA,AM,m2.g)*m*m*.55*(1.-z)*(1.-z),max(o.a,m*.3*(1.-z)));}}}}
  let l=length(w);o=vec4f(o.rgb+abreAro(l,q/1.15,200.,960.,3.2)*AM*.9*sm(30.,-90.,w.y),o.a);}
 return o;`,
frente:`var o=vec4f(0.);
 // vapor escaldante que varre a arena da direita para a esquerda
 {let q=t-${VP};let f=jan(0.,.5,1.7,2.6,q);if(f>0.){let fr=mix(1250.,40.,sm(0.,1.6,q));let n=nv(vec2f(p.x*.0014+t*.20,p.y*.0030+t*.12));let n2=nv(vec2f(p.x*.0040+t*.36,p.y*.0085+t*.28)+(n.rg-.5)*.16);let y=(PISO+110.-p.y)/430.;let d=n.r*.62+n2.r*.45-.30-y*.42;let m=sm(.0,.34,d)*sm(fr-120.,fr+230.,p.x)*sm(-.05,.12,y)*f;let ba=sm(.9,.0,y);let co=mix(vec3f(.42,.30,.26),VA*.72,sm(.1,.6,d))*(.50+.6*n2.g)+LA*(.28+.5*pow(n2.b,3.))*ba*sm(.5,.0,d);let mk=1.-.55*sm(70.,40.,min(length(p-POS(3u)),min(length(p-POS(4u)),length(p-POS(5u)))))*sm(1.3,1.9,q);o=vec4f(co*m*.82*mk,m*.80*mk);}}
 // SOBRECARGA: anel de pressão no vermelho e jatos de vapor
 if(p.x>900.){for(var j=0u;j<3u;j++){let q=t-${SU+.85}-.10*f32(j);if(q<0.){continue;}let v=p-POS(3u+j);let l=length(v);if(l>150.){continue;}let a=atan2(v.y,v.x);let e=sm(0.,.15,q)*sm(${SO+.35},${SO-.35},t);let R=68.*elast(q*1.2);let u0=fract((a-2.36)/TAU);let en=sat(q/.8)*.75*(.96+.04*sin(t*31.));let co=sm(1.,-1.,abs(l-R)-4.2)*step(u0,.75);let ch=step(u0,en);let c=mix(AM,VM*1.1,sm(.1,.7,u0));let go=sm(.46,.40,abs(fract(u0*24.)-.5));o=por(o,vec4f((vec3f(.05,.012,.010)+c*ch*go*(1.+.35*sin(t*24.)*step(.55,u0)))*co,co*.9),e);o=vec4f(o.rgb+e*c*cauda(max(abs(l-R)-4.2,0.),7.)*.45*ch*step(u0,.75)+abreAro(l,q/.6,34.,110.,2.)*LA,o.a);
   for(var i=0;i<2;i++){let s=f32(i)*2.-1.;let w=vec2f(v.x*s-36.,-v.y-44.);let k=w.y/74.;let pu=sm(.15,.5,fract(t*1.1+f32(j)*.33+.5*f32(i)))*sm(1.,.75,fract(t*1.1+f32(j)*.33+.5*f32(i)));if(k>0.&&k<1.2){let n=nv(vec2f(w.x*.010+f32(j)*.3,w.y*.010-t*1.9));let W=3.+17.*k;let m=sm(W,W*.1,abs(w.x-12.*k+9.*(n.g-.5)))*sm(1.15,.4,k+.4*(n.r-.4));o=por(o,vec4f(VA*.62*m,m*.55),e*pu);}}}}
 return o;`,
parte:`
 // tremor: pedrinhas que pulam antes da queda
 if(i<60u){let L=.35+.3*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;let f=sm(.6,1.5,t0)*step(t0,${IM-.05});if(f<=0.){return nada();}return placa(vec2f(800.+470.*h1(n+s),PISO+10.+70.*b.x-(20.+90.*b.y)*f*4.*q*(1.-q)),3.+9.*b.z*b.z,n+q*6.,.75,vec3f(.20,.12,.09),2.,1.,n,.2);}
 if(i<540u){let ch=(i-60u)/48u;let id=(i-60u)%48u;let g=f32(ch);let l=fract(t*6.2+g*.37);let s=g*41.+floor(t*6.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);if(ch<5u){let f=jan(.55,.8,${QU+.2},${IM},t);let x=1060.+(m.x-.5)*620.;return raio(id,vec2f(x,30.+60.*m.y),vec2f(x+(m.z-.5)*300.,90.+190.*m.y),s,.9,1.7,mix(LA,AM,m.z)*f*ci*2.);}let q=t-${IM};let f=sm(0.,.04,q)*sm(1.2,.2,q);let sd=select(-1.,1.,m.x>.5);return raio(id,CB+vec2f(sd*190.,-10.),CB+vec2f(sd*(320.+330.*m.y),-150.*m.z),s,.85,2.8,mix(LA,AM,m.z)*f*ci*2.2);}
 if(i<560u){return nada();}
 // terra arrancada
 if(i<720u){let q=t-${IM}-.02*a.x;if(q<0.||q>2.8){return nada();}let sd=select(-1.,1.,a.y>.5);let v=vec2f(sd*(150.+720.*b.x),-(330.+640.*b.y));let k=(1.-exp(-q*1.2))/1.2;let o=CB+vec2f(sd*(120.+110.*a.z),-6.)+v*k+vec2f(0.,430.*q*q);if(o.y>716.){return nada();}return placa(o,(6.+42.*b.z*b.z*b.z)*sm(2.6,1.9,q),n+q*(a.z-.5)*9.,.72+.4*a.z,vec3f(.22,.12,.085),2.,1.,n,1.2*exp(-q));}
 if(i<860u){let q=t-${IM}-.10*a.x*a.x;let D=1.3+.8*b.x;if(q<0.||q>D){return nada();}let k=1.-exp(-q*2.2);let sd=select(-1.,1.,a.y>.5);let o=CB+vec2f(sd*(110.+560.*a.z*k),-10.-(20.+170.*b.y*(1.-.6*a.z))*k-24.*q);let z=1.-exp(-q*1.4);return placa(o,(44.+104.*z)*(.65+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.10,.060,.050),vec3f(.38,.25,.19),b.y),3.,.55*sm(D,D*.3,q)*sm(0.,.05,q),1.+q*24.,(.6+4.5*exp(-q*2.2))*(.3+.9*b.x));}
 if(i<2500u){let q=t-${IM}-.04*a.x;let D=.6+1.5*a.y;if(q<0.||q>D){return nada();}let an=-PI*b.x;let sp=140.+1300.*b.y*b.y;let v=vec2f(cos(an)*sp*1.15,sin(an)*sp*.75-60.);let k=(1.-exp(-q*2.))/2.;let o=CB+vec2f(sign(cos(an))*150.*a.z,-8.)+v*k+vec2f(0.,370.*q*q);if(o.y>PISO+130.){return nada();}let w=v*exp(-q*2.)+vec2f(0.,740.*q);return traco(o,o-w*.038,.7+1.9*b.z*b.z,mix(mix(LA,AM,a.z),CL,step(.82,b.z))*sm(D,D*.25,q)*2.1);}
 // vapor que sobe em rolos
 if(i<2600u){let q=t-${VP}-1.5*a.x;let D=1.5+.8*b.x;if(q<0.||q>D){return nada();}let o=vec2f(mix(1240.,300.,a.y)-90.*q,PISO+40.*b.y-(60.+130.*b.z)*q);return placa(o,(50.+90.*q)*(.6+.6*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.30,.22,.19),vec3f(.60,.48,.42),b.y),3.,.30*sm(0.,.3,q)*sm(D,D*.4,q),1.+q*22.,.8*exp(-q*1.5));}
 if(i<3400u){if(b.z<.55){return nada();}let L=1.+1.1*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${IM+.1}||t0>${SO-1.}){return nada();}let o=vec2f(CB.x+(h1(n+s)-.5)*620.+26.*sin(q*6.+n),PISO+30.-(120.+380.*b.x)*q);return traco(o,o+vec2f(-2.,6.+12.*b.y),.6+1.6*b.z*b.z,mix(LA,AM,b.y)*sin(PI*q)*1.5);}
 return poeira(n,a,b,t,mix(LA,AM,b.y*.5)*mix(.45,1.,sm(${RA},${IM},t)),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t));`
})};
/* Zeke · Sangue Eldiano!: a árvore de luz se ergue na areia azul, puxa o sangue do alvo pelas raízes, a hélice se duplica no tronco e devolve a mesma marca aos outros dois. só o efeito */
FX.zeke=()=>{const AR=.25,RZ=1.10,PX=1.55,VI=2.35,DV=2.78,CH=3.30,SO=6.2,FI=7.,F=v=>v.toFixed(3);
return fxa({nome:"zeke",dur:FI,n:4800,pesado:[1.9,2.7,3.4],
camera:`let s=.5*puls(t,${AR},4.)+.10*jan(${PX},${PX+.3},${VI},${VI+.2},t)+.9*puls(t,${VI+.12},4.)+1.*puls(t,${CH},4.);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,0.,640.);`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.5},t);return vec4f(mix(vec3f(.040,.075,.23),vec3f(.17,.045,.13),sm(${VI-.3},${VI+.3},t)*sm(${SO},${CH+1.},t)*.85)*(1.+.5*puls(t,${AR+.1},2.5)+.5*puls(t,${CH},3.)),.96*e);`,
onda:`let q=t-${CH};if(q>0.&&q<.7){return vec4f(1090.,350.,q*900.,.9*exp(-q*3.5));}let r=t-${AR};if(r>0.&&r<.9){return vec4f(640.,300.,r*900.,.9*exp(-r*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e*sm(2.,1.4,t),.6*puls(t,.2,5.),1.,0.);}if(i==4u){return vec4f(.5*e,.7*puls(t,${RZ+.35},4.)+.35*jan(${PX},${PX+.2},${VI},${VI+.2},t),1.,.02*jan(${PX},${PX+.2},${VI},${VI+.2},t)*sin(t*50.));}if(i>2u){return vec4f(.3*e+.6*sm(${CH},${CH+.1},t)*e,1.*puls(t,${CH},3.),1.,.10*puls(t,${CH},4.));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const AZ=vec3f(.050,.34,1.);const CI=vec3f(.30,.84,1.);const VD=vec3f(.22,1.,.70);const BC=vec3f(.92,.99,1.);const VM=vec3f(1.,.025,.055);const VC=vec3f(1.,.30,.28);const SG=vec3f(.36,.0,.018);
const TR=vec2f(640.,560.);const PISO=560.;
fn cr(t:f32)->f32{return sm(${AR},${AR+.95},t);}
fn some(t:f32)->f32{return sm(${SO+.15},${SO-.8},t);}
fn rub(t:f32)->f32{return sm(${VI-.25},${VI+.15},t)*sm(${SO-.4},${CH+.9},t);}
// raiz do tronco até o inimigo j. k = 0 no tronco, 1 no alvo
fn raiz(j:u32,k:f32,t:f32)->vec2f{let y=f32(j)-4.;let D=POS(j)+vec2f(-50.,0.);let A=vec2f(650.,330.+y*70.);let B=vec2f(790.,330.+y*190.);let C=vec2f(930.,D.y+y*24.);let u0=1.-k;return u0*u0*u0*A+3.*u0*u0*k*B+3.*u0*k*k*C+k*k*k*D+vec2f(0.,7.*sin(k*9.-t*2.2+y*2.)*sin(PI*k));}
fn cab(j:u32,t:f32)->f32{return select(sm(${DV-.32},${DV+.10},t),sm(${RZ},${RZ+.40},t),j==4u);}
// gota de sangue: x = distância, com brilho próprio depois
fn gota(q:vec2f,r:f32)->f32{let y=q.y/r;let w=r*(1.-.0*y);let a=length(q)-r;let b=max(abs(q.x)-r*.93*sat(1.-(-q.y/r-.10)*.58),max(q.y,-q.y-r*1.85));return min(a,b);}`,
campo:`var o=vec4f(0.);let k0=cr(t);let so=some(t);let ru=rub(t);
 // noite de estrelas e aurora fina
 {let e=sm(.1,.7,t)*so;if(p.y<PISO){let n=nv(vec2f(p.x*.0009+t*.010,p.y*.0030));let fa=pow(ns(vec2f(p.x*.012+2.*n.r+t*.12,1.))*.6+ns(vec2f(p.x*.041-t*.2,5.))*.4,3.);let y=(PISO-p.y)/560.;o=vec4f(mix(AZ,VD,sm(.2,.9,n.g))*fa*ga(y-.62-.24*(n.r-.5),.20)*.55*e,0.);let g=floor(p/26.);let h=h3(g.x*1.7+g.y*91.3);let d=length(fract(p/26.)*26.-h.xy*22.-2.);o=vec4f(o.rgb+BC*ga(d,.8+.7*h.z)*step(.80,h.z)*(.35+.4*sin(t*3.+h.x*40.))*e*sm(PISO,PISO-160.,p.y),0.);}
  else{let n=nv(vec2f(p.x*.0016,p.y*.0068));let du=pow(1.-abs(nv(vec2f(p.x*.0010+.2,p.y*.0052)).g*2.-1.),7.);let l=length(vec2f(p.x-640.,(p.y-PISO)*3.4));let c=mix(CI,VC,ru*.9);o=vec4f((c*du*.38*ga(l,430.)+c*ga(l,250.)*.42*k0+mix(AZ,VM,ru)*(.05+.08*n.r))*e*sm(0.,55.,p.y-PISO),.18*e*sm(0.,55.,p.y-PISO));let h=h3(floor(p.x/3.)*1.3+floor(p.y/3.)*57.7);o=vec4f(o.rgb+BC*step(.985,h.z)*.35*(.5+.5*sin(t*5.+h.x*30.))*e,o.a);}}
 // árvore: tronco de luz e ramos que se abrem no alto
 if(k0>0.&&so>0.){let h=PISO+4.-p.y;let H=780.*k0;if(h>-34.){let x=p.x-640.;let c1=mix(CI,VC,ru);let c2=mix(AZ,VM,ru);let to=sm(H+4.,H-70.,h)*sm(-34.,6.,h+.004*x*x);let W=(11.+34.*exp(-h*.022)+5.*sm(300.,560.,h))*(1.+.05*sin(h*.05-t*9.))*mix(.35,1.,k0);let n=nv(vec2f(x*.0075,h*.0016-t*.85));let n2=nv(vec2f(x*.021,h*.0034-t*1.5));let d=abs(x+9.*(n.r-.5))-W;let m=sm(1.5,-3.,d);
   o=vec4f(o.rgb*(1.-m*.8*to*so)+so*to*((mix(c1*.45,BC*.80,sm(0.,-W*.9,d+10.*(n.g-.5)))*(.45+.7*n2.r)+BC*pow(sat(n2.b),5.)*.6)*m+(BC*ga(d,2.2)*.85+c1*cauda(max(d,0.),9.)*.60+c2*cauda(max(d,0.),40.)*.30)*(1.-m*.6)),max(o.a,m*.8*to*so));
   for(var i=0;i<16;i++){let fi=f32(i);let sd=select(-1.,1.,(i&1)==1);let r=h3(fi*3.7+2.);let h0=95.+19.*fi+30.*r.x;let g=sm(h0,h0+170.,H);if(g<=0.||h<h0){continue;}let u0=(h-h0);let ab=(.0062+.0105*r.y)*(1.+.045*fi);let xc=sd*(W*.45+ab*pow(u0,1.72)+9.*sin(u0*.030-t*1.4+fi*2.)*sat(u0/90.));let sl=ab*1.72*pow(max(u0,.01),.72);let dd=(x-xc)/sqrt(1.+sl*sl);let L=(290.+190.*r.z)*g;let w=(5.2-3.9*sat(u0/L))*(.8+.4*r.x);let vi=sm(L,L*.55,u0)*sm(0.,18.,u0);let pu=ga(fract(u0/L*1.1-t*.75+r.y)-.5,.05);let f=so*vi;o=vec4f(o.rgb+f*(BC*ga(dd,w*.36)*(.45+1.4*pu)+c1*ga(dd,w)*.60+mix(c2,VD*(1.-ru)+VM*ru,.45*step(.6,r.z))*cauda(dd,w*2.2)*.26),o.a);
     // galho menor
     let u2=u0-60.-40.*r.y;if(u2>0.){let x2=xc-sd*(.0045*pow(u2,1.65));let d2=(x-x2)/sqrt(1.+.6*sl*sl);let L2=L*.5;o=vec4f(o.rgb+f*sm(L2,L2*.4,u2)*(c1*ga(d2,w*.45)*.75+c2*cauda(d2,w*1.6)*.25),o.a);}}
   // hélice em volta do tronco: duas fitas e os degraus
   let he=sm(${RZ+.2},${PX+.3},t)*so*sm(26.,60.,h)*sm(470.,400.,h);if(he>0.&&abs(x)<140.){let ph=h*.026-t*3.4;let R=66.+10.*sin(h*.01+t);for(var i=0;i<2;i++){let f=ph+f32(i)*PI;let dp=cos(f);let xx=R*sin(f);let sl=R*.026*dp;let dd=(x-xx)/sqrt(1.+sl*sl);let w=5.6*(.72+.38*dp);let ff=he*mix(.30,1.,sm(-.5,.5,dp));o=vec4f(o.rgb*(1.-ga(dd,w)*.6*ff*step(0.,dp))+ff*(mix(VM,VC,.4*sm(0.,1.,dp))*ga(dd,w)*1.35+VM*cauda(dd,w*2.4)*.45+BC*ga(dd-1.,1.1)*.45),o.a);}
     let st=(fract(ph/PI*3.)-.5)/.026*PI/3.;let xa=abs(R*sin(ph-(fract(ph/PI*3.)-.5)*PI/3.));o=vec4f(o.rgb+he*VC*ga(st,1.5)*sm(xa,xa-8.,abs(x))*.65,o.a);}}}
 // nascimento: clarão rasteiro
 {let q=t-${AR};if(q>0.&&q<1.2){let v=p-TR;o=vec4f(o.rgb+sol(v+vec2f(0.,20.),30.*exp(-q*4.),CI,t)+abreAro(length(vec2f(v.x,v.y*3.6)),q/1.1,30.,700.,3.)*CI,o.a);}let r=t-${VI+.12};if(r>0.&&r<1.1){let v=p-vec2f(640.,300.);o=vec4f(o.rgb+VC*ga(length(v),150.)*exp(-r*5.)*1.3+abreAro(length(v),r/1.,50.,620.,2.6)*VM,o.a);}}
 // raízes: puxam do alvo do meio, depois levam aos outros
 for(var j=3u;j<6u;j++){let kb=cab(j,t);if(kb<=0.||p.x<600.||p.x>1120.){continue;}var dm=1e4;var km=0.;var pa=raiz(j,0.,t);for(var i=1;i<=16;i++){let k=kb*f32(i)/16.;let pb=raiz(j,k,t);let e=pb-pa;let x=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let d=length(p-pa-e*x);if(d<dm){dm=d;km=kb*(f32(i)-1.+x)/16.;}pa=pb;}if(dm>90.){continue;}
  let meio=j==4u;let f=so*select(1.,sm(${DV+1.9},${DV+1.2},t)*.0+1.,meio);let sent=select(-1.,1.,meio);let ativo=select(sm(${DV-.1},${DV+.1},t),jan(${PX-.1},${PX+.1},${VI+.1},${VI+.4},t),meio);let bo=.5+.5*sin(km*26.+sent*t*17.);let w=2.4+ativo*4.2*pow(bo,3.);let c=mix(mix(CI,AZ,.3),VM,max(ativo,select(1.,0.,meio)*.9));o=vec4f(o.rgb+f*(mix(c,BC,.35)*ga(dm,w)*1.05+c*cauda(dm,w*2.6)*.45+VC*ativo*pow(bo,6.)*ga(dm,w*.7)*.7),o.a);if(kb<1.){o=vec4f(o.rgb+sol(p-raiz(j,kb,t),10.,select(VM,CI,meio),t),o.a);}}
 return o;`,
frente:`var o=vec4f(0.);if(p.x<560.){return o;}let so=some(t);
 // as marcas do alvo do meio: quatro gotas em órbita que sobem pela raiz
 for(var i=0u;i<4u;i++){let f=f32(i);let T=${PX}+.13*f;let q=t-T;let g=f*1.571+t*1.5;let P0=POS(4u)+vec2f(cos(g)*74.,sin(g)*62.);var c=P0;var vi=sm(.55,.55+.3,t);if(q>0.){let k=sat(q/.55);c=mix(P0,raiz(4u,1.-k,t),sm(0.,.25,k));vi=sm(1.,.88,k);}let w=p-c;if(dot(w,w)<1600.&&vi>0.){let d=gota(w-vec2f(0.,3.),9.5);let m=sm(1.,-1.,d);let br=length((w-vec2f(-3.,2.))*vec2f(1.4,1.));o=por(o,vec4f((mix(SG,VM*.95,sm(9.,-3.,w.y))+VC*ga(d+1.3,1.2)*.8+vec3f(1.,.85,.85)*ga(br,2.4)*.95)*m,m),vi);o=vec4f(o.rgb+VM*cauda(max(d,0.),6.)*.55*(1.-m)*vi,o.a);}}
 // cópias: saem da árvore em dobro e param nos outros dois
 for(var j=3u;j<6u;j+=2u){for(var i=0u;i<4u;i++){let f=f32(i);let T=${DV}+.10*f;let q=t-T;if(q<0.){continue;}let k=sat(q/${(CH-DV).toFixed(2)});let g=f*1.571+t*1.5+.6;let P1=POS(j)+vec2f(cos(g)*74.,sin(g)*62.);let c=mix(raiz(j,k,t),P1,sm(.80,1.,k));let w=p-c;let vi=sm(0.,.08,q)*sm(${SO+.35},${SO-.35},t);if(dot(w,w)<1600.){let d=gota(w-vec2f(0.,3.),9.5);let m=sm(1.,-1.,d);let br=length((w-vec2f(-3.,2.))*vec2f(1.4,1.));o=por(o,vec4f((mix(SG,VM*.95,sm(9.,-3.,w.y))+VC*ga(d+1.3,1.2)*.8+vec3f(1.,.85,.85)*ga(br,2.4)*.95)*m,m),vi);o=vec4f(o.rgb+VM*cauda(max(d,0.),6.)*.55*(1.-m)*vi,o.a);}}
  let q=t-${CH}-.05*f32(j-3u);if(q>0.){let v=p-POS(j);let l=length(v);if(l<330.){let a=atan2(v.y,v.x);let e=sm(0.,.12,q)*sm(${SO+.35},${SO-.35},t);let n=nv(uni(a+t*.3)*.2+vec2f(l*.003-t*.12,f32(j)*.2));o=vec4f(o.rgb+e*(VM*ga(l-56.,1.8)*.9+VM*cauda(l-56.,8.)*.35*(.5+n.r))+(sol(v,21.*exp(-q*7.),VM,t)+abreAro(l,q/.8,34.,250.,2.6)*VC+abreAro(l,(q-.1)/.8,30.,170.,2.)*VM),o.a);
    // veias que se espalham do retrato
    let ve=pow(1.-abs(nv(v*.0042+vec2f(f32(j)*.3,.1)).g*2.-1.),12.);o=vec4f(o.rgb+VM*ve*ga(l,30.+60.*sm(0.,.5,q))*e*1.2,o.a);}}}
 return o;`,
parte:`
 // areia de luz que sobe pelo tronco
 if(i<1100u){let L=1.+1.1*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(t0<${AR+.1}||t0>${SO-1.}){return nada();}let g=TAU*h1(n+s)+q*7.;let R=(150.-95.*sm(0.,.4,q)+170.*sm(.5,1.,q)*b.x)*(1.0+.8*h1(n*2.+s));let o=vec2f(640.+cos(g)*R,PISO+14.*sin(g)*(1.-q)-560.*q*(.5+.6*b.y));return traco(o,o+vec2f(sin(g)*R*.05,7.+16.*b.z),.5+1.3*b.z*b.z,mix(select(mix(AZ,CI,b.y),VD,a.y>.82),mix(VM,VC,b.y),rub(t0))*sin(PI*q)*1.1*step(.35,b.x+.3*a.z));}
 // relâmpago calmo nos ramos
 if(i<1484u){let ch=(i-1100u)/48u;let id=(i-1100u)%48u;let g=f32(ch);let l=fract(t*5.+g*.37);let s=g*41.+floor(t*5.+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.5,1.,l);let f=sm(${AR+.6},${AR+1.},t)*some(t)*step(.35,m.z);let sd=select(-1.,1.,m.x>.5);let y=PISO-190.-250.*m.y;return raio(id,vec2f(640.+sd*16.,y),vec2f(640.+sd*(70.+170.*m.z),y-60.-90.*m.x),s,.8,1.3,mix(CI,VC,rub(t))*f*ci*1.5);}
 // gotas miúdas ao longo das raízes
 if(i<2400u){let j=3u+i%3u;let meio=j==4u;let L=.45+.4*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if(meio){if(t0<${PX}||t0>${VI+.1}){return nada();}}else if(t0<${DV-.1}||t0>${CH+.8}){return nada();}let k=h1(n+s);let kk=select(sat(k+.35*q),sat(k-.35*q),meio);let o=raiz(j,kk,t)+(b.xy-.5)*24.*(.3+q);let o2=raiz(j,sat(kk+select(-.03,.03,meio)),t)+(b.xy-.5)*24.*(.3+q);return traco(o,o2,.5+1.6*b.z*b.z,mix(VM,VC,b.y)*sin(PI*q)*1.6);}
 if(i<2900u){return fagulha(n,a,b,t-${VI+.12}-.03*a.x,vec2f(640.,300.),760.,80.,1.2,mix(VM,VC,b.z));}
 if(i<3700u){let j=3u+2u*(i%2u);return fagulha(n,a,b,t-${CH}-.05*f32(j-3u)-.03*a.x,POS(j),620.,190.,1.1,mix(VM,VC,b.z));}
 // pingos lentos das marcas
 if(i<3950u){let j=3u+i%3u;let L=.8+.6*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;let T=select(${CH+.2},.8,j==4u);if(t0<T||t0>select(${SO-1.},${VI},j==4u)){return nada();}let g=TAU*h1(n+s);let tt=q*L;let o=POS(j)+vec2f(cos(g)*70.,sin(g)*58.)+vec2f(0.,20.*tt+170.*tt*tt);return traco(o,o-vec2f(0.,3.+16.*tt),.7+1.2*b.z*b.z,mix(VM,VC,b.y)*(1.-q)*1.4);}
 return poeira(n,a,b,t,mix(mix(AZ,CI,b.y),VC,rub(t)*step(.4,a.y)),sm(.1,.6,t)*sm(${FI-.1},${SO-.3},t)*.8);`
})};
/* Zona · Aura Incontrolável: o campo vira um planalto rachado sob uma tempestade vermelha, com feixes saindo da dona. ao abrir e a cada turno, ARMADURA e BARREIRA de todos quebram */
FX.zkf=()=>zfa({nome:"zkf",n:2500,rocha:1,fumo:1,
camera:`let s=1.5*puls(t,.42,3.)+1.2*jan(.9,1.3,1.6,3.,t)+1.6*puls(t,TP+.06,4.);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,0.,640.);`,
clima:`return vec4f(.30,.05,.04,.85*sm(.1,.5,t)*sm(FIM_,FE+.4,t));`,
sel:`let f=puls(t,tA(i)+.42,4.)+puls(t,TP+.1+.45*step(2.5,f32(i)),4.);return vec4f(f+.4*f32(i==1u),.45*f,1.,5.*f*sin(t*70.));`,
comum:`
const VM=vec3f(1.,.055,.025);const LA=vec3f(1.,.36,.06);const LI=vec3f(.42,1.,.10);const CR=vec3f(1.,.90,.62);const HZ=452.;
fn forca(t:f32)->f32{return sm(.55,1.25,t)*sm(FE+.6,FE+.15,t);}
fn estouro(t:f32)->f32{return jan(.55,1.2,2.2,3.6,t)+.55*jan(TP-.05,TP+.1,TP+.35,TP+1.1,t);}
// queda de raio no fundo: x, força, semente
fn cai(j:u32,t:f32)->vec4f{let g=f32(j);let u0=t*(.62+.09*g)+g*.37;let s=floor(u0)*7.7+g*41.;let q=fract(u0);let h=h3(s);return vec4f(70.+1140.*h.x,(exp(-q*9.)+.6*exp(-abs(q-.16)*40.))*step(.25,h.y),s,h.z);}
fn serra(x:f32,j:f32)->f32{let a=ns(vec2f(x*.0065+j*17.3,j*3.1));let b=ns(vec2f(x*.021+j*9.1,j*7.));let c=ns(vec2f(x*.075+j*5.,j*11.));let pico=pow(a,1.6);return pico*1.05+(b-.5)*.40*(.4+a)+(c-.5)*.11;}
fn hexa(q:vec2f)->f32{let a=abs(q);return max(a.x*.8660+a.y*.5,a.y);}
fn feixeK(p:vec2f,an:f32,W:f32,sd:f32,f:f32,t:f32)->vec3f{let e=gira(p-POS(1u),-an);if(e.x<10.||f<=.01){return vec3f(0.);}let w=W*(.22+e.x*.00125);if(abs(e.y)>w*7.){return vec3f(0.);}let k=e.x*.012-t*15.+sd*4.;let hy=e.y-w*1.05*sin(k);let hz=e.y+w*1.05*sin(k);return f*(feixe(e.x,e.y,w*.80,t,sd,LA,VM)*.62+LI*(ga(hy,w*.13+.7)*(.35+.65*step(0.,cos(k)))+ga(hz,w*.13+.7)*(.35+.65*step(cos(k),0.)))*1.15+LI*cauda(min(abs(hy),abs(hz)),w*.5)*.16)*sm(10.,70.,e.x);}
`,
campo:`let d=frenteZ(p,t);if(d>190.){return vec4f(0.);}let fo=forca(t);
 // céu: nuvens que giram em volta da dona, acesas por dentro
 var c=vec3f(0.);let v=p-POS(1u);let l=length(v);
 let q0=vec2f(p.x*.00052+t*.011,p.y*.00125-t*.005);let n=nv(q0);let n2=nv(q0*2.3+vec2f(n.g*.22,n.r*.20)+vec2f(t*.015,0.));let n3=nv(q0*5.1+(n2.rg-.5)*.18);let de=n.r*.50+n2.g*.33+n3.r*.17;let bo=sm(.30,.72,de);let topo=sm(HZ,40.,p.y);
 c=mix(vec3f(.012,.004,.010),mix(vec3f(.20,.020,.016),vec3f(.055,.008,.014),topo),bo)*(.7+.9*n3.g);c+=VM*pow(sat(1.-abs(de-.50)*6.5),3.)*.12;c+=mix(LA,VM,.4)*ga(p.y-HZ+18.,70.)*.34*(.5+n2.r);
 for(var j=0u;j<4u;j++){let r=cai(j,t);if(r.y>.02){let w=vec2f((p.x-r.x)/260.,(p.y-90.)/170.);c+=(VM*.55+LA*.5)*exp(-dot(w,w))*r.y*(.25+1.4*bo*n3.r)*fo;}}
 c+=(VM*ga(l,260.)*.26+LA*ga(l,120.)*.20)*fo*(.25+1.1*de);
 // serras em três planos, com luz da aura na borda
 for(var j=0;j<3;j++){let fj=f32(j);let am=190.-34.*fj;let y0=HZ+10.+fj*16.;let y=y0-am*serra(p.x,fj);let dd=p.y-y;if(dd>0.){let y2=y0-am*serra(p.x-7.,fj);let sl=(y-y2)/7.;let tx=textureSampleLevel(rocha,sr,vec2f(p.x*.0021+fj*.3,p.y*.0030),0.).rgb;let ld=normalize(POS(1u)-p+vec2f(.01));let nm=normalize(vec2f(sl,-1.));let lu=sat(dot(nm,ld)*.7+.35);let g=dot(tx,vec3f(.4));let fac=sm(.35,.62,ns(vec2f(p.x*.05+dd*.028,dd*.012+fj*9.)));
   let bz=mix(vec3f(.085,.020,.020),vec3f(.020,.008,.012),fj*.5);c=bz*(.5+1.7*g)*(.55+.6*fac);c+=(LA*.32+VM*.30)*g*lu*fac*fo*(.25+1.2*exp(-l*.0026));c+=mix(LA,LI,.25*n.g)*exp(-dd*.33)*lu*fo*(.20+.95*exp(-l*.0030));c+=VM*.10*sm(80.,0.,HZ+20.-p.y)*fo;}}
 // chão rachado em perspectiva
 if(p.y>HZ){let z=1./(p.y-HZ+16.);let w=vec2f((p.x-640.)*z*9.,z*560.);let tx=textureSampleLevel(rocha,sr,w*vec2f(.045,.10),clamp(z*70.,0.,5.)).rgb;let g=dot(tx,vec3f(.4));let r1=nv(w*vec2f(.030,.055)+.13);let r2=nv(w*vec2f(.075,.13));let f1=pow(1.-abs(r1.g*2.-1.),26.);let f2=pow(1.-abs(r2.r*2.-1.),20.)*.5;let lg=sm(0.,60.,p.y-HZ);let ch=length((p-vec2f(190.,HZ+130.))*vec2f(1.,2.6));let ba=.55+.45*sin(t*2.3+w.x*.4)+1.3*estouro(t);
  c=vec3f(.050,.022,.022)*(.35+1.9*g)+(LA*.34+VM*.16)*g*exp(-ch*.0040)*fo+VM*ga(p.y-HZ,22.)*.12;c=mix(c,vec3f(.004,.001,.001),sat((f1+f2)*2.2)*lg);c+=(VM*1.1*sat(f1*1.3+f2)+LA*(f1*f1+f2*f2)*1.4)*lg*fo*ba*.62;}
 // feixes da aura: a explosão da abertura e, depois, poucos e mais calmos
 let es=estouro(t);if(fo>0.&&p.x>150.){for(var i=0;i<11;i++){let fi=f32(i);let r=h3(fi*3.7+2.);let ba=-1.22+2.44*(fi+.5)/11.;let an=ba+.10*sin(t*.55+fi*2.1)+.05*sin(t*1.3+fi*5.);let ca=step(fract(fi*.31),.40);let pi_=.5+.5*sin(t*(.7+.4*r.y)+fi*1.9);c+=feixeK(p,an,(7.+10.*r.x)*mix(.42,1.,sat(es*1.4)),fi,max(es*(.72+.4*r.z),ca*fo*.62*sm(.28,.85,pi_)),t);}}
 // aura da dona
 {let a=aura(vec2f(v.x,POS(1u).y+84.-p.y),62.,205.+14.*sin(t*9.),t*1.35,.3,mix(LI,CR,.12),VM*.4+LI*.2);let a2=aura(vec2f(v.x,POS(1u).y+96.-p.y),84.,250.,t*1.15,.7,VM,VM*.5);let o1=por(vec4f(c,1.),a2,.55*fo);c=por(o1,a,.72*fo).rgb;}
 // choque da abertura e do início do turno
 {let r=(t-TP)*1500.;if(r>0.&&r<1500.){let nn=nv(uni(atan2(v.y,v.x))*.2+vec2f(l*.001,t));c+=(CR*ga(l-r,3.)*1.1+LA*ga(l-r,15.)*.8+VM*ga(l-r+50.,55.)*(.3+nn.b)*.8)*sm(1500.,500.,r);}}
 return moldaZ(c,d,t,LA);`,
frente:`var o=selos(p,t);
 // barreiras em hexágono que surgem com a onda e estouram
 for(var i=0u;i<6u;i++){if(i==1u&&t<3.){}let v=p-POS(i);let l=length(v);if(l>190.){continue;}for(var k=0;k<2;k++){let T=select(tA(i)+.42,TP+.10+.45*step(2.5,f32(i)),k==1);let q=t-T;if(q<-.42||q>.8){continue;}
   if(q<0.){let g=sm(-.42,-.20,q);let h=hexa(v);let R=74.*(.80+.20*g);let n=nv(v*.004+t*.2);let cr=sm(-.16,0.,q);let tr=pow(1.-abs(nv(v*.0052+vec2f(f32(i)*.2,.1)).g*2.-1.),16.)*cr;let az=vec3f(.34,.72,1.);o=vec4f(o.rgb+g*(az*(ga(h-R,2.2)*1.1+cauda(h-R,9.)*.30)+BR*ga(h-R,1.)*.6+az*sm(R,R-3.,h)*(.10+.22*n.b*n.b+.24*sm(R-34.,R,h))+BR*tr*sm(R,R-4.,h)*1.5),o.a);}
   else{o=vec4f(o.rgb+sol(v,34.*exp(-q*9.),LA,t)*.7+LA*abreAro(l,q/.6,40.,120.,2.4)*.9,o.a);}}}
 return o;`,
desenho:`if(k.x<10.5){let a=vec2f(0.,-1.);let b=vec2f(.75,.55);let e=vec2f(-.65,.45);let d=max(max(dot(q-a,normalize(vec2f(b.y-a.y,a.x-b.x))),dot(q-b,normalize(vec2f(e.y-b.y,b.x-e.x)))),dot(q-e,normalize(vec2f(a.y-e.y,e.x-a.x))));let m=sm(.05,-.05,d);return vec4f((c*(.35+.5*sat(-q.y+q.x))+BR*ga(d,.09)*1.1)*m,m*.35)*k.y;}`,
parte:`
 let fo=forca(t);
 // raios que caem no planalto
 if(i<192u){let ch=i/48u;let r=cai(ch,t);let y=HZ+20.+90.*r.w;return raio(i%48u,vec2f(r.x+(r.w-.5)*160.,-10.),vec2f(r.x,y),r.z,.34,2.6,mix(VM,LA,.45)*r.y*fo*2.4);}
 // descargas da aura, perto da dona
 if(i<480u){let ch=(i-192u)/48u;let g=f32(ch);let u0=t*4.6+g*.37;let l=fract(u0);let s=g*41.+floor(u0)*7.7;let m=h3(s+3.);let a0=TAU*m.x;return raio(i%48u,POS(1u)+uni(a0)*56.,POS(1u)+uni(a0+(m.y-.5))*(110.+130.*m.z),s,.8,1.5,mix(LI,LA,step(.5,m.y))*fo*jan(0.,.12,.5,1.,l)*step(.35,m.z)*2.);}
 // um raio em cada personagem no início do turno
 if(i<768u){let j=(i-480u)/48u;let T=TP+.06+.45*step(2.5,f32(j));let q=t-T;let f=exp(-max(q,0.)*6.)*step(0.,q)*step(q,.7);let s=f32(j)*13.+floor(t*22.)*3.;return raio(i%48u,POS(j)+vec2f(60.*(h1(s)-.5),-330.),POS(j)+vec2f(0.,30.),s,.42,2.6,mix(LA,CR,.3)*f*2.6);}
 // pedras que flutuam
 if(i<830u){let L=6.+5.*a.z;let p0=(t+a.x*30.)/L;let q=fract(p0);let s=floor(p0)*3.;let x=1280.*h1(n*1.7+s);let r=4.+24.*b.z*b.z*b.z;let o=vec2f(x+18.*sin(t*.8+n),690.-(260.+330.*b.x)*q);return placa(o,r,n+t*(a.z-.5)*1.6,.72+.4*a.z,vec3f(.34,.150,.125),2.,sm(0.,.08,q)*sm(1.,.86,q)*fo*dentro(o,t),n,.10);}
 // poeira rasteira
 if(i<880u){let L=3.2+1.8*a.z;let p0=(t+a.x*20.)/L;let q=fract(p0);let s=floor(p0)*3.;let x=1280.*h1(n*1.7+s);let o=vec2f(x+70.*q,HZ+60.+170.*b.y-40.*q);return placa(o,(60.+110.*q)*(.6+.7*b.z),(a.z-.5)*2.,1.,mix(vec3f(.045,.014,.013),vec3f(.17,.050,.035),b.y),3.,.20*sin(PI*q)*fo*dentro(o,t),1.+q*46.,.16);}
 // cacos dos hexágonos
 if(i<1300u){let j=(i-880u)%6u;let w=(i-880u)/6u%2u;let T=select(tA(j)+.42,TP+.10+.45*step(2.5,f32(j)),w==1u);let q=t-T;let D=.7+.5*b.x;if(q<0.||q>D){return nada();}let g=n*2.4;let v=uni(g)*(130.+330.*b.y);let k=(1.-exp(-q*2.6))/2.6;let o=POS(j)+uni(g)*(30.+40.*a.z)+v*k+vec2f(0.,330.*q*q);return placa(o,(5.+13.*b.z*b.z)*sm(D,D*.5,q),n+q*(a.x-.5)*14.,.8,vec3f(.30,.66,1.),10.,sm(D,D*.35,q),0.,0.);}
 if(i<1900u){let j=(i-1300u)%6u;let T=select(tA(j)+.42,TP+.10+.45*step(2.5,f32(j)),(i/6u)%2u==1u);return fagulha(n,a,b,t-T,POS(j),520.,170.,.9,mix(LA,CR,b.z));}
 // energia que corre da dona para fora
 if(i<2160u){let L=.7+.8*a.z;let p0=(t+a.x*6.)/L;let q=fract(p0);let s=floor(p0)*3.;let g=(h1(n+s)-.5)*2.7;let r=60.+(500.+600.*b.x)*q;let U=uni(g);let o=POS(1u)+U*r+vec2f(0.,-30.*q*q);return traco(o,o-U*(8.+26.*b.y),.45+1.1*b.z*b.z,mix(mix(VM,LA,b.y),LI,step(.72,a.y))*sin(PI*q)*(.22+1.5*estouro(t))*fo*1.4);}
 // brasas
 let o=poeira(n,a,b,t,mix(mix(VM,LA,b.y),LI,step(.88,a.y)),1.1);var z=o;z.cor=vec4f(o.cor.rgb*vz(t)*dentro(o.ab.xy,t),o.cor.w);return z;`
});
/* Zona · A verdadeira luta começa agora: galáxia calma sobre um espelho d'água prateado. fios de prata nos dois aliados, que passam a esquivar */
FX.zgi=()=>zfa({nome:"zgi",n:1204,
clima:`return vec4f(.10,.14,.30,.85*sm(.1,.5,t)*sm(FIM_,FE+.4,t));`,
sel:`var x=0.;if(i==0u){let q=t-TP;x=46.*sm(0.,.13,q)*sm(1.,.62,q);}return vec4f(.5*f32(i==1u)+.5*f32(i==0u||i==2u)*sm(1.4,1.9,t)*sm(FE,FE-.4,t),0.,1.,x);`,
comum:`
const PR=vec3f(.74,.86,1.);const AZ=vec3f(.10,.32,1.);const RX=vec3f(.42,.16,1.);const BC=vec3f(.95,.98,1.);const HZ=418.;const GC=vec2f(668.,196.);
fn ceu(p:vec2f,t:f32,fino:f32)->vec3f{let k=sat(p.y/HZ);var c=mix(vec3f(.006,.007,.030),vec3f(.030,.060,.19),k*k)+vec3f(.10,.20,.42)*pow(k,9.)*.8;
 let e=gira(p-GC,.33)*vec2f(1.,2.75);let r=length(e);let ph=atan2(e.y,e.x);let lr=log(max(r,6.));let g=ph-t*.055;let gx=gira(e,-t*.055+0.*r);
 let n=nv(gx*.0011+.3);let n2=nv(gira(e,-t*.055-2.2*lr)*.0021+(n.rg-.5)*.12);let br=.5+.5*cos(2.*g-5.0*lr+1.9*(n.g-.5));let cp=exp(-r/205.);let de=cp*(.20+.95*pow(br,1.7))*(.35+1.25*n2.r);let po=sm(.42,.75,1.-abs(n2.b*2.-1.))*sm(30.,120.,r);
 c+=(mix(mix(RX,AZ,sm(.2,.7,n.r)),PR,.22)*.55+PR*.34*br)*de*1.05*(1.-.55*po);c+=mix(vec3f(1.,.84,.72),BC,.5)*(ga(r,34.)*1.25+cauda(r,46.)*.42);c+=RX*vec3f(1.,.5,.9)*pow(sat(n2.a*1.35-.35),2.5)*cp*br*.8;
 let nb=nv(vec2f(p.x*.0007+t*.003,p.y*.0013));c+=mix(RX,AZ,nb.g)*pow(nb.r,3.2)*.30;
 if(fino>0.){c+=BC*(estrelas(p,30.,0.,t)*.95+estrelas(p,13.,7.,t)*.42*(.35+4.*de)+estrelas(p+5.,7.,3.,t)*.55*sat(de*2.2-.12));}return c;}
fn anelA(p:vec2f,c:vec2f,q:f32,al:f32)->f32{let l=length((p-c)*vec2f(1.,3.6));let R=al*q;return (ga(l-R,2.2+6.*q)+.55*ga(l-R+17.,3.+7.*q))*sm(0.,.08,q)*sm(1.,.25,q);}
fn ondas(p:vec2f,t:f32)->f32{var a=0.;for(var i=0;i<4;i++){a+=anelA(p,vec2f(640.,560.),fract(t*.17+f32(i)*.25),820.);}for(var j=0u;j<3u;j++){for(var i=0;i<2;i++){a+=.7*anelA(p,POS(j)+vec2f(0.,58.)*0.+vec2f(0.,select(190.,210.-150.*f32(j)*.5,j!=9u)),fract(t*.36+f32(i)*.5+f32(j)*.21),190.);}}return a;}
`,
campo:`let d=frenteZ(p,t);if(d>190.){return vec4f(0.);}let on=vz(t);var c=vec3f(0.);
 if(p.y<HZ){c=ceu(p,t,1.);}
 else{let h=p.y-HZ;let z=h/302.;let n=nv(vec2f((p.x-640.)/(h+40.)*.30,18./(h+22.)+t*.012));let n2=nv(vec2f((p.x-640.)/(h+40.)*.9+t*.01,52./(h+22.)-t*.02));let an=ondas(p,t);let dx=((n.r-.5)*26.+(n2.g-.5)*12.)*sm(0.,50.,h)+an*9.;let dy=((n.g-.5)*30.+(n2.r-.5)*14.)*sm(0.,60.,h)-an*12.;let q=vec2f(p.x+dx,max(HZ-h*1.28+dy,2.));let s=ceu(min(q,vec2f(4000.,HZ-1.)),t,0.);
  c=s*mix(.86,.46,sat(z*1.1))*vec3f(.86,.94,1.06)+vec3f(.010,.020,.055);let li=nv(vec2f((p.x+dx)*.0042,h*.030/(.25+z)+t*.02));c+=PR*pow(sat(1.-abs(li.g+.3*(li.r-.5)-.5)*4.2),7.)*(.03+.30*ga(p.x-668.,190.))*sm(2.,26.,h)*sm(302.,120.,h);c+=PR*an*(.18+.30*ga(p.x-668.,420.));c+=BC*estrelas(vec2f(p.x+dx*.6,h*2.4),26.,19.,t)*.32*sm(8.,60.,h);}
 // linha do horizonte e névoa
 {let n=nv(vec2f(p.x*.0011+t*.012,p.y*.004));c+=vec3f(.42,.62,1.)*(ga(p.y-HZ,2.2)*.42+ga(p.y-HZ,20.)*.22*(.4+n.r)+ga(p.y-HZ,64.)*.13*(.2+1.3*n.g));}
 // aura prateada do dono
 {let a=aura(vec2f(p.x-POS(1u).x,POS(1u).y+84.-p.y),58.,212.+9.*sin(t*5.),t*.62,.4,PR*.62,vec3f(.12,.18,.42));c=por(vec4f(c,1.),a,.62*sm(.35,.9,t)*sm(FE+.6,FE+.15,t)).rgb;}
 // fios de prata nos aliados que esquivam
 for(var j=0u;j<3u;j+=2u){let v=p-POS(j);if(abs(v.x)<130.&&v.y<72.&&v.y>-160.){let h=(66.-v.y)/215.;let f=sm(tA(j)+.3,tA(j)+1.2,t)*sm(FE+.45,FE,t);for(var i=0;i<7;i++){let fi=f32(i);let L=.55+.45*h1(fi*3.+f32(j));let k=h/L;if(k>1.||k<0.){continue;}let x=(fi-3.)*17.+19.*sin(k*4.2+t*1.7+fi*1.3)*k+7.*sin(k*9.-t*2.3+fi);let w=2.6*(1.-k)+.5;let vi=sm(0.,.10,k)*pow(1.-k,.8);c+=f*vi*(BC*ga(v.x-x,w*.5)*.55+mix(PR,RX,.35*f32(i%2))*(ga(v.x-x,w*1.5)*.34+cauda(v.x-x,w*2.4)*.08));}c+=f*PR*ga(length(vec2f(v.x,(v.y-62.)*3.6)),60.)*.20;}}
 return moldaZ(c,d,t,mix(AZ,PR,.45)*.62);`,
frente:`var o=vec4f(0.);
 // rastros de quem esquiva: vão e voltam atrás do retrato
 let f=sm(1.5,2.1,t)*sm(FE,FE-.4,t);for(var j=0u;j<3u;j+=2u){let v=p-POS(j);if(abs(v.y)<72.&&abs(v.x)<150.){let q=t-TP;let e=select(0.,jan(0.,.10,.55,1.,q),j==0u);for(var k=3;k>0;k--){let fk=f32(k);let dx=-(fk*(5.+3.*sin(t*1.9+f32(j))))-e*fk*6.;let s=selo((v-vec2f(dx+e*20.,0.))/44.,vec3f(.4,.0,1.),0.);let g=(.30-.07*fk)*f*(1.+e);o=por(o,vec4f(PR*dot(s.rgb,vec3f(.42))*.8,s.a*.35),g);}}}
 o=por(o,selos(p,t),1.);
 // esquiva: o golpe passa reto e a prata corta o ar
 {let q=t-TP;let v=p-POS(0u);if(q>-.22&&q<1.&&abs(v.y)<150.){let x=mix(1000.,-420.,sat((q+.22)/.34));let e=v.x-x;let gl=step(q,.14);o=vec4f(o.rgb+gl*(vec3f(1.,.34,.22)*(ga(v.y+4.,5.)*sm(260.,0.,e)*step(0.,e)*1.1+cauda(length(vec2f(e*.5,v.y+4.)),9.)*.8)+BR*ga(v.y+4.,1.8)*sm(180.,0.,e)*step(0.,e)),o.a);let c1=corte(v-vec2f(-16.,0.),-1.10,122.,7.5,.34,(q-.02)/.62,PR);let c2=corte(v-vec2f(-30.,6.),-1.32,92.,4.,.30,(q-.10)/.55,vec3f(.55,.62,1.));o=por(por(o,c2,.5),c1,.62);}}
 return o;`,
parte:`
 let on=vz(t);
 // gotas que se soltam da água e sobem devagar
 if(i<330u){let L=4.5+4.*a.z;let p0=(t+a.x*20.)/L;let q=fract(p0);let s=floor(p0)*3.;let y0=HZ+20.+270.*b.y*b.y;let o=vec2f(1280.*h1(n*1.7+s)+10.*sin(t*.7+n),y0-(90.+250.*b.x)*q*q);let r=(.7+2.*pow(b.z,3.))*(.6+.8*b.y);return traco(o,o+vec2f(0.,-1.5-3.*q),r,mix(PR,BC,b.x)*sin(PI*q)*on*dentro(o,t)*(.35+.75*b.z));}
 // brilhos de prata na água
 if(i<400u){let L=1.4+1.8*a.z;let p0=(t+a.x*9.)/L;let q=fract(p0);let s=floor(p0)*3.;let h=h1(n*3.1+s);let o=vec2f(1280.*h1(n*1.7+s),HZ+8.+290.*h*h);return placa(o,(5.+13.*b.z*b.z)*(.5+.8*h),0.,1.,PR*sin(PI*q)*on*.75*dentro(o,t),4.,0.,0.,0.);}
 // prata em volta dos aliados
 if(i<640u){let j=(i%2u)*2u;let L=1.5+1.4*a.z;let p0=(t+a.x*7.)/L;let q=fract(p0);let t0=t-q*L;if(t0<tA(j)+.4||t0>FE-.6){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s)+q*2.2;let R=62.+16.*b.x-20.*q;let o=POS(j)+vec2f(cos(g)*R,58.-150.*q*(.5+.6*b.y)+10.*sin(g));return traco(o,o+vec2f(-sin(g)*3.,-4.-7.*b.z),.5+1.1*b.z*b.z,mix(PR,BC,b.y)*sin(PI*q)*.45);}
 // calma que sobe do dono
 if(i<800u){let L=1.1+1.2*a.z;let p0=(t+a.x*7.)/L;let q=fract(p0);let t0=t-q*L;if(t0<.5||t0>FE-.4){return nada();}let s=floor(p0)*3.;let o=POS(1u)+vec2f((h1(n+s)-.5)*140.*(1.-.4*q),80.-290.*q*(.4+.6*b.x));return traco(o,o+vec2f(0.,7.+14.*b.z),.5+1.2*b.z*b.z,mix(PR,RX,.4*step(.75,a.y))*sin(PI*q)*.7);}
 if(i<1200u){return fagulha(n,a,b,t-TP-.02,POS(0u)+vec2f(-20.,0.),430.,60.,.8,mix(PR,BC,b.z)*.6*step(.72,h1(n*5.)));}
 // estrelas cadentes raras
 if(i<1204u){let L=2.6;let g=f32(i-1200u);let p0=t/L+g*.29;let q=fract(p0)*L/.55;if(q>1.){return nada();}let h=h3(floor(p0)*7.+g*13.);let A=vec2f(250.+950.*h.x,20.+130.*h.y);let U=normalize(vec2f(-1.,.34));let o=A+U*330.*q;return traco(o,o-U*70.*sin(PI*q),1.3,BC*sin(PI*q)*on*1.3);}
 return nada();`
});
/* Zona · Plano de Eutanásia!: noite sobre as dunas, a árvore de luz no horizonte e um caminho de luz ligando cada personagem a ela. a cura aparece e é cortada */
FX.zzk=()=>zfa({nome:"zzk",n:1900,
clima:`return vec4f(.05,.13,.34,.85*sm(.1,.5,t)*sm(FIM_,FE+.4,t));`,
camera:`let s=.6*puls(t,.42,3.)+.35*puls(t,TP+.42,4.);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,0.,640.);`,
sel:`let q=t-tA(i)-.62;let k=t-TP-.42;return vec4f(.5*f32(i==1u),.5*puls(t,tA(i)+.62,5.)+.6*f32(i==5u)*puls(t,TP+.42,5.),1.,2.6*sin(t*70.)*(exp(-max(q,0.)*7.)*step(0.,q)+f32(i==5u)*exp(-max(k,0.)*7.)*step(0.,k)));`,
comum:`
const CI=vec3f(.24,.78,1.);const AZ=vec3f(.050,.30,1.);const BC=vec3f(.90,.99,1.);const AR=vec3f(1.,.66,.36);const VD=vec3f(.16,1.,.48);const VM=vec3f(1.,.045,.07);const HZ=430.;const TR=vec2f(640.,438.);
fn nasce(t:f32)->f32{return sm(.95,2.3,t)*sm(FE+.65,FE+.15,t);}
fn duna(x:f32,j:f32)->f32{return ns(vec2f(x*(.0030-.0003*j)+j*13.7,j*4.1))*(.72)+.28*sin(x*(.0052-.0006*j)+j*2.3+.6*sin(x*.0021+j));}
// caminho do tronco ao personagem i
fn trilha(i:u32,k:f32,t:f32)->vec2f{let D=POS(i);let sd=sign(D.x-640.);let y=f32(i%3u)-1.;let A=TR+vec2f(sd*9.,-118.+16.*y);let B=TR+vec2f(sd*190.,-250.+175.*(y+1.)*.55);let C=vec2f(D.x-sd*210.,D.y-28.+26.*y);let u0=1.-k;return u0*u0*u0*A+3.*u0*u0*k*B+3.*u0*k*k*C+k*k*k*(D-vec2f(sd*48.,0.))+vec2f(0.,6.*sin(k*8.-t*1.3+f32(i)*2.)*sin(PI*k));}
fn cura(o0:vec4f,v:vec2f,q:f32,t:f32)->vec4f{var o=o0;if(q<0.||q>1.7||length(v)>170.){return o;}
 let CT=.42;let g=sm(0.,.20,q);let w=v-vec2f(0.,18.*(1.-sm(0.,CT,q)));let z=max(q-CT,0.);let U=uni(-.72);let lado=dot(w,vec2f(-U.y,U.x));let x=w-vec2f(-U.y,U.x)*sign(lado)*(46.*(1.-exp(-z*3.)))-vec2f(0.,60.*z*z);let d=mais(gira(x,sign(lado)*z*.5),25.*g);let vi=g*sm(1.,.25,z)*step(3.*step(.001,z),abs(lado)+3.*step(z,0.));
 let cc=mix(VD,VM,sm(0.,.22,z));let m=sm(1.,-1.,d);o=por(o,vec4f((cc*(.32+.5*sm(30.,-30.,x.y))+BR*ga(d+2.,1.4)*.55)*m,m*.75),vi);o=vec4f(o.rgb+cc*cauda(max(d,0.),6.)*.55*(1.-m)*vi,o.a);
 if(z>0.){let L=94.;let s=dot(w,U);let cab=mix(-L,L,sm(0.,.10,z));let f=sm(.95,.12,z);let wd=4.2*sqrt(max(1.-s*s/(L*L),0.))*f+.2;o=vec4f(o.rgb+(BR*ga(lado,wd)*1.5+VM*(ga(lado,wd*2.6)*.8+cauda(lado,10.)*.40))*step(s,cab)*sm(L,L*.7,abs(s))*f+abreAro(length(v),z/.8,46.,46.,1.8)*VM*.9,o.a);}
 return o;}
`,
campo:`let d=frenteZ(p,t);if(d>190.){return vec4f(0.);}let kN=nasce(t);let H=400.*kN;var c=vec3f(0.);let x=p.x-TR.x;
 // noite: gradiente, via láctea e estrelas
 let k=sat(p.y/HZ);c=mix(vec3f(.004,.007,.028),vec3f(.022,.070,.20),k*k)+vec3f(.13,.20,.30)*pow(k,7.)*.65+AR*pow(k,16.)*.10;
 if(p.y<HZ+70.){let e=gira(p-vec2f(720.,170.),.30);let n=nv(p*vec2f(.0011,.0014)+vec2f(t*.0025,0.));let n2=nv(p*.0032+n.rg*.10);let fx=ga(e.y+50.*(n.g-.5),92.);let po=sm(.35,.78,1.-abs(n2.g*2.-1.));c+=(mix(AZ,vec3f(.42,.30,.80),n.a)*.30*pow(n.r,1.4)+BC*.11*n2.r)*fx*(1.-.65*po*ga(e.y,40.));c+=BC*(estrelas(p,28.,0.,t)*.95+estrelas(p,12.,7.,t)*(.12+.60*fx)+estrelas(p+3.,6.5,3.,t)*.38*fx)*sm(HZ+20.,HZ-110.,p.y);}
 // caminhos no céu: fios de luz que saem da copa e correm até a borda
 if(kN>0.&&p.y<HZ){for(var i=0;i<9;i++){let fi=f32(i);let sd=select(-1.,1.,(i&1)==1);let r=h3(fi*5.1+1.);let u0=x*sd/690.;let ate=sm(.1,1.,kN)*1.45;if(u0<0.||u0>ate){continue;}let y=TR.y-150.-54.*fi*.62-150.*pow(u0,.62)*(.55+.7*r.x)+20.*sin(u0*7.-t*.5+fi*2.)*u0;let w=(1.+1.2*r.y)*(1.+1.2*u0);let pu=ga(fract(u0*1.2-t*.16+r.z)-.5,.07);c+=(CI*ga(p.y-y,w)*(.20+.9*pu)+AZ*cauda(p.y-y,w*5.)*.16+BC*ga(p.y-y,w*.5)*pu*.9)*sm(0.,.08,u0)*sm(1.25,.5,u0)*sm(ate,ate*.62,u0)*kN;}}
 // clarão da árvore no céu e no horizonte
 c+=(CI*ga(length((p-TR+vec2f(0.,130.))*vec2f(1.,.72)),190.)*.24+AZ*ga(length((p-TR+vec2f(0.,90.))*vec2f(.6,1.)),260.)*.26+CI*ga(p.y-HZ,16.)*ga(x,420.)*.30)*kN;
 // árvore: tronco, fibras e ramos
 if(kN>0.&&p.y<TR.y+30.&&abs(x)<430.){let h=TR.y+8.-p.y;let to=sm(H*.62+2.,H*.62-60.,h)*sm(-22.,2.,h+.010*x*x);let W=(6.5+22.*exp(-h*.045)+3.5*sm(150.,260.,h))*(1.+.05*sin(h*.07-t*5.))*mix(.35,1.,kN);let n=nv(vec2f(x*.013,h*.0026-t*.42));let n2=nv(vec2f(x*.040,h*.0050-t*.75));let dd=abs(x+5.*(n.r-.5))-W;let m=sm(1.2,-2.4,dd);
   c=c*(1.-m*.7*to)+to*((mix(CI*.55,BC*.95,sm(0.,-W*.9,dd+6.*(n.g-.5)))*(.45+.75*n2.r)+BC*pow(sat(n2.b),5.)*.7)*m+(BC*ga(dd,1.5)*.8+CI*cauda(max(dd,0.),6.)*.50+AZ*cauda(max(dd,0.),26.)*.30)*(1.-m*.6));
   for(var i=0;i<18;i++){let fi=f32(i);let sd=select(-1.,1.,(i&1)==1);let r=h3(fi*3.7+2.);let h0=46.+9.5*fi+16.*r.x;let g=sm(h0,h0+110.,H);if(g<=0.||h<h0){continue;}let u0=h-h0;let ab=(.0105+.0165*r.y)*(1.+.045*fi);let xc=sd*(W*.45+ab*pow(u0,1.72)+5.*sin(u0*.045-t*.8+fi*2.)*sat(u0/60.));let sl=ab*1.72*pow(max(u0,.01),.72);let dx=(x-xc)/sqrt(1.+sl*sl);let L=(170.+110.*r.z)*g;let w=(3.1-2.3*sat(u0/L))*(.8+.4*r.x);let vi=sm(L,L*.5,u0)*sm(0.,12.,u0);let pu=ga(fract(u0/L*1.1-t*.42+r.y)-.5,.06);c+=vi*(BC*ga(dx,w*.42)*(.42+1.2*pu)+CI*ga(dx,w)*.52+AZ*cauda(dx,w*2.2)*.24);
     let u2=u0-34.-26.*r.y;if(u2>0.){let x2=xc-sd*(.0080*pow(u2,1.65));let d2=(x-x2)/sqrt(1.+.6*sl*sl);let L2=L*.5;c+=sm(L2,L2*.4,u2)*vi*(CI*ga(d2,w*.5)*.70+AZ*cauda(d2,w*1.6)*.22);}}}
 // dunas: seis cristas, claras do lado da árvore, com marcas de vento
 for(var j=0;j<6;j++){let fj=f32(j);let y0=HZ+4.+fj*fj*7.5+fj*17.;let am=16.+fj*13.;let yy=y0+am*(.5-duna(p.x,fj))*1.3;let q=p.y-yy;if(q<=0.){continue;}let y2=y0+am*(.5-duna(p.x-6.,fj))*1.3;let sl=(yy-y2)/6.;let pe=.35+fj*.22;let n=nv(vec2f(p.x*.0016/pe+fj*.3,q*.0052/pe));let cr=exp(-q*.030/pe);let nm=normalize(vec2f(-sl*2.4+(n.r-.5)*.5,-1.));let ld=normalize(TR-vec2f(p.x,p.y+50.));let lu=sat(dot(nm,ld)*.62+.30);let ve=.5+.5*sin((q*1.35+9.*n.g+sl*q*.9+p.x*.045)/pe*.9);let lz=exp(-length(vec2f(x,(p.y-HZ)*1.9))*.0030);
   c=mix(vec3f(.010,.013,.040),vec3f(.300,.180,.115),pow(lu,1.6)*(.25+.90*cr))*(.62+.55*n.r+.20*ve*sm(3.,14.,q));c+=CI*lu*lz*kN*(.34*cr+.10*ve+.03);c+=mix(BC,AR,.45)*exp(-q*.55/pe)*(.10+.62*lz*kN)*sat(.4+lu);c+=vec3f(.03,.075,.16)*exp(-fj*.75)*.55;}
 // raízes de luz na areia
 {let r=racha(p,TR+vec2f(0.,14.),max(t-1.4,0.),430.);let f=kN*sm(HZ+14.,HZ+44.,p.y);c+=(CI*r.x*.62+BC*r.x*r.x*.30)*f*(.55+.45*sin(r.y*.028-t*2.6));}
 // o caminho de cada um até a árvore
 for(var i=0u;i<6u;i++){let g=sm(1.6,2.7,t)*sm(FE+.45,FE-.05,t);if(g<=0.||(p.x-640.)*(POS(i).x-640.)<0.){continue;}var dm=1e4;var km=0.;var pa=trilha(i,0.,t);for(var m=1;m<=14;m++){let kk=g*f32(m)/14.;let pb=trilha(i,kk,t);let e=pb-pa;let u0=clamp(dot(p-pa,e)/max(dot(e,e),.01),0.,1.);let dl=length(p-pa-e*u0);if(dl<dm){dm=dl;km=kk-g*(1.-u0)/14.;}pa=pb;}if(dm>60.){continue;}
  let pu=pow(.5+.5*sin(km*13.+t*2.4+f32(i)),5.);let co=f32(i==5u)*puls(t,TP+.42,1.6);let cc=mix(CI,VM,sat(co*1.4));c+=cc*ga(dm,1.5+1.5*pu)*(.34+.75*pu+co)+mix(AZ,VM,sat(co*1.4))*cauda(dm,7.)*(.13+.16*pu+.3*co)+BC*ga(dm,.9)*pu*.45;}
 return moldaZ(c,d,t,mix(CI,AR,.18));`,
frente:`var o=selos(p,t);for(var i=0u;i<6u;i++){o=cura(o,p-POS(i),t-tA(i)-.20,t);}o=cura(o,p-POS(5u),t-TP,t);return o;`,
parte:`
 let on=vz(t);
 // luz que sobe da areia
 if(i<420u){let L=3.8+3.5*a.z;let p0=(t+a.x*20.)/L;let q=fract(p0);let s=floor(p0)*3.;let y0=HZ+20.+260.*b.y*b.y;let o=vec2f(1280.*h1(n*1.7+s)+14.*sin(t*.6+n),y0-(70.+230.*b.x)*q);return traco(o,o+vec2f(1.5*sin(t+n),-2.-3.*b.z),.6+1.7*pow(b.z,3.),mix(CI,AR,step(.72,a.y)*.8)*sin(PI*q)*on*dentro(o,t)*(.4+.7*b.z));}
 // areia levada pelo vento rente às dunas
 if(i<760u){let L=1.8+1.6*a.z;let p0=(t+a.x*9.)/L;let q=fract(p0);let s=floor(p0)*3.;let y=HZ+24.+260.*h1(n*2.1+s);let pe=.4+(y-HZ)/250.;let o=vec2f(1340.*h1(n*1.7+s)-60.+190.*q*pe,y+7.*sin(q*6.+n));return traco(o,o-vec2f(9.*pe,1.),.4+.6*b.z*pe,vec3f(.50,.36,.27)*sin(PI*q)*on*dentro(o,t)*.17);}
 // seiva: pontos que correm dos personagens para a árvore
 if(i<1000u){let j=i%6u;let L=2.4+1.6*a.z;let p0=(t+a.x*9.)/L;let q=fract(p0);let t0=t-q*L;if(t0<2.5||t0>FE-1.2){return nada();}let kk=1.-q;let e=(b.xy-.5)*13.*sin(PI*q);let o=trilha(j,kk,t)+e;let o2=trilha(j,min(kk+.012,1.),t)+e;return traco(o,o2,.6+1.*b.z*b.z,mix(CI,BC,b.y)*sin(PI*q)*1.25);}
 // pólen de luz da copa
 if(i<1300u){let L=3.+3.*a.z;let p0=(t+a.x*12.)/L;let q=fract(p0);let t0=t-q*L;if(t0<1.6||t0>FE-.8){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s);let o=TR+vec2f(cos(g)*(60.+190.*b.x)*(1.+.3*q),-215.+sin(g)*90.+150.*q*q)+vec2f(14.*sin(t+n),0.);return traco(o,o+vec2f(sin(t+n),1.5),.5+1.1*b.z*b.z,mix(CI,BC,b.y)*sin(PI*q)*.95);}
 // cacos da cura cortada
 if(i<1720u){let w=(i-1300u);let j=w%7u;let T=select(tA(j)+.62,TP+.42,j==6u);let O=POS(select(j,5u,j==6u));return fagulha(n,a,b,t-T,O,330.,150.,.9,mix(VM,VD,.75*step(.62,a.z)));}
 return poeira(n,a,b,t,mix(AZ,CI,b.y),on*.5);`
});
/* Zona · Sala de Concerto!: as cortinas se abrem num teatro meio alagado, com rodas girando atrás, holofotes e a pauta tocando. a luz verde da cura fica vermelha e fere */
FX.zsy=()=>zfa({nome:"zsy",n:2100,tx:[ARTE_RODA],
clima:`return vec4f(.26,.045,.10,.85*sm(.1,.5,t)*sm(FIM_,FE+.4,t));`,
camera:`let s=.7*puls(t,.42,3.)+.8*puls(t,TP+.62,4.);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,0.,640.);`,
sel:`let k=t-TP-.62;return vec4f(.5*f32(i==1u),f32(i==4u)*(.35*jan(TP,TP+.3,TP+.5,TP+.7,t)+.75*puls(t,TP+.62,4.)),1.,f32(i==4u)*5.*sin(t*70.)*exp(-max(k,0.)*6.)*step(0.,k));`,
comum:`
const VM=vec3f(1.,.040,.10);const OU=vec3f(1.,.62,.20);const CL=vec3f(1.,.90,.68);const AZ=vec3f(.10,.42,1.);const VD=vec3f(.16,1.,.46);const PISO=548.;
fn roda16(p:vec2f,R:f32,a:f32)->vec4f{let w=R*2.23;if(max(abs(p.x),abs(p.y))>w*.5){return vec4f(0.);}let f=a/(PI/96.);let i=floor(f);let q=gira(p,-(f-i)*(PI/96.))/w+.5;if(any(q<vec2f(.004))||any(q>vec2f(.996))){return vec4f(0.);}let n=u32(i)%16u;return textureSampleLevel(tx0,sl,(vec2f(f32(n%4u),f32(n/4u))+q)*.25,0.);}
fn abre(t:f32)->f32{let k=sat((t-1.0)/1.25);return 1.-pow(1.-k,3.)*(1.+.0*k);}
fn pauta(x:f32,k:f32,t:f32)->f32{let u0=x/1280.;return 250.+34.*sin(u0*5.2-t*.75)+13.*sin(u0*11.-t*1.25+1.)+(k-2.)*(10.5+3.5*sin(u0*4.+t*.5));}
fn tint(c:vec3f)->vec3f{let g=dot(c,vec3f(.3,.5,.2));return mix(c,vec3f(g*1.30,g*.34,g*.40),.52);}
fn cano(p:vec2f,O:vec2f,an:f32,ab:f32)->f32{let v=gira(p-O,-an);let h=v.y;if(h<0.){return 0.;}let w=10.+h*ab;let k=abs(v.x)/w;return sm(1.,.55,k)*(.55+.45*sm(1.,.0,k))*exp(-h*.0016);}
fn sala(p:vec2f,t:f32)->vec3f{
 var c=tint(textureSampleLevel(arena,sl,clamp(p/vec2f(1280.,720.),vec2f(.002),vec2f(.998)),0.).rgb)*.36;c=c*c*1.7+c*.62;c*=mix(1.,.55,sm(260.,640.,abs(p.x-640.)));c+=c*OU*ga(length((p-vec2f(640.,330.))*vec2f(.55,1.)),230.)*1.1;
 // rodas atrás do palco
 for(var j=0;j<3;j++){let O=array<vec2f,3>(vec2f(640.,196.),vec2f(388.,300.),vec2f(892.,300.))[j];let R=array<f32,3>(158.,92.,92.)[j];let v=p-O;let l=length(v);if(l>R*1.9){continue;}let s=roda16(v,R,select(t*.34,20.-t*.62,j>0)+f32(j));let lu=.34+.30*f32(j==0);c=c*(1.-s.a*.93)+s.rgb*lu*vec3f(1.12,.80,.66);c+=OU*s.a*pow(dot(s.rgb,vec3f(.33)),3.)*.9;c+=OU*(ga(l,R*.18)*.55+cauda(max(l-R*.86,0.),R*.24)*.10*sm(R*.70,R*.90,l));}
 return c;}
fn pano(p:vec2f,b:f32,sd:f32,t:f32)->vec4f{let w=(p.x-b)*sd;let on=9.*sin(p.y*.012+t*1.1)*sat(p.y/500.);let d=w+on;let m=sm(1.5,-1.5,d);if(m<=0.){return vec4f(0.);}let f=d*.092+1.4*ns(vec2f(d*.02,p.y*.004+t*.05))+.35*sin(p.y*.010+t*.7);let dob=.5+.5*sin(f);let te=.88+.12*ns(p*vec2f(.9,.12));let c=mix(vec3f(.045,.002,.012),vec3f(.62,.030,.060),pow(dob,1.5))*te+vec3f(1.,.42,.30)*pow(dob,14.)*.18;return vec4f(c*(.45+.55*sm(-150.,0.,d))*(1.05-.35*p.y/720.),m);}
`,
campo:`let d=frenteZ(p,t);if(d>190.){return vec4f(0.);}let on=vz(t);var c=vec3f(0.);let ab=abre(t);
 // sala e o reflexo dela na lâmina d'água
 if(p.y<PISO){c=sala(p,t);}else{let h=p.y-PISO;let n=nv(vec2f((p.x-640.)/(h+60.)*.24,20./(h+26.)+t*.03));let n2=nv(vec2f(p.x*.0026+t*.012,p.y*.012-t*.03));var an=0.;for(var i=0;i<3;i++){let q=fract(t*.24+f32(i)*.333);let l=length((p-vec2f(640.,632.))*vec2f(1.,3.4));an+=ga(l-620.*q,3.+7.*q)*sm(0.,.1,q)*sm(1.,.3,q);}
  let q=vec2f(p.x+(n.r-.5)*15.*sm(0.,40.,h)+(n2.g-.5)*7.+an*8.,PISO-h*1.55+(n.g-.5)*15.*sm(0.,50.,h)-an*12.);c=sala(q,t)*vec3f(.62,.60,.78)*mix(1.15,.55,h/172.)+vec3f(.012,.006,.022);c+=mix(OU,CL,.4)*pow(sat(1.-abs(n2.g+.35*(n.r-.5)-.5)*5.),6.)*.16*sm(0.,20.,h)*sm(172.,90.,h)+mix(VM,CL,.55)*an*.24;c+=OU*ga(h,3.)*.12;}
 // holofotes
 for(var i=0;i<4;i++){let fi=f32(i);let O=vec2f(180.+307.*fi,-60.);let an=.36*sin(t*(.42+.07*fi)+fi*1.9)+(1.5-fi)*-.16;let n=nv(vec2f(p.x*.0011+t*.03,p.y*.0016-t*.02+fi*.2));let k=cano(p,O,an,.085);let co=select(CL,vec3f(1.,.30,.34),(i&1)==1);c+=co*k*(.10+.16*n.r)*sm(1.2,2.1,t)*on;let chao=O.x-tan(an)*(610.-O.y);c+=co*ga(length(vec2f(p.x-chao,(p.y-616.)*4.2)),104.)*.20*step(PISO-20.,p.y)*sm(1.2,2.1,t)*on;}
 // pauta de luz
 {let g=sm(1.6,3.,t)*sm(FE+.45,FE,t);if(g>0.&&p.y>120.&&p.y<390.){let x=p.x;let vi=sm(g*1500.,g*1500.-240.,x)*sm(0.,150.,x)*sm(1280.,1130.,x);for(var k=0;k<5;k++){let fk=f32(k);let y=pauta(x,fk,t);let sl=(pauta(x+4.,fk,t)-y)/4.;let e=(p.y-y)/sqrt(1.+sl*sl);let vb=1.+.6*sin(x*.09-t*21.+fk*2.)*.5;let pu=pow(.5+.5*sin(x*.0085-t*2.2+fk*.7),6.);c+=vi*(CL*ga(e,.85)*(.28+.85*pu)*vb+OU*ga(e,2.2)*(.16+.30*pu)+mix(OU,VM,.4)*cauda(e,7.)*(.030+.09*pu));}}}
 // o golpe de quem tentou curar volta como onda
 {let q=t-TP-.62;if(q>0.&&q<1.){let l=length(p-POS(4u));c+=VM*(abreAro(l,q,40.,300.,3.)*.9+ga(l,150.)*exp(-q*5.)*.55);}}
 // cortinas: abrem do meio e ficam recolhidas nas pontas; bambolina em cima
 {let b=mix(0.,556.,ab);let e=pano(p,640.-b,1.,t);let f=pano(p,640.+b,-1.,t);var o=por(vec4f(c,1.),e,1.);o=por(o,f,1.);
  let u0=p.x/160.;let ar=1.-q2(abs(fract(u0)*2.-1.));let y=40.+34.*ar;let dy=p.y-y;let dob=.5+.5*cos((fract(u0)-.5)*17.*(1.+p.y*.006));let m=sm(1.2,-1.2,dy);let cb=mix(vec3f(.05,.002,.012),vec3f(.60,.030,.060),pow(dob,1.4))*(.45+.55*p.y/y);let fr=ga(dy+5.,4.)*(.6+.4*sin(p.x*1.1));o=por(o,vec4f((cb+OU*fr*.85)*m,m),1.);c=o.rgb;}
 return moldaZ(c,d,t,mix(VM,OU,.40));`,
frente:`var o=selos(p,t);
 // a cura no inimigo: sobe verde, azeda e estoura em vermelho
 {let v=p-POS(4u);let q=t-TP;if(q>0.&&q<1.9&&length(v)<230.){let l=length(v);let vi=sm(0.,.2,q)*sm(.80,.58,q);let mu=sm(.34,.60,q);let cc=mix(VD,VM,mu);o=vec4f(o.rgb+vi*(cc*(ga(l-60.,3.)*.9+cauda(l-60.,14.)*.45)+cc*ga(v.x,46.)*sm(70.,30.,v.y)*sm(-170.,30.,v.y)*.16),o.a);
   for(var k=0;k<5;k++){let fk=f32(k);let r=h3(fk*3.1+4.);let s=sat((q-.06*fk)/.62);let O=vec2f((fk-2.)*27.,58.-120.*s*(.6+.5*r.x));let dd=mais(v-O,11.+5.*r.y);let m=sm(1.,-1.,dd);let f=vi*sin(PI*s*.9+.1);o=por(o,vec4f((cc*.75+BR*ga(dd+2.,1.5)*.5)*m,m*.8),f);o=vec4f(o.rgb+cc*cauda(max(dd,0.),5.)*.45*(1.-m)*f,o.a);}
   let z=q-.62;if(z>0.){o=vec4f(o.rgb+sol(v,26.*exp(-z*9.),VM,t)*.55,o.a);for(var k=0;k<3;k++){let a0=-.9+.9*f32(k);let ct=corte(v,a0,118.,7.,.12,(z-.05*f32(k))/.65,VM);o=por(o,ct,1.);}}}}
 return o;`,
desenho:`if(k.x<10.5){let a=length(gira(q-vec2f(-.30,.62),.42)*vec2f(1.,1.45))-.34;let b=max(abs(q.x-.02)-.055,abs(q.y+.12)-.76);let u0=q-vec2f(.06,-.88);let e=select(1e3,abs(u0.x-.30-.16*sin(u0.y*4.))-.07*(1.-u0.y),(u0.y>0.)&&(u0.y<.72));let e2=length((u0-vec2f(.18,.14))*vec2f(.9,1.6))-.20;let d=min(min(a,b),select(min(e,e2),1e3,k.z<.5));let m=sm(.05,-.05,d);let h=exp(-max(d,0.)*7.)*sm(1.,.6,r);return vec4f((c*1.0+BR*.55)*m+c*h*.42,0.)*k.y;}`,
parte:`
 let on=vz(t);
 // notas que correm na pauta
 if(i<34u){let L=7.5;let p0=t/L+a.x;let q=fract(p0);let s=floor(p0)*3.;let x=60.+1160.*q;let k=floor(5.*h1(n*2.1+s));let y=pauta(x,k,t)-9.;let g=sm(1.8,3.,t)*sm(FE,FE-.5,t)*sm(0.,.10,q)*sm(1.,.90,q)*step(x,(t-1.6)*1050.);return placa(vec2f(x,y),15.+6.*b.x,.16*sin(t*2.+n),.62,mix(OU,CL,b.y)*.85,10.,g,step(.45,b.z),0.);}
 // poeira dourada nos holofotes
 if(i<420u){let L=5.+4.*a.z;let p0=(t+a.x*20.)/L;let q=fract(p0);let s=floor(p0)*3.;let o=vec2f(1280.*h1(n*1.7+s)+26.*sin(t*.5+n),40.+520.*b.x+44.*q);return traco(o,o+vec2f(1.2*sin(t+n),1.5),.5+1.5*pow(b.z,3.),mix(OU,CL,b.y)*sin(PI*q)*on*dentro(o,t)*(.30+.7*b.z)*step(1.4,t));}
 // bolhas e gotas que sobem da água
 if(i<640u){let L=2.6+2.4*a.z;let p0=(t+a.x*12.)/L;let q=fract(p0);let s=floor(p0)*3.;let o=vec2f(1280.*h1(n*1.7+s)+9.*sin(t*2.+n),PISO+20.+145.*b.y-(60.+130.*b.x)*q);return traco(o,o+vec2f(0.,-1.),.6+1.8*pow(b.z,3.),mix(AZ,CL,.5)*sin(PI*q)*on*dentro(o,t)*.7);}
 // faíscas das rodas
 if(i<900u){let j=i%3u;let O=array<vec2f,3>(vec2f(640.,196.),vec2f(388.,300.),vec2f(892.,300.))[j];let R=array<f32,3>(158.,92.,92.)[j];let L=.7+.7*a.z;let p0=(t+a.x*5.)/L;let q=fract(p0);let s=floor(p0)*3.;let h=h1(n+s);let g=TAU*h;let sd=select(-1.,1.,j==0u);let U=uni(g);let T=vec2f(-U.y,U.x)*sd;let o=O+U*R*1.02+(T*110.+U*50.*b.x)*q*L+vec2f(0.,120.*q*q*L*L);return traco(o,o-(T*8.+vec2f(0.,10.*q)),.5+.9*b.z*b.z,mix(OU,CL,b.y)*(1.-q)*on*step(1.7,t)*step(.55,h1(floor(t*.8)*3.+f32(j)+floor(h*3.)*7.))*1.5);}
 // a cura que sobe e depois cai em estilhaços
 if(i<1100u){let q=t-TP-.45*a.x;let D=.5;if(q<0.||q>D||t>TP+.62){return nada();}let o=POS(4u)+vec2f((b.x-.5)*120.,66.-170.*q);return traco(o,o+vec2f(0.,10.),.6+1.2*b.z,mix(VD,VM,sm(TP+.34,TP+.60,t))*sin(PI*q/D)*.45*step(.6,b.y));}
 if(i<1800u){return fagulha(n,a,b,t-TP-.62-.03*a.x,POS(4u),560.,230.,1.1,mix(VM,OU,.4*b.z)*.62*step(.45,b.x+.4*a.x));}
 // papel picado do teatro na abertura
 let q=t-1.2-1.1*a.x;let D=4.5+2.*b.x;if(q<0.||q>D){return nada();}let o=vec2f(1280.*a.y+40.*sin(q*1.6+n),-20.+(74.+60.*b.y)*q);return placa(o,3.+4.*b.z,n+q*(a.z-.5)*4.,.35+.6*abs(cos(q*3.+n)),mix(vec3f(.70,.05,.08),vec3f(.95,.62,.24),step(.55,a.z))*.8,5.,.85*sm(D,D*.7,q)*on,1.,0.);`
});

return {motor:motorAnima,fx:k=>FX[k]()};
};
