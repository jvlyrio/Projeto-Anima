(window.ANIMAU=window.ANIMAU||{}).novas=function(MIDIA,UL,fetch){const U3_FUMO=[MIDIA.m0,MIDIA.m1],U3_ROCHA=MIDIA.m2,ULTRA_ARENA="";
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
/* base dos buffs e debuffs: cada efeito é uma cena em volta do retrato (1 = 150 px na prévia, 44 px no retrato da partida). objetos 3D passam na frente e atrás dele */
const SB_A=/*wgsl*/`
const CB=vec2f(640.,350.);const K=150.;const LD=.84;
var<private> gE:f32;var<private> gV:f32;var<private> gX:f32;var<private> gT:f32;var<private> PX:f32;
fn un(a:vec2f,b:vec2f)->vec2f{return select(b,a,a.x<b.x);}
fn vem(q:f32)->f32{let k=sat(q);return 1.-pow(1.-k,3.);}
fn rz(p:vec3f,a:f32)->vec3f{return vec3f(gira(p.xy,a),p.z);}
fn rx(p:vec3f,a:f32)->vec3f{return vec3f(p.x,gira(p.yz,a));}
fn ry(p:vec3f,a:f32)->vec3f{let q=gira(p.xz,a);return vec3f(q.x,p.y,q.y);}
fn smin(a:f32,b:f32,k:f32)->f32{let h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
fn smax(a:f32,b:f32,k:f32)->f32{return -smin(-a,-b,k);}
fn cx2(p:vec2f,b:vec2f)->f32{let d=abs(p)-b;return length(max(d,vec2f(0.)))+min(max(d.x,d.y),0.);}
fn cx3(p:vec3f,b:vec3f,r:f32)->f32{let d=abs(p)-b+r;return length(max(d,vec3f(0.)))+min(max(d.x,max(d.y,d.z)),0.)-r;}
fn tor(p:vec3f,R:f32,r:f32)->f32{return length(vec2f(length(p.xy)-R,p.z))-r;}
fn torY(p:vec3f,R:f32,r:f32)->f32{return length(vec2f(length(p.xz)-R,p.y))-r;}
fn cap(p:vec3f,a:vec3f,b:vec3f,r0:f32,r1:f32)->f32{let h=sat(dot(p-a,b-a)/dot(b-a,b-a));return length(p-a-(b-a)*h)-mix(r0,r1,h);}
fn seg2(p:vec2f,a:vec2f,b:vec2f)->f32{let h=sat(dot(p-a,b-a)/dot(b-a,b-a));return length(p-a-(b-a)*h);}
fn tri2(p:vec2f,a:vec2f,b:vec2f,c:vec2f)->f32{let e0=b-a;let e1=c-b;let e2=a-c;let v0=p-a;let v1=p-b;let v2=p-c;let q0=v0-e0*sat(dot(v0,e0)/dot(e0,e0));let q1=v1-e1*sat(dot(v1,e1)/dot(e1,e1));let q2=v2-e2*sat(dot(v2,e2)/dot(e2,e2));let s=sign(e0.x*e2.y-e0.y*e2.x);let d=min(min(vec2f(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2f(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2f(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));return -sqrt(d.x)*sign(d.y);}
fn ext(d:f32,z:f32,h:f32,r:f32)->f32{let w=vec2f(d+r,abs(z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,vec2f(0.)))-r;}
// repete em volta do centro: xy no setor, z = índice
fn rep(q:vec2f,n:f32,g:f32)->vec3f{let s=TAU/n;let i=round((atan2(q.y,q.x)-g)/s);return vec3f(gira(q,-(i*s+g)),(i+n)%n);}
fn colmeia(q:vec2f)->vec3f{let s=vec2f(1.,1.7320508);let a=(fract(q/s+.5)-.5)*s;let b=(fract((q-s*.5)/s+.5)-.5)*s;let g=select(b,a,dot(a,a)<dot(b,b));let v=abs(g);return vec3f(.5-max(dot(v,vec2f(.5,.8660254)),v.x),q-g);}
fn escudo2(q:vec2f)->f32{let a=abs(q.x);let c=select(length(vec2f(a+.62,q.y+.15))-1.42,a-.80,q.y<-.15);return max(c,-.86-.075*cos(a*4.1)-q.y);}
fn escudo3(p:vec3f,s:f32)->vec2f{var q=p/s;q.z+=.20*dot(q.xy,q.xy);let d=escudo2(q.xy);return un(vec2f(ext(abs(d+.065)-.065,q.z,.085,.035),0.),vec2f(ext(d+.07,q.z,.03,.02),2.))*vec2f(s*.85,1.);}
fn mais(q:vec2f,r:f32)->f32{let a=abs(q);return min(max(a.x-r*.30,a.y-r),max(a.y-r*.30,a.x-r));}
fn ven(x:f32)->f32{return pow(sat(1.-abs(x-.5)*2.7),5.);}
fn chev(q:vec2f,w:f32,h:f32)->f32{return seg2(vec2f(abs(q.x),q.y),vec2f(0.,0.),vec2f(w,h));}
fn raio2(q:vec2f)->f32{return min(tri2(q,vec2f(.30,-1.),vec2f(-.52,.16),vec2f(.16,.16)),tri2(q,vec2f(-.30,1.),vec2f(.52,-.16),vec2f(-.16,-.16)));}
fn elo(p:vec3f)->f32{let q=vec3f(max(abs(p.x)-.26,0.),p.y,p.z);return length(vec2f(length(q.xy)-.24,q.z))-.085;}
fn corrente(p:vec3f,s:f32)->f32{let q=p/s;let a=vec3f(q.x-1.36*round(q.x/1.36),q.y,q.z);let x=q.x-.68;let b=vec3f(x-1.36*round(x/1.36),q.z,q.y);return min(elo(a),elo(b))*s*.92;}
fn caveira(p0:vec3f)->vec2f{let p=vec3f(abs(p0.x),p0.yz);var d=length((p-vec3f(0.,-.12,0.))*vec3f(1.,1.02,.92))-.50;d=smin(d,length(p-vec3f(.27,.14,.20))-.15,.12);d=smin(d,cx3(p-vec3f(0.,.38,.16),vec3f(.23,.19,.22),.09),.13);let o=length(vec3f(p.x-.195,p.y+.01+(p.x-.195)*.24,p.z-.47)*vec3f(1.,1.22,.72))-.150;d=smax(d,-o,.05);d=smax(d,-(length((p-vec3f(.05,.17,.52))*vec3f(1.7,.75,.8))-.075),.03);let te=abs(fract(p0.x*8.+.5)-.5)/8.;d=max(d,-max(max(.010-te,abs(p.y-.44)-.11),.25-p.z));d=max(d,-max(abs(p.y-.42)-.010,.25-p.z));return vec2f(d*.85,select(8.,3.,(o<.05)&&(p.z<.36)));}
fn asa(p0:vec3f,ab:f32)->vec2f{let p=vec3f(abs(p0.x),p0.yz);var d=9.;var m=10.;for(var i=0;i<8;i++){let f=f32(i);let a=mix(1.25,-1.02,ab)+f*(.03+.165*ab);let L=1.42-.115*f;let o=vec3f(.30+.03*f,-.22+f*.07,-.10+.028*f);let u0=uni(a);let q=p-o;let x=dot(q.xy,u0);let k=sat(x/L);let y=dot(q.xy,vec2f(-u0.y,u0.x))-.16*k*k;let w=.125*sqrt(sat(k*5.))*(1.-.75*k*k*k);let e=vec3f(x-clamp(x,0.,L),max(abs(y)-w,0.),max(abs(q.z)-.006-.03*(1.-abs(y)/max(w,.01))*step(abs(y),w),0.));let dd=length(e)-.010;if(dd<d){d=dd;m=select(10.,0.,abs(y)<.010);}}return vec2f(d*.75,m);}
fn espada(p:vec3f)->vec2f{let w=.105-.05*sat((p.y-.75)/.45);let lam=max(cx2(vec2f(p.x,p.z*2.4+sign(p.z)*abs(p.x)*.55*0.),vec2f(w,.050)),max(-p.y-.45,p.y-1.25+abs(p.x)*1.6))*.40;var o=vec2f(lam,1.);o=un(o,vec2f(cx3(p-vec3f(0.,-.47,0.),vec3f(.36,.055,.075),.03),0.));o=un(o,vec2f(length(vec3f(max(abs(p.x)-.0,0.),max(abs(p.y+.76)-.23,0.),p.z))-.055,7.));return un(o,vec2f(length(p-vec3f(0.,-1.06,0.))-.085,0.));}
fn esfera(p:vec3f,r:f32)->f32{return length(p)-r;}
fn octa(p:vec3f,s:f32)->f32{let q=abs(p);return (q.x+q.y+q.z-s)*.57735;}
fn pedaco(p:vec3f,s:f32,sd:f32)->f32{let q=rz(ry(p,sd*5.),sd*9.);let a=abs(q);return max(cx3(q,vec3f(s),s*.12),(a.x+a.y+a.z-s*2.05)*.577);}
fn seta3(p:vec3f,R:f32,g:f32,le:f32,r:f32)->f32{let a=atan2(p.y,p.x)-g;let k=(fract(a/TAU+.5)-.5)*TAU;let kk=clamp(k,-le,le);let c=vec3f(R*uni(kk+g),0.);let q=p-c;let t0=length(q)-r;let u0=uni(le+g);let T=vec2f(-u0.y,u0.x);let h=p-vec3f(R*u0,0.);let x=dot(h.xy,T);let y=dot(h.xy,u0);let co=max(length(vec2f(y,h.z))-max(.42-x,0.)*.62*step(-.02,x)*1.,-x)*.75;return min(t0,max(co,x-.42));}
// tiro que cruza de A até B entre t0 e t1
fn tiro(q:vec2f,A:vec2f,B:vec2f,t0:f32,t1:f32,c:vec3f)->vec3f{if((gT<t0)||(gT>t1)){return vec3f(0.);}let d=B-A;let L=length(d);let U=d/L;let h=(gT-t0)/(t1-t0)*L;let e=q-A;let x=dot(e,U)-h;let y=dot(e,vec2f(-U.y,U.x));let k=sm(-.95,0.,x)*sm(.04,0.,x)*step(-h,x);return c*(ga(y,.075*(.4+.6*k))*1.2+cauda(y,.10)*.25)*k+BR*ga(y,.024)*k*1.4+(c*cauda(length(vec2f(x*.7,y)),.085)*.8+BR*ga(length(vec2f(x*.7,y)),.05));}
fn anel(l:f32,z:f32,r0:f32,r1:f32,w:f32)->f32{return abreAro(l*K,z,r0*K,r1*K,w);}
fn clar(v:vec2f,r:f32,c:vec3f)->vec3f{return sol(v*K,r*K,c,gT);}
fn golpe(v:vec2f,an:f32,L:f32,W:f32,t0:f32,d:f32,c:vec3f)->vec4f{return corte(v*K,an,L*K,W*K,.10,(gT-t0)/d,c);}
fn rachas(w:vec2f,k:f32,s:f32)->f32{let n=nv(w*.30+s);let n2=nv(w*.62+s*1.7);let g=pow(sat(1.-abs(n.g*2.-1.)*1.05),22.)+.6*pow(sat(1.-abs(n2.r*2.-1.)*1.05),18.);return g*sm(k*1.7,k*1.7-.55,length(w)+.25*(n.r-.5));}
fn fogoU(q:vec2f,x0:f32,ba:f32,W:f32,H:f32,sd:f32,a:vec3f,b:vec3f,c:vec3f)->vec4f{return chama(vec2f(q.x-x0,ba-q.y)*K,W*K,H*K,gT,sd,a,b,c);}
fn rosto0(w:vec2f,eq:f32,hi:f32,fl:f32)->vec4f{let b=abs(w)-vec2f(.70);let d=length(max(b,vec2f(0.)))+min(max(b.x,b.y),0.)-.14;let e=PX;let den=sm(e,-e,d);let hv=length(w-vec2f(0.,-.22))-.23;let cv=max(length((w-vec2f(0.,.62))*vec2f(.82,1.))-.42,w.y-.60);let ic=max(sm(e,-e,hv),sm(e,-e,cv));let cor=mix(vec3f(.40,.52,.86),vec3f(.95,.30,.30),eq);let lu=.75+.35*sm(.8,-.8,w.y+.3*w.x);
 var c=mix(vec3f(.050,.056,.10),vec3f(.095,.036,.050),eq)*(1.+.8*sm(.9,-.3,w.y))+cor*.10*exp(-dot(w,w)*1.6);c=mix(c,(vec3f(.24,.24,.31)+cor*.30)*lu,ic);let bd=sm(.040+e,.040-e,abs(d+.030));c=mix(c,cor*(.75+.35*hi)*lu*1.15,bd);return vec4f((c+vec3f(1.,.97,.92)*fl)*den,den);}
// partículas em px da prévia (retrato = 252 px, centro em 0,0)
fn gSobe(n:f32,a:vec3f,b:vec3f,t:f32,c:vec3f,W:f32)->P{let L=.7+.9*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.12)||(t0>2.0)){return nada();}let s=floor(p0)*3.;let h=h1(n+s)*2.-1.;let o=vec2f(sign(h)*(.40+.60*abs(h))*W+8.*sin(t*3.+n),150.-330.*q*(.45+.6*b.x));return traco(o,o+vec2f(0.,4.+9.*b.z),.7+1.7*b.z*b.z,c*sin(PI*q)*1.5);}
fn gCai(n:f32,a:vec3f,b:vec3f,t:f32,c:vec3f,W:f32)->P{let L=.6+.8*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.12)||(t0>2.0)){return nada();}let s=floor(p0)*3.;let h=h1(n+s)*2.-1.;let o=vec2f(sign(h)*(.40+.60*abs(h))*W,-150.+320.*q*(.45+.6*b.x));return traco(o,o-vec2f(0.,5.+13.*b.z),.7+1.6*b.z*b.z,c*sin(PI*q)*1.4);}
fn gSuga(n:f32,a:vec3f,b:vec3f,t:f32,c:vec3f,R:f32,gi:f32)->P{let L=.45+.55*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.12)||(t0>2.0)){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s)+gi*q*q;let r=R*(1.-q*q)*(.6+.5*b.x);let o=uni(g)*r;return traco(o,o+uni(g-.25*gi)*(4.+16.*q),.7+1.5*b.z*b.z,c*sin(PI*q)*1.5);}
fn gOrb(n:f32,a:vec3f,b:vec3f,t:f32,R:f32,c:vec3f,sp:f32)->P{let f=sm(.1,.5,t)*sm(2.5,2.1,t);let g=a.x*TAU+t*sp*(.7+.6*a.z);let r=R+26.*(b.x-.5);let o=vec2f(cos(g)*r,sin(g)*r*(.75+.25*b.y));return traco(o,o+vec2f(sin(g),-cos(g))*sign(sp)*(4.+9.*b.z),.7+1.4*b.z*b.z,c*f*(.4+.8*b.y));}
fn gRaio(j:u32,ch:u32,A:vec2f,B:vec2f,t:f32,c:vec3f,w:f32,f:f32)->P{let g=f32(ch);let u0=t*7.+g*.37;let s=g*41.+floor(u0)*7.7;let l=fract(u0);return raio(j%48u,A,B,s,.62,w,c*f*jan(0.,.10,.45,1.,l)*step(.22,h1(s+3.))*2.2);}
fn cair(n:f32,a:vec3f,b:vec3f,q:f32,O:vec2f,V:f32,c:vec3f,r:f32)->P{let D=.8+.6*a.y;if((q<0.)||(q>D)){return nada();}let g=n*2.4;let v=uni(g)*V*(.3+.8*b.x);let k=(1.-exp(-q*2.))/2.;let o=O+uni(g)*30.*b.y+v*k+vec2f(0.,330.*q*q);return placa(o,r*(.35+.9*b.z*b.z)*sm(D,D*.6,q),n+q*(a.x-.5)*14.,.75,c,10.,sm(D,D*.45,q),0.,0.);}
`;
const SB_B=/*wgsl*/`
fn estudio(r:vec3f)->vec3f{return vec3f(.035)+vec3f(.78,.88,1.)*(sm(-.05,.95,-r.y)*.42+ga(r.x+.45*r.y-.18,.15)*sm(-.3,.3,-r.y)*1.5+ga(r.x+.80,.12)*.8)+C2*sm(.15,1.,r.y)*.30;}
fn mater(m:f32,p:vec3f,n:vec3f,rd:vec3f)->vec4f{let L=vec3f(-.413,-.689,.597);let dif=sat(dot(n,L));let r=reflect(rd,n);let fa=sat(dot(n,-rd));let fr=pow(1.-fa,3.);let sp=pow(sat(dot(r,L)),42.);let e=estudio(r);let g=nv(p.xy*.21+p.z*.13);
 if(m<1.5){let c0=select(C2,C1,m<.5);let c=mix(c0,vec3f(.80,.82,.86),.20);return vec4f(c*(.045+.30*dif)*(.6+.8*g.a)+e*mix(c,vec3f(1.),.16)*(.50+.65*g.r)+vec3f(1.,.97,.90)*sp*1.5+c0*fr*.45,1.);}
 if(m<2.5){return vec4f(C1*(.035+.12*dif+fr*1.0)+e*.17*(.25+fr)+vec3f(1.)*sp*1.3+C2*ga(fract(p.x*.35+p.y*.25-gT*.55)-.5,.05)*.28,.10+.55*fr);}
 if(m<4.5){let c=select(C2,C1,m<3.5);return vec4f(c*(1.10+.35*dif)+BR*fa*fa*fa*.95+vec3f(1.)*sp*.6,1.);}
 if(m<5.5){let k=.35+.9*g.r+.5*(g.a-.5);return vec4f(vec3f(.20,.175,.165)*k*(.16+1.15*dif)+C1*(fr*.42+.02)+vec3f(1.)*sp*.10,1.);}
 if(m<6.5){let s2=pow(sat(dot(r,normalize(vec3f(.55,-.55,.6)))),70.);return vec4f(C1*(.10+.42*dif+.55*fr)+vec3f(1.,.93,.93)*(sp*1.7+s2*.7)+e*C1*.7,1.);}
 if(m<7.5){let c=vec3f(.155,.160,.185);return vec4f(c*(.10+.65*dif)*(.6+.8*g.a)+e*vec3f(.42,.44,.50)*(.5+.6*g.r)+vec3f(1.)*sp*1.0+C1*fr*.55,1.);}
 if(m<8.5){return vec4f(vec3f(.62,.58,.50)*(.10+.85*dif)*(.75+.5*g.r)+C1*(fr*.95+.05)+vec3f(1.)*sp*.25,1.);}
 if(m<9.5){return vec4f(vec3f(.003,.002,.006)+C1*pow(1.-fa,2.2)*1.7,1.);}
 if(m<10.5){return vec4f(mix(vec3f(.80,.86,.92),C1,.22)*(.20+.72*dif+.18*fa)+C1*fr*.9+vec3f(1.)*sp*.4,1.);}
 return vec4f(mix(C3,vec3f(1.),.15)*(.10+.75*dif)*(.7+.5*g.r)+C3*fr*.5+vec3f(1.)*sp*.35,1.);}
fn mp(p:vec3f)->vec2f{let s=max(esc(gT),.03);let r=mapa(p/s,gT);return vec2f(r.x*s,r.y);}
struct H3{c:vec4f,z:f32,g:f32};
fn cena(q:vec2f)->H3{let ro=vec3f(0.,0.,7.);let rd=normalize(vec3f(q,-7.));var s=4.55;var md=9.;var ms=s;var hit=false;for(var i=0;i<60;i++){let p=ro+rd*s;if(p.z<-2.4){break;}let d=mp(p).x;if(d<md){md=d;ms=s;}if(d<.0030){hit=true;break;}s+=max(d*.90,.004);}
 var o:H3;o.c=vec4f(0.);o.z=-9.;o.g=md;let co=select(sm(PX*1.3,0.,md),1.,hit);if(co<=0.){return o;}let p=ro+rd*ms;let e=vec2f(1.,-1.)*.0045;let n=normalize(e.xyy*mp(p+e.xyy).x+e.yyx*mp(p+e.yyx).x+e.yxy*mp(p+e.yxy).x+e.xxx*mp(p+e.xxx).x+vec3f(1e-6));let r=mp(p);var c=mater(r.y,p,n,rd);let oc=.55+.45*sat(mp(p+n*.12).x/.12);if((r.y<2.5)||(r.y>4.5)){c=vec4f(c.rgb*oc,c.a);}
 if(gX>0.){let v=nv(p.xy*.42+.17).r*.75+nv(p.xy*1.1).a*.25-.12;let k=gX*1.15-v;let m=sm(.03,-.03,k);c=vec4f(c.rgb*m*mix(1.,c.a,0.)+(C1+BR*.4)*ga(k,.05)*1.9,c.a*m);}
 o.c=vec4f(c.rgb*co,c.a*co);o.z=p.z;return o;}
fn inst(q:vec2f,t:f32,R:f32,eq:f32)->vec4f{let mx=max(abs(q.x),abs(q.y));if(mx>2.42){return vec4f(0.);}let bo=sm(2.42,1.75,length(q)*.92);gT=t;gE=elast((t-.10)*.95);gV=sm(.08,.32,t)*sm(2.72,2.25,t);gX=sat((t-2.08)/.60);PX=1.15/R;
 var o=vec4f(tras(q,t)*bo,0.);var h:H3;h.c=vec4f(0.);h.z=-9.;h.g=9.;if((mx<2.38)&&(t>.10)&&(t<2.75)){h=cena(q);}
 if(h.z<0.){o=por(o,h.c,1.);}
 let f=pose(t);var w=gira(q-f.xy,-f.z)/max(f.w,.05);w.x/=max(abs(giro(t)),.05);var s=rosto0(w,eq,gV,.65*puls(t,.12,9.)*step(.12,t));s=rosto(s,w,q,t);o=por(o,s,1.);
 if(h.z>=0.){o=por(o,h.c,1.);}o=por(o,pinta(q,t),1.);
 o=vec4f(o.rgb+(luz(q,t)+C1*cauda(max(h.g,0.),.055)*BRI*.52*gV*(1.-gX))*bo,o.a);return o;}
`;
function sta(id,o){const v=c=>`vec3f(${c.map(x=>x.toFixed(3)).join(",")})`,c=o.c,N=o.np||170,R=o.ruim?1:0,f=(n,a,r,d)=>`fn ${n}(${a})->${r}{${o[n]||d}}\n`;
return fxa({nome:id,dur:2.9,n:N*2,pesado:[.7,1.1,1.6],fumo:o.fumo,rocha:o.rocha,
clima:`return vec4f(C1*.085+vec3f(.018,.022,.045),.92);`,MEST:`return vec4f(0.,0.,select(.42,0.,i==${R?4:1}u),0.);`,
comum:`const C1=${v(c[0])};const C2=${v(c[1])};const C3=${v(c[2]||c[1])};const BRI=${(o.bri??.42).toFixed(2)};\n`+SB_A+(o.extra||"")+f("esc","t:f32","f32","return gE;")+f("pose","t:f32","vec4f","return vec4f(0.,0.,0.,1.);")+f("giro","t:f32","f32","return 1.;")+f("mapa","p:vec3f,t:f32","vec2f","return vec2f(9.,0.);")+f("tras","q:vec2f,t:f32","vec3f","return C1*ga(length(q),1.15)*.22*gV;")+f("luz","q:vec2f,t:f32","vec3f","return vec3f(0.);")+f("pinta","q:vec2f,t:f32","vec4f","return vec4f(0.);")+`fn rosto(s0:vec4f,w:vec2f,q:vec2f,t:f32)->vec4f{var s=s0;${o.rosto||""}return s;}\n`+SB_B,
campo:`let a=p-CB;if(max(abs(a.x),abs(a.y))<363.){return inst(a/150.,t,150.,${R}.);}let b=p-POS(${R?4:1}u);if(max(abs(b.x),abs(b.y))<106.){return inst(b/44.,t,44.,${R}.);}return vec4f(0.);`,
desenho:o.desenho||`if(k.x<10.5){let d=tri2(q,vec2f(0.,-1.),vec2f(.8,.5),vec2f(-.6,.6));let m=sm(.05,-.05,d);return vec4f((c*(.30+.6*sat(q.x-q.y))+BR*ga(d,.10)*.9)*m,m*.45)*k.y;}`,
parte:`let g=i<${N}u;let j=select(i-${N}u,i,g);let Q=grao(j,t);if(Q.cor.w<=.01){return nada();}let C=select(POS(${R?4:1}u),CB,g);let e=select(44./150.,1.,g);var ab=Q.ab;ab.x=ab.x*e+C.x;ab.y=ab.y*e+C.y;if(Q.k.x<1.5){ab.z=ab.z*e+C.x;ab.w=ab.w*e+C.y;}return P(ab,vec4f(Q.cor.rgb,max(Q.cor.w*e,select(.01,.42,Q.k.x<1.5))),Q.k);}
fn grao(i:u32,t:f32)->P{let n=f32(i);let a=h3(n*1.31+.7);let b=h3(n*2.73+5.);${o.grao||(R?"return gCai(n,a,b,t,mix(C1,C2,b.y),150.);":"return gSobe(n,a,b,t,mix(C1,C2,b.y),150.);")}`})}
const ST={},stat=(id,o)=>{ST[id]=o;FX["s_"+id]=()=>sta(id,o)};
/* ultimates com objetos 3D no palco inteiro: 1 unidade = 150 px, centro em (640,350) */
function u3d(o){const v=c=>`vec3f(${c.map(x=>x.toFixed(3)).join(",")})`,c=o.c;
return fxa(Object.assign({},o,{comum:`const C1=${v(c[0])};const C2=${v(c[1])};const C3=${v(c[2])};const BRI=0.;\n`+SB_A+`fn esc(t:f32)->f32{return 1.;}\n`+SB_B.slice(0,SB_B.indexOf("fn inst("))+`fn un3(p:vec2f)->vec2f{return (p-CB)/150.;}\n`+(o.comum.includes("fn mapa(")?"":"fn mapa(p:vec3f,t:f32)->vec2f{return vec2f(9.,0.);}\n")+o.comum}))}
/* Madara · Susano: Forma Completa!: a chama azul sobe, a coluna e as costelas crescem, os ombros se armam e tudo se fecha em volta de quem usou. só o efeito, sem rosto */
FX.mds=()=>{const A=.25,CO=.75,RI=1.30,OM=2.75,PR=3.35,EN=4.25,CH=5.0,GO=5.65,SO=6.7,FI=7.4;
return u3d({nome:"mds",dur:FI,n:3600,pesado:[2.2,3.6,5.2],c:[[.09,.22,1.0],[.46,.66,1.0],[.86,.93,1.0]],rocha:1,
camera:`let s=.35*jan(${CO},${CO+.3},${OM},${PR},t)+1.4*puls(t,${PR},3.)+1.5*puls(t,${CH},4.)+.7*puls(t,${GO},6.);return vec4f(sin(t*97.)*6.*s,cos(t*83.)*6.*s,.04*jan(${RI},${PR},${EN},${CH},t),640.);`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.4},t);return vec4f(vec3f(.045,.085,.34)*(1.+.8*puls(t,${PR},2.5)+.6*puls(t,${CH},3.)),.95*e);`,
onda:`let q=t-${PR};if(q>0.&&q<1.){return vec4f(640.,330.,q*1000.,1.4*exp(-q*2.8));}let r=t-${CH};if(r>0.&&r<.8){return vec4f(EU,r*900.,1.1*exp(-r*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e,.8*puls(t,${A},5.)+.9*puls(t,${CH},4.),1.,.02*jan(${A},${A+.3},${EN},${CH},t)*sin(t*40.));}return vec4f(0.,0.,1.-.6*e,0.);`,
comum:`
const AZ=C1;const CI=C2;const BC=C3;
fn en_(t:f32)->f32{let k=sat((t-${EN})/${(CH-EN).toFixed(2)});return k*k*(3.-2.*k);}
fn cen(t:f32)->vec3f{let k=en_(t);return vec3f(0.,mix(-.02,.10,k),mix(1.10,.62,k)*(1.+.05*puls(t,${PR},5.)+.10*puls(t,${CH},5.)));}
fn some(t:f32)->f32{return sm(${SO+.35},${SO-.35},t);}
// costelas: anéis achatados presos na coluna. x = distância, y = 0 osso, 1 armadura
var<private> hK:array<f32,7>;var<private> hP:array<f32,4>;var<private> hE:f32;var<private> hC:f32;var<private> hY:f32;var<private> hG:vec2f;var<private> hO:vec3f;
fn prep(t:f32){for(var i=0;i<7;i++){hK[i]=vem((t-${RI}-.13*(6.-f32(i)))/.70);}for(var i=0;i<4;i++){hP[i]=vem((t-${OM}-.09*f32(i))/.35);}hE=vem((t-${RI+.75})/.5);hC=vem((t-${OM})/.45);hY=1.95-3.55*vem((t-${CO})/.85);let g=.34*sin(t*.9-.6)*(1.-.4*en_(t));hG=vec2f(cos(g),sin(g));hO=cen(t);}
fn torax(q:vec3f,t:f32)->vec2f{var d=9.;var m=0.;let c0=hY;
 // coluna de vértebras
 {let y=clamp(round(q.y/.235),-7.,8.);let e=vec3f(q.x,q.y-y*.235,q.z+.52);let a=cx3(e,vec3f(.125,.085,.115),.045);let b=cx3(e-vec3f(0.,0.,-.13),vec3f(.035,.055,.10),.02);d=max(min(a,b),c0-q.y);}
 let g=abs(atan2(q.x,-(q.z+.02)));let fr=g/PI;let sg=sin(g);let ss=sm(.25,.9,fr);let r=.074*(1.-.15*fr);
 for(var i=0;i<7;i++){let f=f32(i);let yi=-1.02+.315*f;if((abs(q.y-yi)-.34)*.94-.13>d){continue;}let k=hK[i];if(k<=0.){continue;}let W=array<f32,7>(.86,1.12,1.27,1.33,1.27,1.08,.80)[i];let Z=.60;let s=vec2f(q.x/W,(q.z+.02)/Z);let l=length(s);let ax=abs(q.x)/W;let y=yi-.16*(1.-fr)*(1.-fr)+mix(.30,-.10,f/6.)*(ax-.35)*ss+.10*sg*(1.-f/9.);let e=(l-1.)*mix(Z,W,sat(ax));d=smin(d,max(length(vec2f(e,(q.y-y)*.94))-r,(g-PI*k-.02)*.55),.05);}
 // esterno
 {let k=hE;let e=q-vec3f(0.,-.52,.60);d=smin(d,cap(e,vec3f(0.,-.62*k,-.06),vec3f(0.,.52*k,0.),.085,.050)+select(9.,0.,k>.01),.09);}
 // clavículas e ombreiras em placas
 let k=hC;if(k>0.){let a=vec3f(abs(q.x),q.y,q.z);d=smin(d,cap(a,vec3f(.10,-1.20,.42),vec3f(1.22,-1.42,.10),.070,.085)+.8*(1.-k),.07);
  for(var i=0;i<4&&a.x>.62;i++){let f=f32(i);let kk=hP[i];let e=a-vec3f(1.50+.10*f,-1.20+.27*f-.9*(1.-kk),.0);var z=rz(e,-.42+.13*f);z.y+=.30*z.x*z.x+.26*z.z*z.z;let c=(length(z*vec3f(1.,3.1,1.05))-(.60-.035*f))*.36+select(9.,0.,kk>.01);if(c<d){d=c;m=1.;}}}
 return vec2f(d,m);}
fn osso(p:vec3f,t:f32)->vec2f{let c=hO;let v=(p-vec3f(c.xy,.0))/c.z;let q=vec3f(v.x*hG.x-v.z*hG.y,v.y,v.x*hG.y+v.z*hG.x);let r=torax(q,t);return vec2f(r.x*c.z,r.y);}
// atravessa o corpo translúcido: soma até 4 camadas
fn corpo(q:vec2f,t:f32)->vec4f{let ro=vec3f(0.,0.,7.);let rd=normalize(vec3f(q,-7.));prep(t);let c=hO;let cz=c.z;var s=7.-1.15*cz-.1;var acc=vec4f(0.);var n_=0;var hal=9.;for(var i=0;i<52;i++){let p=ro+rd*s;if((p.z<-1.05*cz)||(n_>3)){break;}let r=osso(p,t);hal=min(hal,r.x);if(r.x<.006){let e=vec2f(.006,0.);let n=normalize(vec3f(osso(p+e.xyy,t).x,osso(p+e.yxy,t).x,osso(p+e.yyx,t).x)-r.x+vec3f(1e-6));let fa=sat(abs(dot(n,rd)));let fr=pow(1.-fa,2.3);let lo=(p.xy-c.xy)/cz;let nn=nv(lo*.36+vec2f(t*.05,-t*.16)+p.z*.2);let li=ven(nn.g);let sp=pow(sat(dot(reflect(rd,n),vec3f(-.41,-.69,.60))),24.);let ar=r.y;
   let fu=sm(-.1,-.55,p.z/cz);let co=(AZ*(.30+.34*nn.r+.22*sat(-n.y))+CI*(.10+fr*1.10+li*.26)+BC*(pow(fr,2.2)*1.35+sp*.75))*(1.-.62*fu);let al=(.62+.36*fr)*(1.-.40*fu);acc=vec4f(acc.rgb+(1.-acc.a)*co*al,acc.a+(1.-acc.a)*al);n_++;s+=.17*cz;continue;}s+=max(r.x*.92,.013);}
 return vec4f(acc.rgb+(AZ*cauda(max(hal,0.),.06)*.20+CI*cauda(max(hal,0.),.016)*.16)*(1.-acc.a*.7),acc.a*.86);}
// silhueta do manto: tronco e ombros
fn manto(q:vec2f)->f32{let a=vec2f(abs(q.x),q.y);let t0=cx2(a-vec2f(0.,.35),vec2f(1.10-.22*sat(q.y*.6),1.25))-.30;let om=length((a-vec2f(1.42,-.82))*vec2f(1.,.92))-.80;let pe=cx2(a-vec2f(0.,-1.50),vec2f(.20,.35))-.12;return smin(smin(t0,om,.55),pe,.95);}
`,
campo:`PX=1./150.;gT=t;gX=0.;var o=vec4f(0.);let q=un3(p);let so=some(t);let c=cen(t);let w=(q-c.xy)/c.z;let k=en_(t);
 // chama azul em volta de quem usou
 {let f=sm(${A},${A+.35},t)*sm(${EN},${EN-.6},t);if(f>0.&&abs(p.x-640.)<230.){for(var i=0;i<3;i++){let fi=f32(i);let h=chama(vec2f(p.x-640.-(fi-1.)*46.,440.-p.y),92.,330.-60.*abs(fi-1.),t*1.05,fi*.37,AZ*.35,AZ*.80,CI*.62);o=vec4f(o.rgb+h.rgb*.72*f,max(o.a,h.a*.2*f));}}}
 // piso: selo e ondas da energia
 if(p.y>470.){let oP=o;let e=(p-vec2f(640.+c.x*150.,590.))*vec2f(1.,3.6);let l=length(e);let f=sm(${CO},${CO+.8},t)*so;let n=nv(p*vec2f(.0022,.008)+vec2f(t*.04,-t*.10));o=vec4f(o.rgb+(AZ*ga(l,320.*c.z)*.26+CI*ven(n.g)*ga(l,360.*c.z)*.20+CI*aro(l-250.*c.z,2.4)*.30*(.6+.5*sin(atan2(e.y,e.x)*6.+t*2.)))*f,o.a);o=mix(oP,o,sm(470.,470.+48.,p.y));}
 // fios de energia que giram enquanto o corpo se forma
 {let f=jan(${CO-.1},${CO+.3},${OM},${PR},t);if(f>0.&&abs(w.x)<2.6){for(var i=0;i<8;i++){let fi=f32(i);let h=h3(fi*4.3+1.);let y=1.9-3.9*fract(h.x+t*.42);let R=(1.15+.75*h.y)*(1.-.12*abs(y));let g=t*(3.2+1.6*h.z)+fi*.785;let e=vec2f(w.x/R,(w.y-y-.13*sin(w.x*4.+t*7.+fi))/.34);let l=length(e);let a=atan2(e.y,e.x);let ca=fract((a-g)/TAU);let kk=pow(ca,2.4);o=vec4f(o.rgb+f*kk*sin(PI*fract(h.x+t*.42))*(CI*ga((l-1.)*.34,.020)*1.1+BC*ga((l-1.)*.34,.008)*.9+AZ*cauda((l-1.)*.34,.05)*.25),o.a);}}}
 // manto translúcido com contorno elétrico
 {let g=sm(${RI+.3},${PR},t)*so;if(g>0.&&max(abs(w.x),abs(w.y))<3.1){let n=nv(w*.16+vec2f(t*.03,-t*.12));let n2=nv(w*.42+vec2f(-t*.10,-t*.34));let up=sm(1.6,-1.8,w.y);let d=manto(w)+.17*(n.r-.5)+.10*(n2.g-.5)*(.6+up)-.10*g;let tr=.055*(nr(w.y*8.+floor(t*14.)*3.7)+.6*nr(w.x*11.+floor(t*14.)*5.1));let li=d+tr;let de=sm(.05,-.18,d);
   let co=AZ*(.030+.085*n.r*n2.a)+AZ*ven(n2.g)*.13+CI*ven(n.g)*.05;o=por(o,vec4f(co*de,de*.80),g*mix(1.,.55,k));let ap=.55+.6*nr(t*3.);o=vec4f(o.rgb+g*(BC*ga(li,.011)*.95+CI*ga(li,.034)*1.0+AZ*cauda(li,.075)*.50+CI*ga(d+.20+.8*tr,.014)*.42*ap+CI*ga(d+.42-.9*tr,.012)*.26)*sm(1.95,1.5,w.y),o.a);
   // línguas que se soltam por cima
   if(d>0.&&d<.9){let l=nv(vec2f(w.x*.40+.25*n.r,w.y*.17+t*.55));let v=pow(sat(1.-d/.75),1.6)*l.r*l.r*1.5*up;o=vec4f(o.rgb+g*(AZ*v*.95+CI*sm(.45,.8,v)*.6),o.a);}}}
 // esqueleto 3D
 if(t>${CO}&&so>0.){let lim=vec2f(2.35,2.1)*1.0;if(abs(w.x)<lim.x&&abs(w.y)<lim.y&&manto(w)<.30){let b=corpo(q,t);o=por(o,b,so*mix(1.,.62,sm(${CH-.2},${CH+.4},t)));}}
 // nascimento, armadura completa e chegada no retrato
 {let a=t-${A};if(a>0.&&a<1.2){let v=p-EU;o=vec4f(o.rgb+sol(v,30.*exp(-a*4.),AZ,t)+abreAro(length(v),a/1.,30.,300.,2.6)*CI,o.a);}
  let b=t-${PR};if(b>0.&&b<1.4){let v=p-vec2f(640.,330.);let l=length(v);o=vec4f(o.rgb+AZ*ga(l,260.)*exp(-b*4.)*1.1+CI*ga(l,90.)*exp(-b*8.)+abreAro(l,b/1.1,120.,760.,3.6)*CI*1.1+abreAro(length(v*vec2f(1.,2.8)),(b-.08)/1.1,100.,640.,2.6)*AZ,o.a);}
  let e=t-${CH};if(e>0.){let v=p-EU;let l=length(v);o=vec4f(o.rgb+(sol(v,34.*exp(-e*5.),AZ,t)+abreAro(l,e/.9,60.,430.,3.4)*CI+abreAro(l,(e-.1)/.9,50.,320.,2.2)*AZ),o.a);}}
 return o;`,
frente:`PX=1./44.;var o=vec4f(0.);{let v=p-EU;if(false){let r=rosto0(v/44.,0.,1.,.7*puls(t,${CH},4.));o=por(o,vec4f(mix(r.rgb,AZ*r.a,.14),r.a),sm(${CH-.15},${CH+.25},t));}}
 // o golpe que viria no personagem para no corpo de energia
 {let q=t-${GO};let H=vec2f(752.,330.);if(q>-.28&&q<0.){let x=mix(1500.,H.x,(q+.28)/.28);let e=p-vec2f(x,mix(300.,H.y,(q+.28)/.28));o=vec4f(o.rgb+vec3f(1.,.22,.14)*(ga(e.y,6.)*sm(260.,0.,e.x)*step(0.,e.x)*1.2+cauda(length(e*vec2f(.6,1.)),13.)*.9)+BR*(ga(e.y,2.2)*sm(190.,0.,e.x)*step(0.,e.x)+ga(length(e),7.)*1.4),o.a);}
  if(q>0.&&q<1.1){let v=p-H;let l=length(v);let n=nv(v*.004+t*.2);o=vec4f(o.rgb+sol(v,26.*exp(-q*8.),CI,t)+(abreAro(l,q/.7,10.,170.,2.8)+abreAro(l,(q-.09)/.7,8.,120.,2.))*CI*1.1+CI*ven(n.g)*ga(l,90.)*exp(-q*4.)*.8,o.a);}}
 return o;`,
parte:`let so=some(t);let c=cen(t);let C=CB+c.xy*150.;let S=c.z*150.;
 // relâmpagos: em volta do contorno
 if(i<480u){let ch=i/48u;let id=i%48u;let g=f32(ch);let l=fract(t*5.2+g*.37);let s=g*41.+floor(t*5.2+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.12,.45,1.,l);let f=sm(${RI},${OM},t)*so*step(.42,m.z);let sd=select(-1.,1.,m.x>.5);let y=-1.7+3.1*m.y;let x=sd*(1.45+.55*sm(-.2,-1.1,y)*step(-1.9,y));return raio(id,C+vec2f(x,y)*S,C+vec2f(x+sd*(.10+.25*m.z),y+.35+.45*m.x)*S,s,.9,1.5,mix(CI,BC,.3)*f*ci*1.7);}
 // faíscas que sobem do chão
 if(i<800u){let L=1.1+1.3*a.z;let p0=(t+a.x*6.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if((t0<${CO-.2})||(t0>${SO-.6})){return nada();}let cc=cen(t0);let x=640.+cc.x*150.+(h1(n+s)-.5)*560.*cc.z;let o=vec2f(x+22.*sin(q*6.+n),600.-(330.+260.*b.x)*q);return traco(o,o+vec2f(4.*cos(q*6.+n),9.+17.*b.z),.6+1.6*b.z*b.z,mix(AZ,CI,b.y)*sin(PI*q)*1.7*step(.62,h1(n*7.)));}
 // energia puxada para os ossos
 if(i<2100u){let L=.7+.6*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if((t0<${CO})||(t0>${OM+.2})){return nada();}let g=TAU*h1(n+s)+1.6*q*q;let r=(1.-q*q)*(330.+190.*b.x)+30.;let o=C+uni(g)*r*vec2f(1.,.85);return traco(o,o+uni(g-.5)*(6.+18.*q),.6+1.4*b.z*b.z,mix(AZ,BC,b.y*.8)*sin(PI*q)*1.5*step(.68,h1(n*5.)));}
 if(i<2700u){if(h1(n*3.)<.62){return nada();}return fagulha(n,a,b,t-${PR}-.03*a.x,vec2f(640.,330.)+uni(n*2.4)*250.,900.,60.,1.4,mix(AZ,BC,b.z));}
 if(i<3000u){return fagulha(n,a,b,t-${CH}-.02*a.x,EU+uni(n*2.4)*95.,560.,70.,.9,mix(AZ,BC,b.z)*step(.5,h1(n*3.)));}
 if(i<3200u){return fagulha(n,a,b,t-${GO},vec2f(752.,330.),520.,140.,.8,mix(vec3f(1.,.35,.2),CI,step(.35,b.z)));}
 // pedras que se erguem
 if(i<3240u){let q=sm(${CO+.2}+.8*a.x,${PR},t);let f=1.-sm(${EN},${CH},t);if(q<=0.||f<=0.){return nada();}let x=640.+(a.y-.5)*900.;return placa(vec2f(x+8.*sin(t*2.+n),600.+30.*a.z-(70.+240.*b.y)*q+ (1.-f)*(1.-f)*300.),(5.+20.*b.z*b.z),n+t*(a.z-.5)*2.,.72+.4*a.z,vec3f(.10,.11,.19),2.,sm(0.,.1,q)*f,n,.0);}
 return poeira(n,a,b,t,mix(AZ,CI,b.y),sm(.2,.8,t)*so*.9);`})};

/* Minato · Hiraishin: Rasengan Relâmpago!: três kunais cravam nos inimigos, o clarão amarelo salta de uma para a outra e o Rasengan é cravado no chão */
FX.mnr=()=>{const LA=.30,VO=1.30,SA=1.45,FO=2.05,DE=3.10,IM=3.42,EX=4.05,VT=4.75,SO=5.9,FI=6.7;
return u3d({nome:"mnr",dur:FI,n:4300,pesado:[1.7,2.8,3.7],c:[[.10,.42,1.0],[.50,.84,1.0],[.20,.22,.25]],rocha:1,fumo:1,
camera:`let s=.9*puls(t,${SA},6.)+.9*puls(t,${SA+.20},6.)+.9*puls(t,${SA+.40},6.)+1.9*jan(${IM},${IM+.05},${EX},${EX+.2},t)+2.6*puls(t,${EX},2.8);return vec4f(sin(t*97.)*6.5*s,cos(t*83.)*7.*s,.05*jan(${FO},${DE},${EX+.3},${EX+1.2},t),1000.);`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.4},t);return vec4f(mix(vec3f(.045,.090,.17),vec3f(.035,.24,.23),sm(${IM-.1},${IM+.1},t))*(1.+.9*puls(t,${IM},2.)+.6*puls(t,${EX},2.5)),.95*e);`,
onda:`let q=t-${IM};let r=t-${EX};if(r>0.&&r<1.1){return vec4f(GO,r*1050.,1.8*exp(-r*2.5));}if(q>0.&&q<.63){return vec4f(GO,q*900.,1.0*exp(-q*3.));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){let v=sm(${VO-.02},${VO+.06},t)*sm(${VT+.04},${VT-.02},t);return vec4f(e,.8*puls(t,.2,5.)+1.2*jan(${VO-.1},${VO},${VO+.02},${VO+.1},t)+1.2*puls(t,${VT},5.),1.-.96*v,0.);}if(i>2u){let T=TK(i-3u);let f=puls(t,T,6.)+1.3*puls(t,TS(i-3u),7.)+puls(t,${EX},3.);return vec4f(.4*e*step(T,t),.8*f,1.,.10*f+.05*jan(${IM},${IM+.1},${EX},${EX+.1},t)*sin(t*60.));}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const AZ=C1;const CI=C2;const BC=vec3f(.90,.97,1.);const AM=vec3f(1.,.76,.14);const AC=vec3f(1.,.95,.62);const VD=vec3f(.03,.78,.62);const VC=vec3f(.42,1.,.86);const GO=vec2f(1060.,572.);const PISO=572.;
fn TK(j:u32)->f32{return ${LA+.36}+.13*f32((j+2u)%3u);}
fn OR(j:u32)->u32{return array<u32,3>(0u,2u,1u)[j];}
fn TS(j:u32)->f32{return ${SA}+.20*f32(OR(j));}
fn AL(j:u32)->vec2f{return POS(3u+j)+vec2f(-62.,-4.);}
fn some(t:f32)->f32{return sm(${SO+.3},${SO-.4},t);}
// posição e giro da kunai j
fn KU(j:u32,t:f32)->vec4f{let T=TK(j);let k=sat((t-T+.36)/.36);let A=EU+vec2f(40.,-10.);let B=AL(j);let p1=mix(A,B,k)+vec2f(0.,-sin(PI*k)*(26.+30.*f32(j%2u)));let d=normalize(B-A+vec2f(0.,-cos(PI*k)*PI*(26.+30.*f32(j%2u))));return vec4f(p1,atan2(d.y,d.x),step(.001,k)*sm(TS(j)+.16,TS(j)+.02,t));}
fn mapa(p:vec3f,t:f32)->vec2f{var o=vec2f(9.,0.);for(var j=0u;j<3u;j++){let k=KU(j,t);if(k.w<=.01){continue;}let c=(k.xy-CB)/150.;let tr=.10*exp(-max(t-TK(j),0.)*9.)*sin(t*90.)*step(TK(j),t);var q=rz(p-vec3f(c,.10),-k.z+tr)/1.28;q=rx(q,select(t*16.,.55,t>TK(j)));
 // cabo enfaixado, argola e três pontas
 var d=max(length(q.yz)-.040-.006*sin(q.x*110.+atan2(q.z,q.y)*2.),abs(q.x+.20)-.14)*.7;var m=8.;let ar=tor(q-vec3f(-.40,0.,0.),.052,.016);if(ar<d){d=ar;m=7.;}let gu=cx3(q-vec3f(-.055,0.,0.),vec3f(.022,.060,.045),.01);if(gu<d){d=gu;m=7.;}
 let a=abs(q.y);let me=max(a+q.x*.30-.112+0.,-q.x-.04);let ce=max(a*1.0-.105*sat((.46-q.x)/.36),max(-q.x-.04,q.x-.46));let e=vec2f(q.x-.02,a-.03);let lat=max(max(abs(dot(e,normalize(vec2f(-.72,.70)))+.02)-.045*sat(1.15-length(e)/.26),length(e)-.27),-e.x*.2-.01);let b=max(min(ce,lat),abs(q.z)*1.0-.030*sat(1.-a*3.))*.62;if(b<d){d=b;m=7.;}o=un(o,vec2f(d*1.28,m));}return o;}
// esfera giratória: miolo branco, fios em espiral e casca de luz
fn rasen(v:vec2f,R:f32,t:f32)->vec4f{let l=length(v)/R;if(l>5.){return vec4f(0.);}let z=sqrt(max(1.-l*l,0.));var c=vec3f(0.);if(l<1.02){let e=v/R/(.60+.55*z);let n=nv(gira(e,t*5.)*.30);let n2=nv(gira(e,-t*7.)*.55+n.rg*.1);c=mix(AZ*.42,mix(AZ,CI,.45),n.r*.7+.3*n2.a)*(.55+.55*z);
  for(var i=0;i<8;i++){let f=f32(i);let h=h3(f*3.7+1.);let ax=gira(v/R,f*.785+t*(2.2+2.*h.x)*select(-1.,1.,h.z>.5));let s=.18+.72*h.y;let w=length(vec2f(ax.x,ax.y/s))-.93+.06*h.x;let an=atan2(ax.y/s,ax.x);let ca=pow(fract((an-t*(11.+7.*h.z)+f)/TAU),1.8);c+=(CI*ga(w,.050)*.75+BC*ga(w,.018)*1.0)*ca;}
  c=mix(c,vec3f(1.25,1.45,1.6),sat(ga(l,.30)*1.05));c+=CI*pow(sat(1.-z),2.5)*1.2+BC*ga(l-.97,.035)*.8;}
 let m=sm(1.02,.98,l);let fo=max(l-1.,0.);let a=atan2(v.y,v.x);let li=nv(uni(a+t*1.6)*.5+vec2f(fo*.22-t*.6,0.));var h=(CI*ga(fo,.10)*.9+AZ*cauda(fo,.42)*.55)*(1.-m);h+=(AZ*.55+CI*.45)*(ga(fract(fo*2.6-t*1.7)-.5,.13)*.75*(.35+.9*li.r))*sm(1.75,.15,fo)*(1.-m);return vec4f(c*m+h,m);}
fn rP(t:f32)->vec2f{let k=sat((t-${DE})/${(IM-DE).toFixed(2)});let k2=k*k;return mix(vec2f(985.,150.),GO+vec2f(0.,-26.),k2)+vec2f(-70.*sin(PI*k2),0.)+vec2f(3.*sin(t*31.),3.*cos(t*27.))*(1.-k);}
fn rR(t:f32)->f32{let g=vem((t-${FO})/.75);return (66.*g+4.*sin(t*22.)*g*step(t,${IM})+30.*sm(${IM},${EX},t))*step(t,${EX});}
`,
campo:`PX=1./150.;gT=t;gX=0.;var o=vec4f(0.);let so=some(t);
 // rastro das kunais
 for(var j=0u;j<3u;j++){let T=TK(j);if(t>T-.36&&t<T+.16){let B=min(t,T);for(var i=1;i<9;i++){let k=KU(j,B-.018*f32(i));let d=p-k.xy;o=vec4f(o.rgb+(AM*ga(length(d),13.-f32(i))*.30+AC*ga(length(d),4.)*.35)*(1.-f32(i)*.11)*sm(T+.16,T,t)*k.w,o.a);}}
  // marca amarela onde cravou
  let q=t-T;if(q>0.&&t<TS(j)+.5){let v=p-AL(j);let l=length(v);if(l<150.){let f=sm(0.,.16,q)*sm(TS(j)+.45,TS(j)+.05,t);let e=v/54.;let r=length(e);let a=atan2(e.y,e.x)+t*1.5;let s1=abs(fract(a/TAU*3.)-.5)*TAU/3.*r;o=vec4f(o.rgb+f*(AM*(ga(r-1.,.035)*1.0+ga(r-.80,.018)*.7+ga(s1,.05)*sm(.95,.78,r)*sm(.25,.45,r)*.7+ga(fract(a/TAU*12.)-.5,.10)*ga(r-.90,.05)*.9)+AM*cauda(r-1.,.18)*.20)+sol(v,15.*exp(-q*8.),AM,t),o.a);}}}
 // clarões: some, salta entre os inimigos e volta
 {let q=t-${VO};if(q>-.14&&q<.7){let v=p-EU;let l=length(v);o=vec4f(o.rgb+sol(v,46.*sm(-.14,0.,q)*exp(-max(q,0.)*9.),AM,t)+AM*ga(v.x,5.+20.*exp(-max(q,0.)*12.))*ga(v.y,240.)*exp(-max(q,0.)*8.)*sm(-.06,0.,q)*1.3+abreAro(l,q/.6,20.,190.,2.4)*AM,o.a);}
  let r=t-${VT};if(r>0.&&r<1.){let v=p-EU;let l=length(v);o=vec4f(o.rgb+sol(v,46.*exp(-r*7.),AM,t)+AM*ga(v.x,18.*exp(-r*9.)+2.)*ga(v.y,240.)*exp(-r*7.)*1.2+abreAro(l,r/.7,40.,150.,2.6)*AM+abreAro(l,(r-.08)/.8,40.,110.,2.)*CI,o.a);}
  if(r>0.){let v=p-EU;let l=length(v);o=vec4f(o.rgb+CI*(ga(l-66.,1.8)*.8+cauda(l-66.,9.)*.22)*sm(.1,.4,r)*so,o.a);}
  for(var j=0u;j<3u;j++){let s=t-TS(j);if(s>-.04&&s<.8){let v=p-POS(3u+j);let l=length(v);if(l<420.){o=vec4f(o.rgb+(sol(v,40.*exp(-max(s,0.)*8.),AM,t)*step(0.,s)+abreAro(l,s/.6,24.,170.,2.6)*AC),o.a);let g=corte(v,-.55+1.05*f32(j%2u)*1.0,190.,8.5,.10,s/.6,AM);o=por(o,g,1.);}}}}
 if(t>${FO-.05}&&(p.x>480.||t>${IM-.02})){
  let C=rP(t);let R=rR(t);
  // feixe de luz verde-água que sobe do impacto
  {let q=t-${IM};if(q>0.&&q<2.6){let v=p-GO;let f=jan(0.,.06,${(EX-IM+.25).toFixed(2)},1.9,q)*mix(.12,1.,sm(150.,720.,p.x));let a=atan2(v.x,-v.y+30.);let l=length(v);let n=nv(vec2f(a*.62+.02*sin(t*3.),l*.00035-t*.55));let n2=nv(vec2f(a*1.7,l*.0006-t*.9));let up=sm(20.,-40.,v.y);let r1=pow(sat(1.-abs(n.g-.5)*2.4),2.2);let r2=pow(sat(1.-abs(n2.r-.5)*2.6),4.);let ab=ga(a,1.02);o=vec4f(o.rgb+f*up*ab*sm(900.,120.,l)*(VD*(.13+1.05*r1)+VC*r2*.80+BC*ga(l,150.)*.9),o.a);let e=vec2f(v.x,v.y*3.5);let le=length(e);o=vec4f(o.rgb+f*(VC*ga(le,170.)*.75+VD*ga(le,420.)*.45),o.a);}}
  // rachaduras no piso
  if(p.y>PISO-40.){let oP=o;let q=t-${IM};let r=racha(p,GO,q,460.);let f=sm(${SO+.2},${SO-1.},t);o=vec4f(o.rgb*(1.-.0*f)+(VD*r.x*1.0+VC*r.x*r.x*.35)*f*(.6+.6*exp(-max(t-${EX},0.)*1.5)),o.a);o=mix(oP,o,sm(PISO-40.,PISO-40.+48.,p.y));}
  // pontas de pedra que explodem para cima
  {let q=t-${IM};if(q>0.&&t<${SO+.3}){for(var i=0;i<13;i++){let f=f32(i);let h=h3(f*5.7+3.);let s=(f-6.)/6.;let k=vem((q-.05-.10*abs(s))/.24)*sm(${SO+.3},${SO-.5},t);if(k<=0.){continue;}let b=vec2f(GO.x+s*285.+24.*(h.x-.5),PISO+16.-20.*(1.-abs(s))+34.*(h.z-.4));let H=(62.+110.*h.y)*(1.05-.45*abs(s))*k;let w=20.+22.*h.z;let e=gira(p-b,-s*.72-.25*(h.x-.5));let y=-e.y/H;if(y<-.12||y>1.02||abs(e.x)>w*1.2){continue;}let lar=w*(1.-pow(sat(y),1.25))*(1.+.18*(ns(vec2f(y*9.+f*7.,f))-.5));let d=abs(e.x+w*.16*sin(y*5.+f))-lar;let m=sm(1.3,-1.3,d)*sm(-.12,.02,y);if(m<=0.){continue;}let lado=sm(-3.,3.,e.x+w*.10+w*.35*(ns(vec2f(y*6.,f*3.+9.))-.5));let tx=textureSampleLevel(rocha,sr,e*.0050+h.xy,0.).rgb;let gg=dot(tx,vec3f(.4));let cor=vec3f(.090,.125,.115)*(.25+2.1*gg)*mix(1.25,.42,lado)+VD*(.30*sm(.55,0.,y)*(.5+gg)+.34*ga(d+2.,2.4))+VC*ga(d+1.2,1.5)*.40*exp(-q*.8);o=por(o,vec4f(cor*m,m),1.);}}}
  // Rasengan
  if(R>2.){
   // fumaça de energia sendo puxada, e rastro da descida
   {let f=sm(${FO},${FO+.4},t)*sm(${IM+.1},${IM-.1},t);if(f>0.){for(var i=0;i<5;i++){let fi=f32(i);let h=h3(fi*3.1+2.);let v=gira(p-C,-(-2.3+1.05*fi)-.9*sin(t*.6+fi));let x=v.x;if(x<R*.9||x>520.){continue;}let w=(6.+.060*x)*(.7+.6*h.x);let y=v.y-34.*sin(x*.010-t*4.5+fi*2.)*sat(x/160.);let n=nv(vec2f(x*.0016+t*1.1,y*.010+fi*.3));o=vec4f(o.rgb+f*(AZ*.55+CI*.45)*ga(y,w)*(.12+.75*n.r*n.r)*sm(520.,120.,x)*sm(R*.9,R*1.5,x),o.a);}}
    let d=t-${DE};if(d>0.&&t<${IM+.12}){for(var i=1;i<12;i++){let fi=f32(i);let c=rP(t-.014*fi);o=vec4f(o.rgb+(AZ*.7+CI*.5)*ga(length(p-c),R*(1.05-.07*fi))*.20*sm(0.,.06,d-.014*fi),o.a);}}}
   let s=rasen(p-C,R,t);o=por(o,s,1.);
   // espiral que perfura o chão
   {let q=t-${IM};if(q>0.){let e=(p-GO+vec2f(0.,6.))*vec2f(1.,3.2);let l=length(e);let a=atan2(e.y,e.x);let g=fract((a+log(max(l,8.))*3.1-t*13.)/TAU*3.);let k=pow(g,2.2)*sm(330.,120.,l)*sm(R*.8,R*1.4,l)*jan(0.,.08,${(EX-IM-.05).toFixed(2)},${(EX-IM+.10).toFixed(2)},q);o=vec4f(o.rgb+(CI*.85+VC*.35)*k,o.a);}}}
  // estouro final
  {let q=t-${EX};if(q>0.&&q<2.2){let b=GO-vec2f(0.,46.);let v=p-b;let l=length(v);let a=atan2(v.y,v.x);let n=nv(uni(a+q*.7)*.18+vec2f(l*.0009-q*.35,q*.08));let n2=nv(uni(a-q*.9)*.46+vec2f(l*.0018-q*.6,0.));let D=330.*(1.-exp(-q*5.));let d=l-D*(.80+.34*n.r);let f=jan(0.,.03,.14,.95,q);o=vec4f(o.rgb+f*(BC*ga(l,D*.55+20.)*exp(-q*7.)*1.35+CI*(ga(d,10.)*1.0+ga(d,40.)*.65)+AZ*sm(8.,-150.,d)*(.18+.9*ven(n2.g))+VD*cauda(max(d,0.),70.)*.5),max(o.a,f*sm(6.,-60.,d)*.28));
    for(var i=0;i<3;i++){let z=(q-.09*f32(i))/1.05;let e=gira(v,.30*(f32(i)-1.))*vec2f(1.,select(1.,3.1,i>0));o=vec4f(o.rgb+abreAro(length(e),z,110.,720.,3.4-.5*f32(i))*mix(CI,VC,.45*f32(i)),o.a);}}}
 }
 // kunais em 3D
 if(t<${SA+.6}&&t>${LA-.02}&&abs(p.y-335.)<250.){var perto=false;for(var j=0u;j<3u;j++){let k=KU(j,t);let d=abs(p-k.xy);if(k.w>.01&&max(d.x,d.y)<105.){perto=true;}}if(perto){let c=cena(un3(p));o=por(o,c.c,1.);}}
 return o;`,
parte:`let so=some(t);
 // relâmpago amarelo: a rota do teletransporte
 if(i<144u){let j=i/48u;let T=${SA}+.20*f32(j);let q=t-T;let A=select(POS(3u+OR(max(j,1u)-1u)),EU,j==0u);let B=POS(3u+OR(j));let f=sm(-.05,0.,q)*exp(-max(q,0.)*6.5);return raio(i%48u,A,B,floor(t*26.)*3.7+f32(j)*19.,.24,5.2,mix(AM,AC,.4)*f*2.6*step(.02,f));}
 // descargas azuis do Rasengan e verdes do impacto
 if(i<576u){let ch=(i-144u)/48u;let id=(i-144u)%48u;let g=f32(ch);let l=fract(t*6.4+g*.37);let s=g*41.+floor(t*6.4+g*.37)*7.7;let m=h3(s+3.);let ci=jan(0.,.10,.45,1.,l);let C=rP(t);let R=rR(t);if(t<${IM}){let f=sm(${FO+.4},${FO+.9},t)*step(.30,m.z);return raio(id,C+uni(TAU*m.x)*R*.95,C+uni(TAU*m.x+.9*(m.y-.5))*R*(1.5+1.1*m.z),s,.85,1.7,mix(AZ,CI,.7)*f*ci*2.3);}
  let f=sm(0.,.05,t-${IM})*sm(${EX+.9},${EX+.1},t);let an=-PI*(.08+.84*m.x);return raio(id,GO+uni(an)*40.,GO+uni(an)*(190.+330.*m.y),s,.75,2.8,mix(VC,CI,step(.5,m.z))*f*ci*2.5);}
 // vento sugado para a esfera
 if(i<1300u){let L=.35+.45*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if((t0<${FO-.1})||(t>${IM})){return nada();}let g=TAU*h1(n+s)+3.1*q*q;if(h1(n*5.)<.66){return nada();}let r=rR(t)*1.12+(1.-q)*(1.-q)*(120.+170.*b.x);let o=rP(t)+uni(g)*r;return traco(o,o+uni(g-1.15)*(6.+18.*q),.5+1.1*b.z*b.z,mix(AZ,CI,b.y)*sin(PI*q)*1.25);}
 // faíscas das kunais e dos clarões
 if(i<1540u){let j=i%3u;return fagulha(n,a,b,t-TK(j),AL(j)+vec2f(24.,0.),340.,220.,.7,mix(AM,AC,b.z));}
 if(i<2020u){let j=i%3u;return fagulha(n,a,b,t-TS(j),POS(3u+j),640.,150.,.9,mix(AM,AC,b.z));}
 if(i<2160u){return fagulha(n,a,b,t-select(${VO},${VT},i%2u==1u),EU,480.,60.,.8,mix(AM,AC,b.z));}
 // perfuração: lascas de luz cuspidas do chão
 if(i<2900u){let L=.45+.5*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if((t0<${IM})||(t0>${EX+.1})){return nada();}let an=-PI*(.06+.88*h1(n+s));let v=uni(an)*(330.+520.*b.x);let tt=q*L;let o=GO+v*tt+vec2f(0.,560.*tt*tt);return traco(o,o-(v+vec2f(0.,1120.*tt))*.030,.7+1.7*b.z*b.z,mix(VC,BC,b.y)*(1.-q)*1.9);}
 // fumaça, pedras e estouro
 if(i<2970u){let q=t-${IM}-.75*a.x;return vapor(a,b,q,1.5,GO+vec2f((b.y-.5)*330.,10.),vec2f(260.,130.),66.,vec3f(.16,.26,.25),.42,.0);}
 if(i<3060u){let q=t-select(${IM},${EX},i%2u==1u)-.05*a.x;if(q<0.){return nada();}let an=(a.y-.5)*2.7;let v=vec2f(sin(an)*(200.+560.*b.x),-cos(an)*(330.+560.*b.y));let k=(1.-exp(-q*1.3))/1.3;let o=GO+vec2f(220.*(a.x-.5),-10.)+v*k+vec2f(0.,430.*q*q);if(o.y>715.){return nada();}return placa(o,(5.+32.*b.z*b.z*b.z)*sm(2.4,1.8,q),n+q*(a.z-.5)*9.,.72+.4*a.z,vec3f(.13,.17,.16),2.,1.,n,.0);}
 if(i<3900u){return fagulha(n,a,b,t-${EX}-.04*a.x,GO-vec2f(0.,40.),1050.,260.,1.5,mix(mix(CI,BC,b.z),VC,step(.6,a.y)));}
 if(h1(n*9.)<.45){return nada();}return poeira(n,a,b,t,mix(mix(AZ,CI,b.y),VC,sm(${IM},${IM+.4},t)*step(.4,a.y)),sm(.1,.7,t)*so*.9);`})};
/* Kyoko · Hora de Pagar!: a joia racha, a lança gigante atravessa o palco em chamas, a grade de lanças prende os inimigos e tudo explode. as correntes vermelhas ficam (a hemorragia não sai mais) */
FX.kyu=()=>{const GE=.25,QB=1.50,LN=1.62,DA=2.45,IM=2.90,GR=3.02,EX=3.80,CR=4.85,SO=6.6,FI=7.3;
return u3d({nome:"kyu",dur:FI,n:3700,pesado:[.9,2.7,3.9],c:[[1.0,.045,.075],[1.0,.66,.20],[.93,.93,.98]],rocha:1,fumo:1,
camera:`let s=1.1*puls(t,${QB},5.)+1.0*jan(${DA},${DA+.15},${IM-.05},${IM},t)+2.2*puls(t,${IM},5.)+.8*puls(t,${GR+.15},5.)+2.8*puls(t,${EX},2.6);return vec4f(sin(t*97.)*6.5*s,cos(t*83.)*7.*s,.05*jan(${GE},${QB-.1},${QB},${QB+.4},t)+.05*jan(${DA},${IM},${EX+.4},${EX+1.2},t),mix(640.,1000.,sm(${QB},${QB+.3},t)));`,
clima:`let e=sm(.05,.5,t)*sm(${SO+.5},${SO-.4},t);return vec4f(mix(vec3f(.20,.028,.06),vec3f(.15,.05,.20),jan(${DA},${IM},${EX},${EX+.8},t))*(1.+.8*puls(t,${QB},3.)+1.0*puls(t,${EX},2.)),.95*e);`,
onda:`let r=t-${EX};if(r>0.&&r<1.1){return vec4f(CE,r*1050.,1.9*exp(-r*2.4));}let q=t-${QB};if(q>0.&&q<.7){return vec4f(640.,335.,q*900.,.8*exp(-q*3.5));}return vec4f(0.);`,
MEST:`let e=sm(.1,.5,t)*sm(${SO+.3},${SO-.3},t);if(i==1u){return vec4f(e,.6*puls(t,.2,5.)+.8*puls(t,${DA},5.),1.,0.);}if(i>2u){let f=puls(t,${IM},5.)+1.3*puls(t,${EX},2.6)+.7*puls(t,TC(i-3u),5.);return vec4f(.5*e*step(${IM},t),f,1.,.10*f+.04*jan(${GR},${GR+.1},${EX},${EX+.1},t)*sin(t*70.));}return vec4f(0.,0.,1.-.55*e,0.);`,
comum:`
const VM=C1;const OU=C2;const MG=vec3f(1.,.13,.86);const VI=vec3f(.24,.10,1.);const LV=vec3f(.60,.56,1.);const BC=vec3f(1.,.97,.95);const CE=vec2f(1075.,362.);const JO=vec2f(640.,335.);
fn TC(j:u32)->f32{return ${CR}+.13*f32(j);}
fn some(t:f32)->f32{return sm(${SO+.3},${SO-.4},t);}
// ponta da lança: recua, dispara e crava
fn PT(t:f32)->f32{let r=sm(${LN+.35},${DA},t);let k=sat((t-${DA})/${(IM-DA).toFixed(2)});return 640.-95.*r+k*k*(3.-2.*k)*595.+16.*puls(t,${IM},9.)*sin(t*80.);}
fn PY(t:f32)->f32{return 352.+8.*sin(t*2.1)*sm(${DA},${LN},t);}
fn joia(p:vec3f,t:f32)->vec2f{let k=vem((t-${GE})/.55);if(k<=.01){return vec2f(9.,0.);}let s=1.42*k*(1.+.05*sin(t*6.)*sm(.6,1.,t)+.10*puls(t,${QB-.35},6.));var q=(p-vec3f((JO-CB)/150.,0.))/s;q=ry(q,1.9*exp(-(t-${GE})*2.6)*3.+.35*sin(t*1.7));q=q+vec3f(.03,.02,0.)*sin(t*85.)*sm(${QB-.4},${QB},t);
 // rubi lapidado
 let a=abs(q);var g=max(dot(a,normalize(vec3f(.80,.42,.62)))-.335,dot(a,normalize(vec3f(.30,.62,.60)))-.375);g=max(g,max(a.x-.30,a.y-.56));g=max(g,max(a.z-.27,dot(a.xy,normalize(vec2f(1.,.52)))-.335));var o=vec2f(g*.9,6.);
 // aro de ouro com quatro garras e ponta de lança
 let v=q.xy*vec2f(1.32,.90);let l=length(v);var m=length(vec2f((l-.575)*.85,q.z))-.040;let gx=vec3f(a.x-.40,a.y-.30,q.z);m=min(m,cap(vec3f(a.x,a.y,q.z),vec3f(.40,.32,0.),vec3f(.20,.24,.20),.034,.022));m=min(m,cap(q,vec3f(0.,-.64,0.),vec3f(0.,-.74,0.),.05,.05));m=min(m,tor(rx(q-vec3f(0.,-.86,0.),1.5708),.095,.026));
 let e=q-vec3f(0.,.93,0.);m=min(m,max(abs(e.x)*.95+abs(e.y)*.42-.120,abs(e.z)*1.+abs(e.x)*.45-.055)*.7);o=un(o,vec2f(m*.85,1.));o.x*=s;return o;}
// lança: lâmina em losango, colar de ouro e haste vermelha
fn lancaG(p:vec3f,t:f32)->vec2f{let k=vem((t-${LN})/.55);if(k<=.01||t>${EX+.03}){return vec2f(9.,0.);}let tip=(vec2f(PT(t),PY(t))-CB)/150.;let S=1.32;var q=(p-vec3f(tip,.12))/S;q.y+=.0;q=rx(q,.30+.55*sin(t*2.6)*sm(${IM+.05},${IM-.05},t));let x=-q.x;
 var o=vec2f(9.,0.);let b=vec3f(x-.40,abs(q.y),abs(q.z));
 let w=select(.185*sat(1.-(x-.62)/.34),.185*x/.62,x<.62);let la=max(max(b.y-w,b.z*1.-.052*sat(1.-b.y/max(w,.01))-.004),max(-x,x-.96))*.55;o=vec2f(la,11.);
 let ner=max(b.z-.060,max(b.y-.022*sat(x*4.),max(.14-x,x-.90)))*.7;o=un(o,vec2f(ner,0.));
 let co=min(tor(ry(vec3f(x-1.02,q.yz),1.5708),.050,.030),cap(vec3f(x,q.yz),vec3f(.94,0.,0.),vec3f(1.12,0.,0.),.048,.036));o=un(o,vec2f(co,1.));
 let F=1.1+2.05*k;let ha=cap(vec3f(x,q.yz),vec3f(1.1,0.,0.),vec3f(F,0.,0.),.030,.030);o=un(o,vec2f(ha,0.));
 let u=x-1.62-.62*clamp(round((x-1.62)/.62),0.,2.);let an=max(length(q.yz)-.043,abs(u)-.045);if(k>.8){o=un(o,vec2f(an,1.));}
 o=un(o,vec2f(length(vec3f(x-F,q.yz)*vec3f(.6,1.,1.))-.045,1.));o.x*=S;return o;}
fn mapa(p:vec3f,t:f32)->vec2f{if(t<${QB}){return joia(p,t);}return lancaG(p,t);}
// grade de lanças negras: distância assinada em px
fn grade(p:vec2f,t:f32)->f32{let u=(p.x-1075.)/43.;let i=round(u);if(abs(i)>5.){return 99.;}let h=h1(i*3.7+9.);let k=vem((t-${GR}-.030*abs(i)-.05*h)/.20);if(k<=0.){return 99.;}let topo=720.-(612.+9.*sin(i*1.9))*k;let x=abs(p.x-1075.-i*43.-(h-.5)*4.*sin(t*70.)*sm(${EX-.3},${EX},t));let y=p.y-topo;let ha=max(x-5.6,30.-y);let c=max(x*.94-(y)*.36,y-50.+x*.45);return min(ha,max(c,-y));}
`,
campo:`PX=1./150.;gT=t;gX=0.;var o=vec4f(0.);let so=some(t);
 // joia: brilho atrás
 if(t<${QB+.6}){let v=p-JO;let l=length(v);let k=sm(${GE},${GE+.5},t);let f=k*sm(${QB+.25},${QB},t);let a=atan2(v.y,v.x);let n=nv(uni(a*2.+t*.2)*.4+vec2f(l*.0006-t*.18,0.));o=vec4f(o.rgb+f*(VM*(ga(l,210.)*.16+cauda(l,150.)*.09)+mix(VM,OU,.5)*pow(sat(1.-abs(n.g-.5)*3.),3.)*ga(l,230.)*sm(40.,130.,l)*.5),o.a);
  if(t<${QB}&&l<330.){let c=cena(un3(p));o=por(o,c.c,1.);
   // rubi aceso por dentro e rachaduras de luz
   let e=v/(150.*1.42);let ge=length(e*vec2f(1./.27,1./.50));if(ge<1.3){let tr=sm(${QB-.55},${QB-.05},t);let n2=nv(e*.9+3.);let r=min(abs(n2.r-.5),min(abs(n2.g-.5),abs(n2.b-.5)*1.3));let m=sm(1.12,.95,ge);o=vec4f(o.rgb+m*(VM*(.05+.22*ga(ge,.5))*(1.+.6*sin(t*7.))+(mix(VM,BC,.75)*ga(r,.016)*3.2+VM*ga(r,.050)*1.2)*sm(1.6*tr,1.6*tr-.25,ge)*step(.001,tr)),o.a);}}
  let q=t-${QB};if(q>-.10){o=vec4f(o.rgb+sol(v,95.*sm(-.10,0.,q)*exp(-max(q,0.)*8.),mix(VM,BC,.25),t)+abreAro(l,q/.55,40.,330.,3.)*mix(VM,OU,.35),o.a);}}
 // investida: labaredas chapadas e pinceladas vermelhas atrás da lança
 if(t>${LN}&&t<${EX+.05}){let X=PT(t);let v=p-vec2f(X,PY(t));let d=-v.x;let f=sm(${DA-.35},${DA+.05},t)*sm(${EX},${IM+.12},t);let f0=sm(${LN},${LN+.4},t)*sm(${EX},${IM+.12},t);
  if(d>-60.&&d<1150.&&abs(v.y)<330.){
   if(f>0.01){let ab=30.+.42*max(d,0.);
    // pinceladas afiadas que se abrem a partir da ponta
    for(var i=0;i<9;i++){let fi=f32(i);let h=h3(fi*4.3+2.);let sg=select(-1.,1.,i%2==0);let an=sg*(.07+.052*fi+.05*h.x);let e=gira(v,an)*vec2f(-1.,1.);let x0=30.+150.*h.y+26.*sin(t*19.+fi*2.);let Lp=(360.+470.*h.z)*f;let u=(e.x-x0)/max(Lp,1.);if(u<0.||u>1.){continue;}let n=ns(vec2f(e.x*.020+t*24.,fi*5.));let n2=ns(vec2f(e.x*.075+t*46.,fi*3.+sign(e.y)));let w=(9.+25.*h.x)*pow(u,.55)*pow(1.-u,.42)*1.7*(.70+.45*n)+7.*(n2-.5)*u;let y=e.y+16.*sin(u*3.+fi)*u;let d2=abs(y)-w;let m=sm(1.2,-1.2,d2)*f;let c=mix(VM*.62,mix(VM,OU,.12)*1.12,sm(-.4,.5,y/max(w,1.)+.6*(n-.5)));o=por(o,vec4f(c*m,m),1.);}
    {let L=560.;let u=d/L;let w=(20.+96.*sat(u)*(1.-.35*sat(u)))*f;let n=nv(vec2f(p.x*.0016+t*3.2,v.y*.0052));let n2=nv(vec2f(p.x*.0040+t*5.1,v.y*.0100+.4));let z=abs(v.y+14.*sin(d*.017+t*17.)*sat(u))/max(w,1.)+(n.g-.5)*1.25+(n2.r-.5)*.55+.55*sm(.35,1.15,u)-.04+.75*sm(230.,110.,d);let c1=sm(1.02,.97,z)*step(-30.,d);let c2=sm(.74,.69,z);let c3=sm(.34,.29,z);let m=c1*sm(-40.,40.,d)*f;let c=mix(mix(VI*1.05,MG*1.15,c2),BC*1.08,c3);o=por(o,vec4f(c*m,m*.94),1.);o=vec4f(o.rgb+(VI*.35+MG*.25)*ga(max(z-1.,0.),.35)*f*sm(-60.,60.,d)*sm(1000.,300.,d)*.6,o.a);}}
   o=vec4f(o.rgb+f0*(VM*cauda(abs(v.y),16.)*.34*sm(700.,420.,d)*sm(-20.,30.,d)),o.a);
   // vento na ponta
   if(f>0.&&t<${IM+.1}){let e=v*vec2f(1.,1.);let cx=e.x+abs(e.y)*.85-26.;o=vec4f(o.rgb+BC*f*(ga(cx,4.5)*sm(170.,20.,abs(e.y))*.8+ga(cx+24.,3.)*sm(130.,20.,abs(e.y))*.35),o.a);}
   if(abs(v.y)<110.&&d<700.){let c=cena(un3(p));o=por(o,vec4f(c.c.rgb,c.c.a)*sm(${EX+.03},${EX-.12},t),1.);}}}
 // impacto: cruz de luz
 {let q=t-${IM};if(q>-.02&&q<.95){let v=gira(p-vec2f(1092.,352.),.05);let f=exp(-max(q,0.)*3.6)*sm(-.02,.02,q);o=vec4f(o.rgb+(mix(VM,BC,.72)*(ga(v.x,4.+13.*f)*cauda(abs(v.y),420.)+ga(v.y,3.+9.*f)*cauda(abs(v.x),520.))*1.7*f)+sol(v,62.*exp(-max(q,0.)*6.),mix(VM,OU,.35),t)+abreAro(length(v),q/.6,20.,260.,3.)*MG,o.a);}}
 // grade de lanças negras com luz lavanda por trás
 if(t>${GR}&&t<${EX+.30}&&p.x>820.){let f=sm(${GR},${GR+.25},t)*sm(${EX+.28},${EX+.08},t);let u=abs(p.x-1075.)/250.;let n=nv(vec2f(p.x*.0011,p.y*.0009-t*.10));let lu=f*sm(1.05,.45,u)*sm(60.,230.,p.y);o=por(o,vec4f((LV*(.20+.42*n.r)*mix(1.15,.55,sm(120.,680.,p.y))+mix(VM,MG,.3)*ga(p.y-700.,120.)*.30)*lu,lu*.86),1.);
  let d=grade(p,t);if(d<30.){var cl=1.;for(var j=3u;j<6u;j++){let e=abs(p-POS(j));cl*=sm(38.,43.,max(e.x,e.y));}let m=sm(1.1,-.6,d)*cl*sm(${EX+.25},${EX+.05},t);let bo=sm(-3.6,-.8,d);o=por(o,vec4f((vec3f(.010,.006,.016)+mix(VM,MG,.35)*bo*.40)*m,m),1.);o=vec4f(o.rgb+VM*cauda(max(d,0.),6.)*.10*f*cl*(1.-m),o.a);}
  let b=t-${GR};o=vec4f(o.rgb+VM*ga((p.y-700.)/1.,24.)*sm(1.1,.6,u)*exp(-b*3.)*1.2,o.a);}
 // explosão: bola branca, borda laranja e vermelha
 {let q=t-${EX};if(q>-.14&&q<0.){o=vec4f(o.rgb+BC*ga(length(p-CE),14.+300.*q*q)*1.4+VM*ga(length(p-CE)-160.*(-q/.14),6.)*.8,o.a);}
  if(q>0.&&q<2.2){let v=p-CE;let l=length(v);let a=atan2(v.y,v.x);let n=nv(uni(a+.3)*.30+vec2f(q*.10,-q*.22));let n2=nv(v*.0021+vec2f(0.,-q*.24));let D=40.+400.*(1.-exp(-q*4.6));let x=l+(n.r-.5)*190.*sat(q*3.)+(n2.g-.5)*150.;let ab=1.-sm(.30,1.25,q);let W=D*(.80-.62*sm(.10,.90,q));let mb=sm(W+22.,W-26.,x);let ml=sm(D*.98+10.,D*.80-30.*q,x);let mv=sm(D*1.22+12.,D*1.08-12.,x);let mm=mv*ab;var c=mix(VM*.80*(.55+.7*n2.r),mix(VM,OU,.72)*1.25,ml*(1.-.55*sm(.2,1.,q)));c=mix(c,BC*1.45,mb);o=por(o,vec4f(c*mm,mm*.95),1.);o=vec4f(o.rgb+(VM*cauda(max(x-D*1.1,0.),75.)*.55*exp(-q*2.)+mix(VM,BC,.3)*(abreAro(l,q/.95,80.,720.,4.)+abreAro(length(v*vec2f(1.,3.)+vec2f(0.,-560.)),q/1.2,80.,700.,3.)*.7)),o.a);}}
 // chão marcado
 if(p.y>520.&&t>${IM}&&p.x>640.){let r=racha(p,vec2f(1075.,648.),t-${IM},330.);let f=sm(${SO+.2},${SO-1.},t);o=vec4f(o.rgb+(VM*r.x*1.05+OU*r.x*r.x*.35)*f*(.55+.6*puls(t,${EX},1.5)),o.a);}
 // correntes: a hemorragia que não sai mais
 for(var j=0u;j<3u;j++){let q=t-TC(j);if(q>0.){let v=p-POS(3u+j);let l=length(v);if(l<130.){let k=vem(q/.45);let R=mix(118.,62.,k);let N=14.;let a=atan2(v.y,v.x)+t*.55*select(1.,-1.,j==1u)+(1.-k)*3.;let i=round(a/TAU*N);let g=a-i*TAU/N;let e=vec2f(sin(g)*l,cos(g)*l-R);let par=abs(i-2.*floor(i*.5))<.5;let c1=abs(length(vec2f(max(abs(e.x)-8.2,0.),e.y))-6.4)-2.3;let c2=length(vec2f(max(abs(e.x)-10.,0.),e.y))-3.0;let d=select(c2,c1,par);let f=sm(0.,.15,q)*so;let m=sm(.8,-.6,d)*f;let lz=sat(.5-.13*e.y);let ap=vem((sat(q/.5)));o=por(o,vec4f((VM*(.16+.62*lz)+BC*pow(lz,6.)*.45)*m,m),1.);o=vec4f(o.rgb+f*VM*(cauda(max(d,0.),3.5)*.22+ga(l-R,20.)*.07+puls(t,TC(j)+.40,6.)*ga(l-R,9.)*1.3)*(1.-m*.7),o.a);}}}
 return o;`,
parte:`let so=some(t);
 // cacos de rubi: estouram e voltam para formar a lança
 if(i<230u){let q=t-${QB};if(q<0.||q>1.05){return nada();}let g=TAU*a.x;let D=(70.+430.*sqrt(b.x))*(1.-exp(-q*5.));let A=JO+uni(g)*D*vec2f(1.15,.85);let u=b.y;let B=vec2f(PT(t)-30.-560.*u,PY(t));let k=sm(.28+.30*a.y,.62+.36*a.y,q);let z=(5.+25.*b.z*b.z)*sm(0.,.06,q)*(1.-.85*k);let o=mix(A,B,k*k);return placa(o,z,n+q*(a.z-.5)*13.,.55+.5*a.z,mix(VM*.95,mix(VM,BC,.55),step(.62,b.y))*(.75+.7*a.y),2.,1.-.3*k,n,.35);}
 // brasas da joia
 if(i<420u){return fagulha(n,a,b,t-${QB},JO,760.,130.,1.1,mix(VM,OU,b.z*b.z));}
 // lascas negras levadas pela investida
 if(i<540u){let q=t-${DA+.05}-.30*a.x;let L=.55+.35*b.y;if(q<0.||q>L){return nada();}let x0=PT(${DA+.05}+.30*a.x)-40.;let y=(a.y-.5)*(120.+420.*b.x);let o=vec2f(x0-q*(180.+520.*b.z)+90.*(a.z-.5),PY(t)+y*(.4+1.2*q)+140.*q*q);return placa(o,(4.+15.*a.z*a.z)*sm(L,L-.2,q),n+q*(a.z-.5)*16.,.6+.5*b.x,vec3f(.022,.010,.030),2.,1.,n,.0);}
 // riscos de velocidade
 if(i<680u){let q=t-${DA}-.45*a.x;let L=.22+.16*b.y;if(q<0.||q>L){return nada();}let X=PT(${DA}+.45*a.x);let y=(a.y-.5);let o=vec2f(X+60.-q*900.,PY(t)+y*(110.+400.*b.x));let c=mix(mix(VM,MG,step(.5,a.z)),BC,step(.72,b.z));return traco(o,o+vec2f(-(60.+130.*b.x),0.),.6+1.3*b.z*b.z,c*sin(PI*q/L)*1.3);}
 // impacto
 if(i<1200u){return fagulha(n,a,b,t-${IM},vec2f(1092.,352.),950.,260.,1.1,mix(mix(VM,MG,step(.55,a.y)),BC,b.z*.8));}
 // terra jogada pela grade
 if(i<1420u){let q=t-${GR}-.12*a.x;return vapor(a,b,q,1.1,vec2f(1075.+(b.y-.5)*430.,700.),vec2f(90.,120.),52.,vec3f(.16,.08,.17),.42,.0);}
 // pedaços da grade e destroços negros no clarão
 if(i<1570u){let q=t-${EX}-.05*a.x;if(q<0.||q>2.){return nada();}let g=TAU*a.y;let v=uni(g)*(180.+820.*b.x)+vec2f(0.,-120.);let k=(1.-exp(-q*1.5))/1.5;let o=CE+uni(g)*50.+v*k+vec2f(0.,360.*q*q);if(o.y>730.){return nada();}return placa(o,(5.+30.*b.z*b.z*b.z)*sm(1.9,1.2,q),n+q*(a.z-.5)*10.,select(.6+.5*a.z,.16,i%3u==0u),vec3f(.018,.007,.014),2.,1.,n,.0);}
 if(i<2550u){return fagulha(n,a,b,t-${EX}-.03*a.x,CE,1250.,230.,1.7,mix(mix(VM,OU,b.z),BC,step(.72,a.y)));}
 if(i<2630u){let q=t-${EX+.25}-.8*a.x;return vapor(a,b,q,1.7,CE+vec2f((b.y-.5)*300.,150.*(a.z-.3)),vec2f(230.,150.),78.,vec3f(.17,.045,.075),.40,.0);}
 // sangue que pinga das correntes
 if(i<2900u){let j=i%3u;let L=.65+.5*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;let s=floor(p0)*3.;if((t0<TC(j)+.35)||(h1(n+s)<.45)){return nada();}let g=.25+(PI-.5)*h1(n*1.9+s);let o=POS(3u+j)+uni(g)*62.+vec2f(0.,150.*q*q*L);return traco(o,o-vec2f(0.,4.+26.*q),1.0+1.3*b.z,VM*sm(0.,.12,q)*sm(1.,.55,q)*1.5*so);}
 return poeira(n,a,b,t,mix(VM,mix(OU,MG,step(.5,a.z)),b.y*.8),sm(.1,.7,t)*so*.9*step(.4,h1(n*9.)));`})};

return {motor:motorAnima,fx:k=>FX[k]()};
};
