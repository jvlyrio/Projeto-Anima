(window.ANIMAU=window.ANIMAU||{}).status=function(MIDIA,UL,fetch){const U3_FUMO=[MIDIA.m0,MIDIA.m1],U3_ROCHA=MIDIA.m2,ULTRA_ARENA="";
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
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn sm(a:f32,b:f32,x:f32)->f32{let k=sat((x-a)/(b-a));return k*k*(3.-2.*k);}
fn jan(a:f32,b:f32,c:f32,d:f32,x:f32)->f32{return sm(a,b,x)*sm(d,c,x);}
fn ga(d:f32,r:f32)->f32{let k=d/r;return exp2(-k*k);}
fn cauda(d:f32,r:f32)->f32{let k=d/r;return 1./(1.+k*k);}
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
 if(p.k.x<1.5){let d=p.ab.zw-p.ab.xy;let L=max(length(d),.001);let U=d/L;let r=p.cor.w;let g=select(3.2,6.5,p.k.x>.5);let q=vec2f(mix(-g,L/r+g,e.x),e.y*g);w=p.ab.xy+r*(q.x*U+q.y*vec2f(-U.y,U.x));o.q=q;o.l=vec4f(L/r,r,0.,0.);}
 else{let q=vec2f(e.x*2.-1.,e.y);w=p.ab.xy+gira(q*vec2f(p.ab.w,1.)*p.cor.w,p.ab.z);o.q=q;o.l=vec4f(p.ab.z,p.ab.w,p.cor.w,0.);}
 let s=balanco(w);o.pos=vec4f((s-vec2f(260.,-30.))/vec2f(380.,-380.)+vec2f(-1.,1.),0.,1.);o.k=p.k;o.cor=p.cor;return o;}
fn balanco(p:vec2f)->vec2f{let c=camera(u.f.x);let f=vec2f(c.w,350.);return (p-f)*(1.+c.z)+f+c.xy;}
fn folha(i:f32,q:vec2f)->vec2f{let n=clamp(floor(i),0.,63.);return (vec2f(n%8.,floor(n/8.))+clamp(q*.5+.5,vec2f(.006),vec2f(.994)))/8.;}
@fragment fn fp(s:R)->@location(0) vec4f{let q=s.q;let k=s.k;let c=s.cor.rgb;
 if(k.x<.5){let d=length(q-vec2f(clamp(q.x,0.,s.l.x),0.));return vec4f(c*ga(d,.95)+vec3f(.85,.93,1.)*max(max(c.r,c.g),c.b)*ga(d,.42)*.55,0.);}
 if(k.x<1.5){let d=length(q-vec2f(clamp(q.x,0.,s.l.x),0.));let e=max(0.,1.-d/6.3);return vec4f(c*(ga(d,1.05)*1.2+e*e*e*.42)+vec3f(1.)*max(max(c.r,c.g),c.b)*ga(d,.40)*.95,0.);}
 let r=length(q);
 // pedra: pedaço facetado com textura de rocha, face de cima clara. k.z = semente, k.w = calor
 if(k.x<2.5){let N=6.;let u0=(atan2(q.y,q.x)/TAU+.5)*N;let g=floor(u0);let A=uni((g/N-.5)*TAU+.5*(h1(g+k.z*7.)-.5))*(.66+.32*h1(g+k.z*3.));let g1=(g+1.)%N;let B0=uni((g1/N-.5)*TAU+.5*(h1(g1+k.z*7.)-.5))*(.66+.32*h1(g1+k.z*3.));let e0=B0-A;let nn=normalize(vec2f(e0.y,-e0.x));let so=sign(dot(A,nn));let d=dot(q-A,nn)*so;let m=sm(.03,-.03,d);if(m<=0.){return vec4f(0.);}
  let O=(h3(k.z*5.).xy-.5)*.55;let v=q-O;let u1=(atan2(v.y,v.x)/TAU+.5)*5.+h1(k.z)*5.;let fc=floor(u1);let inn=length(v)-.34;let id=select(fc%5.+1.,0.,inn<0.);let nz=normalize(vec3f(h3(id*3.7+k.z*11.).xy*2.-1.,.9));let w=gira(nz.xy*vec2f(s.l.y,1.),s.l.x);let lu=.30+.95*sat(dot(vec3f(w,nz.z),normalize(vec3f(-.35,-.80,.45))));
  let tx=textureSampleLevel(rocha,sr,q*.17+h3(k.z).xy,0.).rgb;let ar=ga(min(abs(inn),abs(fract(u1)-.5+select(-.5,.5,fract(u1)<.5))*length(v)*1.2),.035);let qe=sat(-gira(q,s.l.x).y*-1.*.9+.1);let bd=ga(d+.03,.05);return vec4f((c*(.25+1.1*dot(tx,vec3f(.4)))*lu*(1.-.55*ar)+vec3f(2.6,.70,.08)*k.w*(qe*.55+bd*.5))*m*k.y,m*k.y);}
 // fumaça simulada, com luz de cima e brasa por dentro. k.z = quadro, k.w = brasa
 if(k.x<3.5){let v=vec2f(q.x,q.y);let f=fract(k.z);let x=mix(textureSampleLevel(fumoA,sl,folha(k.z,v),0.),textureSampleLevel(fumoA,sl,folha(k.z+1.,v),0.),f);let h=mix(textureSampleLevel(fumoQ,sl,folha(k.z,v),0.).r,textureSampleLevel(fumoQ,sl,folha(k.z+1.,v),0.).r,f);let al=x.a*k.y;return vec4f((c*(.18*x.a+x.g*.85+(x.r+x.b)*.28)+vec3f(3.2,1.15,.16)*h*h*k.w)*k.y,al);}
 // brilho em cruz
 if(k.x<4.5){let e=exp(-r*r*24.)*1.3+exp(-abs(q.y)*42.)*exp(-abs(q.x)*3.6)+exp(-abs(q.x)*42.)*exp(-abs(q.y)*3.6)+exp(-r*5.5)*.32;let b=e*sm(1.,.55,r);return vec4f((c+vec3f(1.)*max(c.g,max(c.r,c.b))*b*.5)*b,0.);}
 // pétala
 if(k.x<5.5){let w=.80*sqrt(max(1.-q.y*q.y,0.))*(.78+.30*q.y);let d=max(abs(q.x)-w,-q.y-.92+.22*exp(-abs(q.x)*9.));let m=sm(.05,-.05,d);let v=.70+.45*sm(-.8,.8,q.x*k.z-q.y*.4)+.25*exp(-abs(q.x)*16.);return vec4f(c*v*m*k.y,m*k.y);}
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
@fragment fn final_(v:V)->@location(0) vec4f{let t=u.f.x;let c0=camera(t);let f=vec2f(c0.w,350.);let px=v.uv*760.+vec2f(260.,-30.);let q=(px-c0.xy-f)/(1.+c0.z)+f;let cl=clima(t);let ce=vec2f(.5);
 let raw=textureSampleLevel(a0,sl,v.uv,0.);let ha=textureSampleLevel(a1,sl,v.uv,0.).rgb;let on=onda(t);var uvA=q/vec2f(1280.,720.);if(on.z>0.){let e=q-on.xy;let l=length(e);uvA-=e/max(l,1.)*ga(l-on.z,46.)*on.w*.016;}
 var c=raw.rgb+ha*.34;let hi=max(max(c.r,c.g),c.b);var o=mix(1.-exp(-c*1.05),min(c/max(1.,hi*.74),vec3f(1.)),.42);o+=vec3f(.12)*sm(1.6,5.,hi);o=clamp(o,vec3f(0.),vec3f(1.));
 let mx=max(max(o.r,o.g),o.b);let cob=sat(mx*(.62+.42*mx)+raw.a);o=mix(o,o*o*(3.-2.*o),.16);let ro=vivo((q-CB)/150.,t);return vec4f(min(o+ro.rgb*(1.-sat(raw.a)),vec3f(1.)),max(cob,ro.a));}
`;
async function motorAnima(cv,E,perdeu=()=>{}){
 
 const d=await UL.dev(),fmt=navigator.gpu.getPreferredCanvasFormat(),ctx=cv.getContext&&cv.getContext("webgpu"),W=cv.width,H=cv.height,HDR="rgba16float",T=GPUTextureUsage,B=GPUBufferUsage;let fim=false;
 ctx&&ctx.configure({device:d,format:fmt,alphaMode:"premultiplied"});
 const VF=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,C=GPUShaderStage.COMPUTE,F=GPUShaderStage.FRAGMENT;
 const l0=d.createBindGroupLayout({entries:[{binding:0,visibility:VF|C,buffer:{}},{binding:1,visibility:VF|C,sampler:{}},{binding:2,visibility:VF|C,sampler:{}},...[3,4,5,6,7,8,9,10].map(binding=>({binding,visibility:VF|C,texture:{}}))]}),
  lt=d.createBindGroupLayout({entries:[{binding:0,visibility:F,texture:{}},{binding:1,visibility:F,texture:{}}]}),lp=d.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.VERTEX,buffer:{type:"read-only-storage"}}]}),lc=d.createBindGroupLayout({entries:[{binding:0,visibility:C,buffer:{type:"storage"}}]});
 const pl=(...b)=>d.createPipelineLayout({bindGroupLayouts:b}),mod=async c=>{const m=d.createShaderModule({code:c}),e=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(e.length)throw Error(E.nome+": "+e.slice(0,6).map(x=>x.lineNum+":"+x.linePos+" "+x.message+" « "+c.split("\n")[x.lineNum-1].slice(Math.max(0,x.linePos-60),x.linePos+60)).join(" | "));return m};
 const [me,mc,mp]=await Promise.all([mod(A2_COMUM+E.code+A2_PINTA+`
fn pos_(v:V)->vec2f{let c=camera(u.f.x);let f=vec2f(c.w,350.);return (v.uv*760.+vec2f(260.,-30.)-c.xy-f)/(1.+c.z)+f;}
@fragment fn fcampo(v:V)->@location(0) vec4f{return campo(pos_(v),u.f.x);}
@fragment fn ffrente(v:V)->@location(0) vec4f{return frente(pos_(v),u.f.x);}`),mod(A2_COMUM+E.code.replace(/\/\*DES\*\/[\s\S]*?\/\*FIM\*\//,"")+`
@group(1) @binding(0) var<storage,read_write> sai:array<P>;
@compute @workgroup_size(64) fn simula(@builtin(global_invocation_id) g:vec3u){if(g.x<${E.n}u){sai[g.x]=parte(g.x,u.f.x);}}`),mod(A2_COMUM+E.code.replace(/\/\*DES\*\/[\s\S]*?\/\*FIM\*\//,"")+A2_POST)]);
 const pre={srcFactor:"one",dstFactor:"one-minus-src-alpha"},mais={srcFactor:"one",dstFactor:"one"},rp=(m,v,f,format,l,b)=>d.createRenderPipelineAsync({layout:l,vertex:{module:m,entryPoint:v},fragment:{module:m,entryPoint:f,targets:[{format,blend:b&&{color:b,alpha:b}}]},primitive:{topology:"triangle-list"}});
 const pt=pl(l0,lt),[pa,pm,pd,ps,po,pf,pe,pp,pc]=await Promise.all([rp(mp,"tela","assa","rgba8unorm",pt),rp(mp,"tela","mip","rgba8unorm",pt),rp(mp,"tela","desce",HDR,pt),rp(mp,"tela","sobe",HDR,pt,mais),rp(mp,"tela","final_",fmt,pt),rp(me,"tela","fcampo",HDR,pl(l0),pre),E.frente?rp(me,"tela","ffrente",HDR,pl(l0),pre):null,rp(me,"vp","fp",HDR,pl(l0,lp),pre),d.createComputePipelineAsync({layout:pl(l0,lc),compute:{module:mc,entryPoint:"simula"}})]);
 const ub=d.createBuffer({size:128,usage:B.UNIFORM|B.COPY_DST}),sb=d.createBuffer({size:E.n*48,usage:B.STORAGE}),sl=d.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),sr=d.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",addressModeU:"repeat",addressModeV:"repeat"});
 const vazio=d.createTexture({size:[1,1],format:"rgba8unorm",usage:T.TEXTURE_BINDING}).createView(),gt=(a,b=vazio)=>d.createBindGroup({layout:lt,entries:[{binding:0,resource:a},{binding:1,resource:b}]});
 const rt=d.createTexture({size:[256,256],format:"r8unorm",usage:T.TEXTURE_BINDING|T.COPY_DST}),rd=new Uint8Array(65536);let s0=1234567;for(let i=0;i<65536;i++){s0=(Math.imul(s0,1664525)+1013904223)>>>0;rd[i]=s0>>>24}d.queue.writeTexture({texture:rt},rd,{bytesPerRow:256},[256,256]);
 const g0=(n,tx)=>d.createBindGroup({layout:l0,entries:[{buffer:ub},sl,sr,rt.createView(),n,...Array.from({length:6},(_,i)=>tx[i]||vazio)].map((resource,binding)=>({binding,resource}))}),bv=g0(vazio,[]);
 const cheia=(e,view,p,b0,b1,loadOp="clear")=>{const r=e.beginRenderPass({colorAttachments:[{view,loadOp,storeOp:"store",clearValue:[0,0,0,0]}]});r.setPipeline(p);r.setBindGroup(0,b0);if(b1)r.setBindGroup(1,b1);r.draw(3);r.end()};
 const comMip=(x,n)=>{const e=d.createCommandEncoder(),vi=k=>x.createView({baseMipLevel:k,mipLevelCount:1});for(let k=1;k<n;k++)cheia(e,vi(k),pm,bv,gt(vi(k-1)));d.queue.submit([e.finish()]);return x.createView()};
 const nx=UL.c.nx||(UL.c.nx=d.createTexture({size:[1024,1024],mipLevelCount:1,format:"rgba8unorm",usage:T.RENDER_ATTACHMENT|T.TEXTURE_BINDING}));if(!UL.c.nxP){UL.c.nxP=1;const e=d.createCommandEncoder();cheia(e,nx.createView(),pa,bv,gt(vazio));d.queue.submit([e.finish()])}
 const foto=v=>typeof v=="string"&&v?UL.um("f:"+v,()=>foto_(v)):foto_(v),foto_=async v=>{if(!v)return vazio;const i=typeof v=="function"?v():await createImageBitmap(await(await fetch(v)).blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"}),n=1+Math.floor(Math.log2(Math.max(i.width,i.height))),x=d.createTexture({size:[i.width,i.height],mipLevelCount:n,format:"rgba8unorm",usage:T.TEXTURE_BINDING|T.COPY_DST|T.RENDER_ATTACHMENT});d.queue.copyExternalImageToTexture({source:i},{texture:x},[i.width,i.height]);return comMip(x,n)};
 const lt0=await Promise.all([ULTRA_ARENA,E.rocha&&U3_ROCHA,E.fumo&&U3_FUMO[0],E.fumo&&U3_FUMO[1],...(E.tx||[])].map(foto)),b0=g0(nx.createView(),lt0),bp=d.createBindGroup({layout:lp,entries:[{binding:0,resource:{buffer:sb}}]}),bc=d.createBindGroup({layout:lc,entries:[{binding:0,resource:{buffer:sb}}]});
 const B0=b0,rosto=(bmp,id)=>UL.um("r:"+id,()=>foto_(()=>bmp)).then(v=>g0(nx.createView(),[...lt0.slice(0,4),v,...lt0.slice(5)]));const N=6,ESC=[1,.85,.7,.58,.48];let k=0,cor,niv,bd,bs,bo,velhas=[];
 function monta(n){k=n;velhas.forEach(x=>x.destroy());velhas=[];const w=Math.round(W*ESC[k]),h=Math.round(H*ESC[k]),tex=(w,h)=>{const x=d.createTexture({size:[w,h],format:HDR,usage:T.RENDER_ATTACHMENT|T.TEXTURE_BINDING});velhas.push(x);return x.createView()};cor=tex(w,h);niv=Array.from({length:N},(_,i)=>tex(Math.max(1,w>>(i+1)),Math.max(1,h>>(i+1))));bd=niv.map((_,i)=>gt(i?niv[i-1]:cor));bs=niv.map(v=>gt(v));bo=gt(cor,niv[0])}
 const LUG=[-160,-90,1600,900,190,200,0,0,190,350,0,0,190,500,0,0,1090,200,0,0,1090,350,0,0,1090,500,0,0];function quadro(t,alvo,b0_,lug){const b0=b0_||B0;d.queue.writeBuffer(ub,0,new Float32Array([t,W,H,ESC[k],...(lug||LUG)]));const e=d.createCommandEncoder();{const c=e.beginComputePass();c.setPipeline(pc);c.setBindGroup(0,b0);c.setBindGroup(1,bc);c.dispatchWorkgroups(Math.ceil(E.n/64));c.end()}
  {const r=e.beginRenderPass({colorAttachments:[{view:cor,loadOp:"clear",storeOp:"store",clearValue:[0,0,0,0]}]});r.setBindGroup(0,b0);r.setPipeline(pf);r.draw(3);r.setPipeline(pp);r.setBindGroup(1,bp);r.draw(6,E.n);if(pe){r.setPipeline(pe);r.draw(3)}r.end()}
  for(let i=0;i<N;i++)cheia(e,niv[i],pd,b0,bd[i]);for(let i=N-1;i>0;i--)cheia(e,niv[i-1],ps,b0,bs[i],"load");cheia(e,alvo||ctx.getCurrentTexture().createView(),po,b0,bo);d.queue.submit([e.finish()]);return d.queue.onSubmittedWorkDone()}
 async function mede(){const x=d.createTexture({size:[W,H],format:fmt,usage:T.RENDER_ATTACHMENT}),v=x.createView(),Q=E.pesado||[E.dur*.4,E.dur*.6];for(let n=0;;n++){monta(n);await quadro(Q[0],v);const a=performance.now();for(const t of Q)quadro(t,v);await quadro(Q[0],v);const ms=(performance.now()-a)/(Q.length+1);if(ms<11||n==ESC.length-1){x.destroy();return ms<33}if(ms>45)n=ESC.length-2}}
 let s=0,c=0;function ritmo(ms){if(ms>1000)return true;s+=ms;if(++c<24)return true;const m=s/24;s=c=0;if(m<=18)return true;if(k<ESC.length-1){monta(k+1);return true}return m<45}
 monta(0);return{rosto,quadro,mede,ritmo,monta,get escala(){return ESC[k]},duracao:E.dur,device:d,fmt,solta(){velhas.forEach(x=>x.destroy());velhas=[]},dispose(){fim=true;velhas.forEach(x=>x.destroy());velhas=[];sb.destroy();ub.destroy()}}}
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
fn fogo(v:vec2f,q:f32,R1:f32,c0:vec3f,c1:vec3f,c2:vec3f,c3:vec3f)->vec4f{if(q<=0.||q>1.5||length(v)>R1*2.6+60.){return vec4f(0.);}let G=1.-exp(-q*4.5);let w=v/(R1*(.5+.9*G));let w1=nv(w*.19+vec2f(.6,q*.26));let w2=nv(w*.44+vec2f(w1.g*.18,q*.46));let w3=nv(w*1.1+vec2f(.4+w1.r*.12,q*.8));let l=length(vec2f(v.x,v.y/(1.+.30*G*step(v.y,0.))));let R=R1*(.18+.82*G);let k=(R*(.50+.56*w1.r+.32*w2.r+.16*(w3.r-.5))-l)/(R*.34);let f=jan(0.,.03,.30,1.3,q);let m=sm(0.,.10,k)*(1.-.9*sm(.35,1.05,q+.5*(w2.g-.5)));let fi=pow(1.-abs(w3.g*2.-1.),2.);let ca=k+.35*fi+.3*(w2.a-.5);var c=mix(c0,c1,sm(.10,.70,ca));c=mix(c,c2,sm(.8,1.5,ca));c=mix(c,c3,sm(1.6,2.4,ca)*exp(-q*2.4));return vec4f(c*m*f+f*(c1*cauda(max(-k,0.),.40)*.55*(1.-m)+c2*ga(k-.05,.07)*.5*m),f*m*.85);}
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
 let f=pose(t);var w=gira(q-f.xy,-f.z)/max(f.w,.05);w.x/=max(abs(giro(t)),.05);var s=rosto0(w,eq,gV,.65*puls(t,.12,9.)*step(.12,t));o=o*(1.-s.a);
 if(h.z>=0.){o=por(o,h.c,1.);}o=por(o,pinta(q,t),1.);
 o=vec4f(o.rgb+(luz(q,t)+C1*cauda(max(h.g,0.),.055)*BRI*.52*gV*(1.-gX))*bo,o.a);return o;}
`;
const ROSTO=/*wgsl*/`fn vivo(q:vec2f,t:f32)->vec4f{let m0=max(abs(q.x),abs(q.y));if(m0>2.42){return vec4f(0.);}gT=t;gE=elast((t-.10)*.95);gV=sm(.08,.32,t)*sm(2.72,2.25,t);gX=sat((t-2.08)/.60);PX=1.15/150.;let f=pose(t);var w=gira(q-f.xy,-f.z)/max(f.w,.05);w.x/=max(abs(giro(t)),.05);let fl=.35*puls(t,.12,9.)*step(.12,t);let a=rosto0(w,0.,0.,0.).a;let a0_=rosto0(q,0.,0.,0.).a;let im=textureSampleLevel(tx0,sl,clamp(w/1.68+.5,vec2f(0.),vec2f(1.)),0.).rgb;var s=rosto(vec4f((im+vec3f(1.,.97,.92)*fl)*a,a),w,q,t);let fade=sm(.0,.10,t)*sm(2.88,2.74,t);let pl=a0_*.94;return vec4f(s.rgb+vec3f(.018,.022,.04)*pl*(1.-s.a),s.a+pl*(1.-s.a))*fade;}
`;
function sta(id,o){const v=c=>`vec3f(${c.map(x=>x.toFixed(3)).join(",")})`,c=o.c,N=o.np||170,R=o.ruim?1:0,f=(n,a,r,d)=>`fn ${n}(${a})->${r}{${o[n]||d}}\n`;
return fxa({nome:id,dur:2.9,n:N*2,pesado:[.7,1.1,1.6],fumo:o.fumo,rocha:o.rocha,
clima:`return vec4f(C1*.085+vec3f(.018,.022,.045),.92);`,MEST:`return vec4f(0.,0.,select(.42,0.,i==${R?4:1}u),0.);`,
comum:`const C1=${v(c[0])};const C2=${v(c[1])};const C3=${v(c[2]||c[1])};const BRI=${(o.bri??.42).toFixed(2)};\n`+SB_A+(o.extra||"")+f("esc","t:f32","f32","return gE;")+f("pose","t:f32","vec4f","return vec4f(0.,0.,0.,1.);")+f("giro","t:f32","f32","return 1.;")+f("mapa","p:vec3f,t:f32","vec2f","return vec2f(9.,0.);")+f("tras","q:vec2f,t:f32","vec3f","return C1*ga(length(q),1.15)*.22*gV;")+f("luz","q:vec2f,t:f32","vec3f","return vec3f(0.);")+f("pinta","q:vec2f,t:f32","vec4f","return vec4f(0.);")+`fn rosto(s0:vec4f,w:vec2f,q:vec2f,t:f32)->vec4f{var s=s0;${o.rosto||""}return s;}\n`+SB_B+ROSTO,
campo:`let a=p-CB;if(max(abs(a.x),abs(a.y))<363.){return inst(a/150.,t,150.,${R}.);}return vec4f(0.);`,
desenho:o.desenho||`if(k.x<10.5){let d=tri2(q,vec2f(0.,-1.),vec2f(.8,.5),vec2f(-.6,.6));let m=sm(.05,-.05,d);return vec4f((c*(.30+.6*sat(q.x-q.y))+BR*ga(d,.10)*.9)*m,m*.45)*k.y;}`,
parte:`let g=i<${N}u;if(!g){return nada();}let j=i;let Q=grao(j,t);if(Q.cor.w<=.01){return nada();}let C=select(POS(${R?4:1}u),CB,g);let e=select(44./150.,1.,g);var ab=Q.ab;ab.x=ab.x*e+C.x;ab.y=ab.y*e+C.y;if(Q.k.x<1.5){ab.z=ab.z*e+C.x;ab.w=ab.w*e+C.y;}return P(ab,vec4f(Q.cor.rgb,max(Q.cor.w*e,select(.01,.42,Q.k.x<1.5))),Q.k);}
fn grao(i:u32,t:f32)->P{let n=f32(i);let a=h3(n*1.31+.7);let b=h3(n*2.73+5.);${o.grao||(R?"return gCai(n,a,b,t,mix(C1,C2,b.y),150.);":"return gSobe(n,a,b,t,mix(C1,C2,b.y),150.);")}`})}
const ST={},stat=(id,o)=>{ST[id]=o;FX["s_"+id]=()=>sta(id,o)};
/* ---- defesa ---- */
stat("REFL",{c:[[.10,.52,1],[.70,.92,1],[1,.16,.08]],
mapa:`let q=ry(p-vec3f(.12,0.,1.02),-.52+.08*sin(t*2.2));let d=cx2(q.xy,vec2f(.56,.84))-.12;return un(vec2f(ext(abs(d+.04)-.05,q.z,.075,.03),0.),vec2f(ext(d+.05,q.z,.02,.01),2.));`,
luz:`let H=vec2f(.42,.04);var c=tiro(q,vec2f(2.4,.85),H,.42,.70,C3)+tiro(q,H,vec2f(2.4,-1.05),.70,.98,mix(C3,C1,.5))+tiro(q,vec2f(2.4,-.60),H,1.25,1.50,C3)+tiro(q,H,vec2f(2.4,1.10),1.50,1.78,mix(C3,C1,.5));for(var i=0;i<2;i++){let k=t-select(.70,1.50,i==1);if(k>0.){let v=(q-H)*vec2f(1.5,1.);c+=clar(q-H,.13*exp(-k*9.),C1)*.8+C1*(anel(length(v),k/.6,.05,.75,2.4)+anel(length(v),(k-.08)/.6,.05,.55,1.6))*1.2;}}return c;`,
grao:`let T=select(.70,1.50,i%2u==1u);return fagulha(n,a,b,t-T,vec2f(63.,6.),520.,60.,.7,mix(C1,C2,b.z));`});
stat("IMORT",{c:[[.42,1,.16],[1,.86,.36]],bri:.5,
mapa:`let q=ry(p,.85*sin(t*2.5-.9));let a2=2.05;let v=q.xy*vec2f(1.,1.28);let r2=dot(v,v);let f=r2*r2-a2*(v.x*v.x-v.y*v.y);let g=length(vec2f((4.*r2-2.*a2)*v.x,(4.*r2+2.*a2)*v.y));let d=abs(f)/max(g,.75);let z=q.z-.17*sign(v.x*v.y)*exp(-r2*4.);let pu=sin(atan2(v.y,abs(v.x)+.001)*sign(v.x)*4.+v.x*3.-t*11.);return vec2f((length(vec2f(d,z))-.082-.02*sm(.6,1.,pu))*.62,select(0.,3.,pu>.72));`,
luz:`return C1*anel(length(q),(t-.2)/.8,.5,1.5,2.4)*.8+C2*ga(length(q-vec2f(0.,0.)),.55)*.10*gV;`,
rosto:`s=vec4f(s.rgb+C1*s.a*.10*gV*(1.+sin(t*9.)),s.a);`,
grao:`return gOrb(n,a,b,t,195.,mix(C1,C2,b.y),2.2);`});
stat("INV",{c:[[.30,.78,1],[.85,.97,1],[1,.14,.10]],bri:0,
esc:`return mix(1.9,1.,vem((t-.12)/.35));`,
mapa:`let k=vem((t-.95)/.35);let q=rz(p-vec3f(1.75*k,-.42*k,.85),.9*k+.5*sin(t*2.)*.3);let r=rep(q.xy,4.,0.);let d=min(tor(q,.60,.032),cx3(vec3f(r.x-.62,r.y,q.z),vec3f(.17,.020,.03),.015));return vec2f(min(d,length(q)-.045),11.);`,
rosto:`let f=sm(.45,.85,t)*sm(2.65,2.2,t);let b=.5+.5*sin(w.y*70.-t*16.);let g=nv(vec2f(w.y*.6+t*.7,t*.3)).r;s=mix(s,vec4f(C1*(dot(s.rgb,vec3f(.7))+.05)*(.55+1.1*b),s.a*.30),f*(.85+.15*sin(t*30.)*step(.6,g)));`,
luz:`let b=max(abs(q.x),abs(q.y));let l=gV*(ga(b-.86,.02)*.9+cauda(b-.86,.06)*.22);let y=fract(t*.9)*2.4-1.2;return C1*l+C2*ga(q.y-y,.02)*sm(.95,.85,abs(q.x))*.7*gV+C3*anel(length(q-vec2f(1.6,-.4)),(t-1.3)/.5,.1,.5,2.)*.7;`,
grao:`if(i<120u){return fagulha(n,a,b,t-1.32,vec2f(240.,-60.),300.,160.,.7,C3);}return gSobe(n,a,b,t,mix(C1,C2,b.y),140.);`});
stat("LIM",{c:[[1,.64,.14],[1,.26,.05]],bri:.18,esc:`return 1.;`,
mapa:`let s=select(-1.,1.,p.y>0.);let y=abs(p.y);let h=mix(2.3,1.10,vem((t-.12)/.26))+.02*exp(-max(t-.38,0.)*9.)*sin(t*70.);var o=vec2f(cx3(vec3f(p.x,y-h,p.z-.12),vec3f(1.10,.17,.30),.05),7.);let u0=(fract(p.x*2.3+.25*s)-.5)/2.3;let w=.17*sat((y-h+.40)/.24);o=un(o,vec2f(max(max(max(abs(u0)-w,h-.40-y),y-h),max(abs(p.z-.12)-.13,abs(p.x)-1.02))*.75,0.));o=un(o,vec2f(max(length(vec2f(abs(p.x)-1.20,p.z-.05))-.062,y-h),0.));let r=vec3f(abs(abs(p.x)-.52),y-h,p.z-.43);return un(o,vec2f(length(r)-.055,1.));`,
luz:`let k=t-.38;let y=abs(q.y);var c=C2*(ga(y-.80,.018)*1.1+cauda(y-.80,.06)*.35)*sm(1.05,.9,abs(q.x))*sm(.36,.42,t)*gV*(.7+.3*sin(t*12.));if(k>0.){c+=C1*anel(abs(q.y),k/.5,.8,.0,3.)*sm(1.3,.8,abs(q.x))*.6+C1*ga(y-.95,.14)*exp(-k*9.)*sm(1.3,.8,abs(q.x))*.6;}let x=1.55;let g=sm(-.1,.1,q.y-(.62-1.24*.25));c+=(C1*ga(abs(q.x-x)-.05,.012)*sm(.72,.68,y)*.9+C2*sm(.045,.03,abs(q.x-x))*sm(.70,.68,y)*g*1.1)*gV;return c;`,
grao:`let s=select(-1.,1.,i%2u==1u);return fagulha(n,a,b,t-.38,vec2f((a.x-.5)*260.,s*112.),420.,160.,.7,mix(C2,C1,b.z));`});
stat("RESIST",{c:[[.46,1,.18],[1,.86,.42]],bri:.3,
mapa:`let q=ry(p-vec3f(0.,.02,.80),.35*sin(t*1.7));var o=escudo3(q,1.04);var z=q;z.z+=.19*dot(z.xy,z.xy);o=un(o,vec2f(ext(min(cx2(z.xy-vec2f(0.,.05),vec2f(.045,.80)),cx2(z.xy+vec2f(0.,.18),vec2f(.68,.045))),z.z-.04,.055,.03),1.));let g=rx(p,.42);let r=rep(g.xz,6.,t*1.9);return un(o,vec2f(octa(vec3f(r.x-1.52,g.y,r.y),.16),3.));`,
luz:`let g=gira(vec2f(q.x,q.y/.42),0.);var c=C1*ga(length(g)-1.50,.03)*.30*gV*step(0.,q.y);let v=q;for(var i=0;i<2;i++){let T=.95+.5*f32(i);c+=tiro(q,vec2f(2.4,-.7+1.2*f32(i)),vec2f(.55,-.1+.2*f32(i)),T-.22,T,vec3f(1.,.2,.1));let k=t-T;if(k>0.){c+=clar(q-vec2f(.55,-.1+.2*f32(i)),.10*exp(-k*9.),C2)*.8+C1*anel(length(q),k/.5,.6,.7,2.2)*.7;}}return c;`});
stat("ANUL",{c:[[.50,1,.20],[.90,1,.70],[.55,.12,.95]],bri:.42,
mapa:`let g=t*2.4;var o=vec2f(tor(ry(rx(p,.5+.3*sin(t*2.)),g),1.36,.045),1.);o=un(o,vec2f(tor(rx(ry(p,.9),-g*.8),1.55,.032),3.));let q=p-vec3f(0.,0.,.70);let k=vem((t-.72)/.18);o=un(o,vec2f(tor(q,.98,.075),0.));let z=rz(q,.785);return un(o,vec2f(cx3(vec3f(z.x+.98*(1.-k),z.y,z.z),vec3f(.98*k+.001,.065,.065),.03)+select(9.,0.,k>.01),0.));`,
luz:`var c=tiro(q,vec2f(2.4,-.9),vec2f(.15,-.05),.42,.78,C3);let k=t-.78;if(k>0.){c+=clar(q,.22*exp(-k*8.),C1)+C1*anel(length(q),k/.65,.3,1.5,3.)*1.2+C3*anel(length(q),(k-.05)/.5,.2,.8,2.)*.8;}return c;`,
grao:`if(i<200u){return fagulha(n,a,b,t-.78,vec2f(0.),460.,40.,.9,mix(C3,C1,step(.4,b.z)));}return gOrb(n,a,b,t,205.,C1,-2.);`});
stat("ESQ",{c:[[.38,.80,1],[.90,.98,1],[1,.18,.10]],bri:0,
pose:`let k=jan(.52,.64,.98,1.25,t)-.75*jan(1.42,1.54,1.80,2.05,t);return vec4f(-.92*k,-.10*abs(k),-.16*k,1.);`,
tras:`var c=C1*ga(length(q),1.2)*.14*gV;for(var i=1;i<6;i++){let f=f32(i);let e=pose(t-.035*f);let m=length(e.xy-pose(t).xy);let w=gira(q-e.xy,-e.z);let s=rosto0(w,0.,0.,0.);c+=C1*(dot(s.rgb,vec3f(.8))+.05*s.a)*(1.-f*.16)*sm(.02,.12,m)*.85;}return c;`,
luz:`var c=tiro(q,vec2f(2.4,-.12),vec2f(-2.6,.10),.44,.80,C3)+tiro(q,vec2f(2.4,.42),vec2f(-2.6,.12),1.34,1.70,C3);for(var i=0;i<7;i++){let f=f32(i);let e=gira(q,-.18+.06*f)*vec2f(1.,1.9);let a=atan2(e.y,e.x);let R=.95+.12*f;let h=fract(a/TAU-t*(1.1+.12*f)+h1(f*3.));let k=pow(h,3.);c+=(C1*ga(length(e)-R,.030)+C2*ga(length(e)-R,.010))*k*.75*gV;}return c;`,
grao:`let L=.35+.3*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let s=floor(p0)*3.;let t0=t-q*L;if((t0<.4)||(t0>1.8)){return nada();}let o=vec2f(230.-460.*q,(h1(n+s)-.5)*300.);return traco(o,o+vec2f(26.+50.*b.x,-2.),.6+1.2*b.z*b.z,mix(C1,C2,b.y)*sin(PI*q)*.9);`});
stat("CDAN",{c:[[.16,.62,1],[.80,.95,1],[1,.20,.12]],bri:.4,extra:`fn PO(i:u32,t:f32)->vec2f{return uni(-1.571+f32(i)*2.0944+.55*sin(t*.9))*1.55;}`,
mapa:`var o=vec2f(9.,0.);for(var i=0u;i<3u;i++){let c=PO(i,t);let q=p-vec3f(c,.25);o=un(o,vec2f(length(q)-.17,3.));o=un(o,vec2f(tor(ry(rx(q,1.1),t*3.+f32(i)),.29,.028),0.));}let z=p-vec3f(0.,0.,.32);return un(o,vec2f(abs(max(abs(z.x),abs(z.y))-.96)-.0+max(abs(z.z)-.05,0.)-.035,0.));`,
luz:`var c=vec3f(0.);for(var i=0u;i<3u;i++){let A=PO(i,t);let e=normalize(-A);let L=length(A)-.95;let v=q-A;let x=dot(v,e);let y=dot(v,vec2f(-e.y,e.x))+.030*sin(x*16.-t*14.);let m=sm(.12,.22,x)*sm(L+.06,L-.02,x);let h=fract(t*1.1+f32(i)*.33);let pu=ga(x-h*L,.10);c+=(C1*ga(y,.035)+C2*ga(y,.011))*m*(.55+1.3*pu)*gV+C3*cauda(length(vec2f(x-h*L,y)),.05)*m*.9*gV;let k=t-.75-.35*f32(i);c+=tiro(q,A*1.7,A,.55+.35*f32(i),.75+.35*f32(i),C3);if(k>0.){c+=C3*anel(length(v),k/.4,.1,.35,2.)*.8;}}return c;`});
stat("ARM",{c:[[1,.70,.24],[.80,.36,.10]],bri:.1,esc:`return 1.;`,np:260,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<4;i++){let f=f32(i);let s=select(-1.,1.,(i&1)==1);let k=vem((t-.12-.13*f)/.20);if(k<=0.){continue;}var q=p-vec3f(s*2.9*(1.-k),-.66+.43*f,.62+.05*f);q.z+=.30*q.x*q.x;let w=1.02-.09*f;let d=cx2(vec2f(q.x,q.y-.10+.24*abs(q.x)),vec2f(w,.165))-.02;o=un(o,vec2f(ext(d,q.z,.075,.045)*.8,0.));o=un(o,vec2f(ext(abs(d+.05)-.016,q.z-.075,.018,.01)*.8,1.));o=un(o,vec2f(length(vec3f(abs(q.x)-w+.13,q.y-.10+.24*abs(q.x),(q.z-.07)))-.040,1.));}return o;`,
luz:`var c=vec3f(0.);for(var i=0;i<4;i++){let f=f32(i);let k=t-.31-.13*f;if(k>0.){let y=q.y+.62-.43*f;c+=C1*ga(y,.10)*exp(-k*11.)*ga(q.x,1.3)*1.1+C1*anel(length(q*vec2f(1.,1.6)-vec2f(0.,(-.62+.43*f)*1.6)),k/.4,.5,.8,1.8)*.5;}}let x=q.x+q.y*.5-(-2.4+5.2*sat((t-1.05)/.45));return c+BR*ga(x,.07)*sm(1.05,.9,max(abs(q.x),abs(q.y)))*.8;`,
grao:`let r=i%4u;let f=f32(r);let s=select(-1.,1.,i%8u>3u);return fagulha(n,a,b,t-.31-.13*f,vec2f(s*150.,-95.+64.*f),380.,220.,.6,mix(C2,C1,b.z));`});
stat("BAR",{c:[[.12,.52,1],[.62,.92,1]],bri:.16,
mapa:`let l=length(p);let h=colmeia(p.xy/(1.+.30*p.z)*2.0);let r=sm(.085,.045,h.x);let d=max(l-1.42-.022*r,-p.z-.15);return vec2f(max(d,1.36-l)*.8,select(2.,3.,r>.5));`,
luz:`let l=length(q);let h=colmeia(q/(1.+.30*sqrt(max(2.0-l*l,0.)))*2.0);var c=vec3f(0.);let y=-1.6+3.4*fract((t-.15)*.75);c+=C1*sm(.10,.0,h.x)*ga(q.y+y,.22)*step(l,1.4)*.8*gV;for(var i=0;i<2;i++){let T=.85+.6*f32(i);let H=select(vec2f(.95,-.35),vec2f(.80,.55),i==1);c+=tiro(q,H*2.6,H,T-.22,T,vec3f(1.,.22,.12));let k=t-T;if(k>0.){let e=length(q-H);let ce=length(h.yz/2.0*(1.+.30*.6)-H);c+=(C2*sm(.10,.0,h.x)*1.5+C1*.35)*ga(ce-k*2.4,.35)*exp(-k*3.)*step(l,1.42)+clar(q-H,.10*exp(-k*10.),C1)*.8;}}return c+C1*ga(l-1.42,.025)*.5*gV*(1.-gX);`});
stat("RD",{c:[[.20,1,.72],[.90,1,.95],[1,.22,.10]],bri:.3,
mapa:`let q=p-vec3f(0.,.02,.78);var o=escudo3(q,1.06);var z=q;z.z+=.18*dot(z.xy,z.xy);for(var i=0;i<2;i++){let y=-.36+.42*f32(i)+.06*sin(t*6.-f32(i));o=un(o,vec2f(ext(chev(vec2f(z.x,.24-(z.y-y)),.42,.30)-.075,z.z-.06,.06,.03),4.));}return o;`,
luz:`var c=vec3f(0.);for(var i=0;i<2;i++){let T=.80+.65*f32(i);let H=vec2f(.35,-.15+.3*f32(i));c+=tiro(q,H+vec2f(2.1,-.7+.9*f32(i)),H,T-.24,T,C3)*1.4;let k=t-T;if(k>0.){c+=clar(q-H,.12*exp(-k*9.),C1)+C1*anel(length(q-H),k/.55,.1,1.,2.6);c+=tiro(q,H*.9,vec2f(0.),T,T+.12,C3)*.25;}}return c;`});
stat("INVIS",{c:[[.50,.26,1],[.80,.70,1]],bri:0,
rosto:`let n=nv(w*.26+vec2f(.1,t*.02)).r*.8+nv(w*.8).a*.2;let k=sm(.30,1.15,t)*sm(2.75,2.15,t)*1.1;let m=sm(k-.04,k+.04,n+.01);let y=ga(n-k,.05)*step(.02,k)*step(k,1.05);let on=.5+.5*sin(w.x*26.+w.y*18.+8.*n-t*7.);s=vec4f(s.rgb*m+(C1*.10*pow(on,6.)+C2*y*1.2)*s.a,s.a*mix(.10,1.,m));`,
luz:`let b=max(abs(q.x),abs(q.y));let n=nv(vec2f(atan2(q.y,q.x)*.3,t*.35));var c=C1*(ga(b-.85+.05*(n.r-.5),.02)*n.g*1.3+cauda(b-.85,.05)*.16)*gV;let f=jan(.15,.35,1.5,1.9,t);let ab=.34*(1.-sm(.75,1.05,t))+.012;let x=q.x/.78;if(abs(x)<1.){let h=ab*(1.-x*x);let d=abs(q.y)-h;c+=f*(C2*ga(d,.022)*1.1+C1*cauda(d,.06)*.45)*sm(1.,.9,abs(x))+f*step(d,0.)*(C1*ga(length(q)-.17,.03)*1.3+C2*ga(length(q),.07)*1.4);}let s=dot(q,vec2f(.7071,.7071));let u0=dot(q,vec2f(.7071,-.7071));c+=f*sm(.95,1.1,t)*(C2*ga(s,.020)+C1*cauda(s,.05)*.4)*sm(.95,.8,abs(u0));return c;`,
grao:`let L=.7+.6*a.z;let q=(t-.35-.8*a.x)/L;if((q<0.)||(q>1.)){return nada();}let o=vec2f((b.x-.5)*250.,(b.y-.5)*250.)+vec2f(30.*sin(n+t*2.),-60.*q)*q;return traco(o,o+vec2f(0.,3.),.7+1.4*b.z*b.z,mix(C1,C2,b.y)*sin(PI*q)*1.2);`});
/* ---- poder e suporte ---- */
stat("INVEST",{c:[[1,.76,.14],[1,.40,.04]],bri:.4,np:384,
mapa:`let q=ry(p-vec3f(0.,0.,.80),.55*sin(t*2.6));var o=vec2f(ext(raio2(q.xy/vec2f(1.05,1.12))*1.0-.03,q.z,.13,.05)*.8,0.);let g=rx(p,.36);let r=rep(g.xz,5.,-t*2.8);let e=vec3f(r.y,g.y,r.x-1.50);let z=rz(e,t*3.);return un(o,vec2f(ext(sEstrela(z.xy,5.,.17,.075),z.z,.045,.02)*.8,1.));`,
luz:`let k=t-.30;return C1*(ga(length(q),.75)*.30*gV*(1.+.35*sin(t*22.)))+C1*anel(length(q),k/.6,.4,1.5,3.);`,
grao:`let c=i/48u;let g=f32(c)*.785+floor(t*7.)*1.7;return gRaio(i,c,uni(g)*(70.+30.*a.x*0.),uni(g+.5)*235.,t,mix(C1,C2,.35),2.6,gV);`});
stat("AURA",{c:[[.40,1,.12],[.86,1,.48]],bri:.36,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<3;i++){let k=fract((t-.1)*.62+f32(i)/3.);let y=1.35-2.6*k;let R=1.30+.16*sin(k*PI);o=un(o,vec2f(torY(rx(p-vec3f(0.,y,0.),.10),R,.040*sin(PI*k)+.001),select(0.,3.,(i&1)==1)));}let s=vem((t-.75)/.5);let q=p-vec3f(0.,mix(.2,-1.42,s),.35);return un(o,vec2f(length(q)-.24*s+select(9.,0.,s>.01),3.));`,
tras:`let x=q.x;let n=nv(vec2f(x*.42,q.y*.12+t*.75));let n2=nv(vec2f(x*1.1,q.y*.22+t*1.4));let co=ga(x,1.05)*sm(1.65,1.1,q.y)*sm(-2.1,-.6,q.y);return (C1*(.10+.42*ven(n.r)+.30*n.a*n2.r)+C2*ven(n2.g)*.34)*co*gV;`,
luz:`let s=vem((t-.75)/.5);let v=q-vec2f(0.,mix(.2,-1.42,s)*1.05);let n=nv(vec2f(q.x*.5,q.y*.13+t*.9));return clar(v,.10*s*sm(2.6,2.2,t),C1)*.8+C1*ven(n.g)*ga(q.x,.9)*.16*gV+C2*anel(length(v),(t-1.25)/.6,.15,.6,2.4);`});
stat("RAIVA",{c:[[1,.19,.02],[1,.62,.12],[1,.93,.66]],bri:.18,
pose:`let k=exp(-fract((t-.3)*1.65)*7.)*step(.3,t)*gV;return vec4f(.03*k*sin(t*80.),.02*k*cos(t*70.),0.,1.+.07*k);`,
mapa:`var o=vec2f(9.,0.);let x=abs(p.x)-1.32;for(var i=0;i<3;i++){let k=fract((t-.1)*.85+f32(i)/3.);let y=.95-2.1*k;o=un(o,vec2f(ext(chev(vec2f(x,p.y-y),.20,.17)-.055,p.z-.35,.055,.025)+.05*(1.-sin(PI*k)),0.));}return o;`,
tras:`var c=C1*ga(length(q),1.1)*.25*gV;for(var i=0;i<4;i++){let f=f32(i);let h=fogoU(q,(f-1.5)*.52,1.0,.55,2.5+.5*sin(t*4.+f*2.),f*.31,C1*.55,mix(C1,C2,.35),C2);c+=h.rgb*.85*gV;}return c;`,
pinta:`var o=vec4f(0.);for(var i=0;i<3;i++){let f=f32(i);let h=fogoU(q,(f-1.)*.60,1.12,.40,1.05+.25*sin(t*5.+f*2.),f*.27+.5,C1*.7,C1,C2);o=por(o,h,.80*gV);}return o;`,
rosto:`let k=exp(-fract((t-.3)*1.65)*5.)*step(.3,t);s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.5)))*vec3f(2.2,.45,.25),.65*gV)+C1*s.a*(.06+.25*k)*gV,s.a);`,
luz:`let k=fract((t-.3)*1.65);return C1*anel(length(q),k/.8,.8,.9,2.6)*gV*step(.3,t);`,
grao:`return gSobe(n,a,b,t,mix(C1,C2,b.y),165.);`});
stat("DESC",{c:[[.58,.20,1],[1,.30,.85]],bri:.35,np:384,
pose:`let k=gV;return vec4f(.045*k*sin(t*37.),.035*k*sin(t*43.+1.),.07*k*sin(t*19.),1.);`,
mapa:`let r=length(p.xy);let rr=clamp(r,.28,1.75);let s=TAU/3.;let a=atan2(p.y,p.x)-rr*2.3+t*7.;let d=(fract(a/s+.5)-.5)*s*r/sqrt(1.+5.3*r*r);let z=p.z-(1.05-.75*rr)-.12*sin(r*6.-t*9.);let w=.05+.075*rr;let e=length(vec2f(d,z*.9))-w;return vec2f(max(e,abs(r-1.02)-.74)*.42,select(0.,3.,abs(z)<w*.33));`,
luz:`let r=length(q);let n=nv(gira(q,r*1.6-t*2.4)*.35);return (C1*(ven(n.r)*.55+.10)+C2*ven(n.g)*.40)*ga(r-.95,.60)*gV+C1*clar(q,.08,C1)*.35*gV;`,
grao:`if(i<192u){let c=i/48u;let g=f32(c)*1.57+floor(t*7.)*2.1;return gRaio(i,c,uni(g)*60.,uni(g+1.)*230.,t,mix(C1,C2,.4),2.2,gV);}return gOrb(n,a,b,t,120.+100.*a.y,mix(C1,C2,b.y),-7.);`});
stat("ACEL",{c:[[.14,.68,1],[.82,.98,1]],bri:.4,
pose:`let k=jan(.55,.63,.70,.82,t)+jan(1.15,1.23,1.30,1.42,t);return vec4f(.42*k,0.,.05*k,1.);`,
mapa:`var o=vec2f(tor(p-vec3f(0.,0.,-.42),1.36,.050),0.);let r=rep(p.xy,12.,0.);o=un(o,vec2f(cx3(vec3f(r.x-1.24,r.y,p.z+.42),vec3f(.07,.018,.03),.01),1.));let a=t*9.;o=un(o,vec2f(cap(p-vec3f(0.,0.,-.42),vec3f(0.),vec3f(uni(a)*1.2,0.),.045,.02),3.));let y=abs(p.y)-1.08;let u0=p.x-t*3.4;let c=u0-.52*round(u0/.52);return un(o,vec2f(max(ext(seg2(vec2f(c,abs(y)),vec2f(.12,0.),vec2f(-.06,.17))-.045,p.z-.30,.05,.02),abs(p.x)-1.5),3.));`,
tras:`var c=C1*ga(length(q),1.2)*.16*gV;for(var i=1;i<6;i++){let e=pose(t-.03*f32(i));let s=rosto0(q-e.xy+vec2f(.03*f32(i),0.),0.,0.,0.);c+=C1*(dot(s.rgb,vec3f(.7))+.03*s.a)*(1.-f32(i)*.16)*sm(.02,.15,length(e.xy-pose(t).xy));}return c;`,
luz:`let n=nv(vec2f(q.x*.10-t*1.6,q.y*1.3));return (C1*ven(n.g)*.75+C2*ven(n.r)*n.a*.5)*sm(1.25,.5,abs(q.y))*sm(.3,1.3,abs(q.x))*gV*.8;`,
grao:`let L=.28+.3*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let s=floor(p0)*3.;let t0=t-q*L;if((t0<.15)||(t0>2.0)){return nada();}let o=vec2f(-250.+500.*q,(h1(n+s)-.5)*330.);return traco(o,o-vec2f(22.+60.*b.x,0.),.6+1.3*b.z*b.z,mix(C1,C2,b.y)*sin(PI*q));`});
stat("TRD",{c:[[.18,1,.66],[1,.78,.26]],bri:.4,
giro:`let k=sm(.75,1.25,t);return cos(PI*k*2.);`,
mapa:`let q=rx(p-vec3f(0.,0.,.30),.0);let g=t*3.1;let a=seta3(q,1.36,g,.95,.060);let b=seta3(q,1.36,g+PI,.95,.060);return un(vec2f(a,0.),vec2f(b,1.));`,
rosto:`let k=sm(.75,1.25,t);s=vec4f(mix(s.rgb,s.rgb.zxy*1.25,sm(.45,.55,k)*sm(2.7,2.2,t))+C1*s.a*ga(k-.5,.18)*1.1,s.a);`,
luz:`let k=t-1.0;let g=t*3.1;let r=length(q);let a=atan2(q.y,q.x);var c=vec3f(0.);for(var i=0;i<2;i++){let h=fract((a-g-PI*f32(i)-.95)/TAU);c+=select(C1,C2,i==1)*ga(r-1.36,.07)*pow(h,2.5)*sm(1.,.97,h)*.55*gV;}return c+C1*anel(r,k/.6,.5,1.2,3.)+C2*anel(r,(k-.1)/.6,.4,1.,2.);`,
grao:`if(i<140u){return fagulha(n,a,b,t-1.,vec2f(0.),480.,40.,.8,mix(C1,C2,step(.5,b.z)));}return gOrb(n,a,b,t,204.,mix(C1,C2,step(.5,b.y)),3.1);`});
stat("TROC",{c:[[.20,1,.72],[1,.84,.42]],bri:.4,extra:`fn OB(i:i32,t:f32)->vec3f{let g=t*4.2+f32(i)*PI;return rz(vec3f(cos(g)*1.38,0.,sin(g)*1.10),-.42+.0*t);}`,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<2;i++){let c=OB(i,t);let q=p-c;o=un(o,vec2f(length(q)-.23,select(3.,4.,i==1)));o=un(o,vec2f(tor(ry(rx(q,1.),t*5.),.35,.026),select(0.,1.,i==1)));}o=un(o,vec2f(torY(rx(p-vec3f(0.,-1.30,0.),.28),.95*vem((t-.1)/.3),.042),0.));return un(o,vec2f(torY(rx(p-vec3f(0.,1.30,0.),-.28),.95*vem((t-.1)/.3),.042),1.));`,
rosto:`let n=nv(w*vec2f(.18,.9)+vec2f(0.,t*.8)).r;let k=sm(.4,.7,t)*sm(2.6,2.2,t);let b=.5+.5*sin(w.y*46.+t*20.);s=mix(s,vec4f(mix(C1,C2,sm(-.8,.8,w.y))*(dot(s.rgb,vec3f(.8))+.03)*(.5+b),s.a*.42),k*(.45+.45*step(.55,n)));`,
luz:`var c=vec3f(0.);for(var i=0;i<2;i++){let co=select(C1,C2,i==1);for(var j=1;j<9;j++){let e=OB(i,t-.028*f32(j));let f=1.-f32(j)*.11;c+=co*ga(length(q-e.xy),.17*f)*.20*f*step(select(-.2,9.,max(abs(q.x),abs(q.y))>.84),e.z+9.*step(.84,max(abs(q.x),abs(q.y))))*gV;}}let n=nv(vec2f(q.x*.5,q.y*.15+t*1.1));return c+mix(C1,C2,sm(-1.,1.,q.y))*ven(n.g)*ga(abs(q.x)-.85,.35)*sm(1.35,1.2,abs(q.y))*.55*gV;`});
stat("REVV",{c:[[.42,1,.84],[1,.86,.46]],bri:.14,np:260,
mapa:`let ab=vem((t-.22)/.55)+.06*sin(t*4.)*sm(.8,1.,t);var o=asa((p-vec3f(0.,.08,-.18))/1.34,ab);o=vec2f(o.x*1.34,o.y);let y=mix(-2.4,-1.26,vem((t-.35)/.35))+.03*sin(t*3.);return un(o,vec2f(torY(rx(p-vec3f(0.,y,.10),.34),.52,.060),4.));`,
tras:`let e=abs(q.x)-.35-.22*(q.y+2.2);let n=nv(vec2f(q.x*.55/(q.y+3.2)*2.,t*.10));return (mix(C2,BR,.5)*sm(.25,-.55,e)*(.16+.5*pow(n.r,3.))*sm(1.7,-1.9,q.y)+C1*ga(length(q),1.2)*.22)*gV;`,
rosto:`s=vec4f(s.rgb+mix(C1,C2,.4)*s.a*(.05+.55*puls(t,.72,3.5)),s.a);`,
luz:`let k=t-.72;return clar(q-vec2f(0.,-1.28),.10*jan(.5,.7,.9,1.3,t),C2)+C1*anel(length(q),k/.7,.6,1.5,3.)+C2*anel(length(q),(k-.1)/.7,.5,1.3,2.);`,
grao:`if(i<46u){let q=t-.5-.9*a.x;let D=1.5;if((q<0.)||(q>D)){return nada();}let o=vec2f((b.x-.5)*420.+26.*sin(q*3.+n),-190.+(120.+60.*b.y)*q);return placa(o,9.+9.*b.z,1.2*sin(q*3.+n)+n,.42,mix(vec3f(.80,.92,.95),C1,.3*a.y),5.,sm(D,D*.6,q)*sm(0.,.2,q)*.95,1.,0.);}return gSobe(n,a,b,t,mix(C1,C2,b.y),190.);`});
stat("REGEN",{c:[[.18,1,.42],[.28,.82,1]],bri:.42,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<5;i++){let f=f32(i);let k=fract((t-.1)*.50+f/5.);let g=f*2.51+t*2.6;let q=p-vec3f(cos(g)*1.22,1.25-2.6*k,sin(g)*.95);let z=ry(q,t*2.2+f);let s=max(sin(PI*k),.02);o=un(o,vec2f(ext(mais(z.xy,.24*s)-.015,z.z,.06*s,.025*s),select(4.,3.,(i&1)==0)));}let y=1.18;return un(o,vec2f(torY(rx(p-vec3f(0.,y,0.),-.22),1.18,.036),0.));`,
tras:`let n=nv(vec2f(q.x*.5,q.y*.16+t*.55));return (C1*(.12+.50*ven(n.r))+C2*ven(n.g)*.40)*ga(q.x,1.05)*sm(1.3,.6,q.y)*sm(-1.9,-.5,q.y)*gV;`,
rosto:`let y=fract(t*.85-.1)*2.4-1.2;s=vec4f(s.rgb+C1*s.a*(ga(w.y+y,.12)*.55+.04)*gV,s.a);`,
luz:`let k=fract(t*.85);return C1*anel(length(q*vec2f(1.,3.6)-vec2f(0.,4.2)),k,.3,1.2,2.4)*gV;`});
stat("CURA",{c:[[.28,1,.26],[.88,1,.70]],bri:.5,
mapa:`let q=ry(p-vec3f(0.,.06*sin(t*3.),.85),.65*sin(t*2.1-.4));let d=ext(mais(q.xy,.68)-.05,q.z,.17,.07);let o=vec2f(d*.9,10.);let g=rx(p,.42);let r=rep(g.xz,8.,t*1.6);return un(o,vec2f(octa(vec3f(r.x-1.48,(g.y),r.y)*vec3f(1.,.55,1.),.10),0.));`,
tras:`let a=atan2(q.y,q.x);let n=nv(uni(a+t*.15)*.35);let r=length(q);return C1*(ga(r,1.1)*.34+ven(n.r)*ga(r-1.,.75)*.5)*gV;`,
rosto:`s=vec4f(s.rgb+C1*s.a*.16*gV,s.a);`,
luz:`let k=t-.38;let v=q;return clar(v,.16*jan(.2,.45,.6,1.1,t),C1)*.9+C1*(anel(length(q),k/.8,.4,1.7,3.4)+anel(length(q),(k-.18)/.8,.3,1.5,2.2))*.95;`,
grao:`if(i<40u){let L=1.+.5*a.z;let q=(t-.3-.9*a.x)/L;if((q<0.)||(q>1.)){return nada();}let o=vec2f((b.x-.5)*340.+20.*sin(q*6.+n),140.-300.*q);return placa(o,8.+9.*b.z,.3*sin(t*3.+n),1.,C1*1.5,10.,sin(PI*q),0.,0.);}return gSobe(n,a,b,t,mix(C1,C2,b.y),170.);`,
desenho:`if(k.x<10.5){let d=mais(q,.80);let m=sm(.07,-.07,d);return vec4f((c*.75+BR*.35)*m+c*exp(-max(d,0.)*6.)*sm(1.,.7,r)*.35,m*.4)*k.y;}`});
stat("CRIT",{c:[[1,.70,.12],[1,.26,.03],[1,.96,.76]],bri:.3,esc:`return vem((t-.52)/.16)*(1.+.04*sin(t*30.)*exp(-(t-.52)*4.));`,
mapa:`let q=p-vec3f(0.,0.,.62);let r=rep(q.xy,8.,.39+.25*t);let L=select(1.72,1.12,(i32(r.z)&1)==1);let k=sat(r.x/L);let w=.135*(1.-k)*sm(0.,.18,r.x+.15);let d=max(abs(r.y)*.9+abs(q.z)*1.1-w,r.x-L)*.62;return un(vec2f(d,0.),vec2f(octa(q,.40),3.));`,
pinta:`var o=golpe(q,.80,1.75,.075,.16,.75,C1);o=por(o,golpe(q,-.80,1.75,.075,.36,.75,C1),1.);return o;`,
luz:`let k=t-.52;return clar(q,.34*exp(-max(k,0.)*6.)*step(0.,k),C1)+C2*anel(length(q),k/.55,.3,1.8,4.)*1.2+C1*anel(length(q),(k-.06)/.55,.3,1.5,2.4)+C1*ga(length(q),.35)*.35*gV*step(.52,t);`,
pose:`let k=exp(-max(t-.52,0.)*8.)*step(.52,t)+.6*exp(-max(t-.18,0.)*12.)*step(.18,t);return vec4f(.07*k*sin(t*90.),.05*k*cos(t*83.),0.,1.);`,
grao:`return fagulha(n,a,b,t-.52-.03*a.x,vec2f(0.),760.,140.,1.1,mix(C2,C1,b.z));`});
stat("KARMA",{c:[[.55,.22,1],[.90,.74,1]],bri:.34,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<4;i++){let f=f32(i);let k=vem((t-.12-.12*f)/.30);if(k<=0.){continue;}let s=select(-1.,1.,(i&1)==1);let R=(.36+.30*f)*k;let q=rz(p-vec3f(0.,0.,1.05-.34*f),.785+s*(.5*(t-.8)*sm(.8,1.2,t)+1.2*(1.-k)));let d=abs(cx2(q.xy,vec2f(R)));o=un(o,vec2f(length(vec2f(d,q.z))-.034-.006*f,select(0.,3.,(i&1)==0)));}let g=ry(p-vec3f(0.,0.,1.10),t*2.5);return un(o,vec2f(octa(g*vec3f(1.,.75,1.),.17),3.));`,
rosto:`let f=.5+.5*sin(max(abs(w.x)+abs(w.y),0.)*22.-t*8.);s=vec4f(s.rgb+C1*s.a*pow(f,10.)*.55*gV,s.a);`,
luz:`let d=abs(q.x)+abs(q.y);let k=t-.75;return C1*(anel(d,k/.7,.6,1.5,3.)+anel(d,(k-.12)/.7,.5,1.4,2.))*1.1+clar(q,.09*gV,C1)*.6;`,
grao:`return gSuga(n,a,b,t,mix(C1,C2,b.y),260.,1.2);`});
stat("BYAK",{c:[[.70,.24,1],[1,.62,.90]],bri:.4,extra:`fn faixa(w:vec2f,k:f32)->f32{let x=abs(w.x);var d=9.;d=min(d,select(9.,abs(w.y+.62-.18*x-.42*x*x),x<k*1.0));let y=w.y+.62;d=min(d,select(9.,length(vec2f(x-.46-.10*sin(y*2.6),0.)),(y>.18)&&(y<k*1.6-.4)));d=min(d,select(9.,length(vec2f(x-.70-.05*sin(y*3.),0.)),(y>.36)&&(y<k*1.6-.7)));d=min(d,select(9.,abs(w.y-.30+.35*x),(x>.10)&&(x<k*.9-.35)));return d;}`,
mapa:`let q=p-vec3f(0.,-.62,.34);let g=ry(q,.5*sin(t*2.));return un(vec2f(octa(g*vec3f(1.,.68,1.25),.20),3.),vec2f(length(vec2f(abs(abs(q.x)+abs(q.y)*.68-.30)*.8,q.z+.10))-.022,1.));`,
rosto:`let k=vem((t-.45)/.9);let d=faixa(w,k);let b=max(abs(w.x),abs(w.y));let m=sm(.80,.77,b);s=vec4f(s.rgb+(C1*ga(d,.030)*1.6+C2*ga(d,.011)*1.3+C1*cauda(d,.07)*.35)*m*gV*(.8+.2*sin(t*6.)),s.a);`,
luz:`let v=q-vec2f(0.,-.62);let k=t-.42;return clar(v,.13*gV*(.8+.2*sin(t*7.)),C1)*.9+C1*anel(length(v),k/.7,.15,1.4,3.)+C2*anel(length(v),(k-.12)/.7,.1,1.1,2.);`});
/* ---- marcas no inimigo ---- */
stat("JSELO",{c:[[.56,.20,1],[.24,.13,.42],[.30,1,.45]],ruim:1,bri:.3,esc:`return 1.;`,np:260,
mapa:`let k=vem((t-.12)/.40);var o=vec2f(9.,0.);let r=rep(p.xy,8.,.3927);let L=select(.72,.95,(i32(r.z)&1)==0);let x=r.x-mix(2.6,.98,k);let n=nv(p.xy*.6).r;let w=.15*sat(x/.75)+.012;let d=max(length(vec2f(r.y,p.z-.18))-w-.05*(n-.5),max(-x,x-L))*.62;o=un(o,vec2f(d,7.));o=un(o,vec2f(tor(rz(p-vec3f(0.,0.,.18),t),1.02,.045+.02*sin(atan2(p.y,p.x)*8.+t*8.))+select(9.,0.,k>.7),0.));let q=p-vec3f(0.,0.,.55);return un(o,vec2f(max(tor(q,.42*k+.01,.05),0.*q.z)+select(9.,0.,t>.45),3.));`,
luz:`let k=t-.50;var c=C1*anel(length(q),k/.6,.4,1.2,3.);c+=C1*cauda(abs(length(q)-.42),.06)*.35*gV*step(.45,t);for(var i=0;i<2;i++){let T=.95+.55*f32(i);let A=vec2f(select(-.45,.45,i==1),2.2);let B=vec2f(A.x*.6,.55);c+=tiro(q,A,B,T-.30,T,C3);let z=t-T;if(z>0.){c+=mix(C3,C1,sm(0.,.12,z))*anel(length(q-B),z/.4,.05,.45,2.4)*1.3;}}return c;`,
rosto:`let n=nv(w*.5);let k=vem((t-.4)/.6);let b=max(abs(w.x),abs(w.y));s=vec4f(mix(s.rgb,vec3f(.012,.008,.022),.75*k*sm(.45,.95,b+.45*(n.r-.5))*gV)+C1*s.a*.05*gV,s.a);`,
grao:`if(i<90u){let w=i%2u;let T=select(.95,1.50,w==1u);return fagulha(n,a,b,t-T,vec2f(select(-40.,40.,w==1u),82.),260.,120.,.6,mix(C3,C1,step(.5,b.z)));}return gSuga(n,a,b,t,mix(C1,C2,.6*b.y),270.,.8);`});
stat("MARC",{c:[[1,.26,.05],[1,.78,.36]],ruim:1,bri:.2,esc:`return 1.;`,np:300,extra:`fn SO(i:i32)->vec2f{return array<vec2f,5>(vec2f(-.42,-.38),vec2f(.44,-.12),vec2f(-.20,.42),vec2f(.40,.46),vec2f(.02,-.02))[i];}fn ST_(i:i32)->f32{return .16+.17*f32(i)+.10*f32(i==4);}`,
pose:`var x=vec2f(0.);for(var i=0;i<5;i++){let k=t-ST_(i);if(k>0.){x-=SO(i)*exp(-k*11.)*.20*cos(k*40.);}}return vec4f(x,.4*x.x,1.);`,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<5;i++){let k=t-ST_(i);if(k<0.){continue;}let R=select(.20,.40,i==4)*vem(k/.12);let q=p-vec3f(SO(i),.10);o=un(o,vec2f(tor(q,R,.026+.03*exp(-k*6.)),select(0.,3.,i==4)));}let q=rz(p-vec3f(0.,0.,.34),t*1.2);let k=vem((t-1.0)/.3);let r=rep(q.xy,4.,.785);return un(o,vec2f(cx3(vec3f(r.x-1.22*k,r.y,q.z),vec3f(.13,.045,.05),.03)+select(9.,0.,k>.01),1.));`,
rosto:`for(var i=0;i<5;i++){let k=t-ST_(i);if(k>0.){let v=w-SO(i);let l=length(v);let R=select(.20,.38,i==4);let ra=rachas(v*1.5,1.1*R*3.,f32(i));s=vec4f(s.rgb*(1.-.72*sm(R,R*.4,l)*gV)+(C1*ra*sm(R*2.6,R*.6,l)*1.4+C1*ga(l,R*.7)*exp(-k*4.)*.8)*s.a*gV,s.a);}}`,
luz:`var c=vec3f(0.);for(var i=0;i<5;i++){let k=t-ST_(i);if(k>0.){let v=q-SO(i);c+=clar(v,select(.13,.26,i==4)*exp(-k*12.),C1)+C2*anel(length(v),k/.38,.10,select(.55,1.6,i==4),select(2.4,4.,i==4))*1.1;}}return c;`,
grao:`let j=i32(i%5u);return fagulha(n,a,b,t-ST_(j),SO(j)*150.,select(380.,620.,j==4),180.,.7,mix(C1,C2,b.z));`});
stat("RAJ",{c:[[.03,.40,1],[.46,.92,1]],ruim:1,bri:.35,np:360,esc:`return 1.;`,extra:`fn TR(i:i32)->f32{return .30+.42*f32(i);}`,
pose:`var x=vec2f(0.);for(var i=0;i<3;i++){let k=t-TR(i);if(k>0.){x+=vec2f(-.07,.08)*exp(-k*9.)*cos(k*44.);}}return vec4f(x,0.,1.);`,
mapa:`var o=vec2f(9.,0.);let g=rx(rz(p,-.30),1.12);for(var i=0;i<3;i++){let k=t-TR(i);if(k<0.){continue;}let a=t*2.7+f32(i)*2.0944;let q=g-vec3f(uni(a)*1.42,0.);o=un(o,vec2f(length(q)-.150*elast(k*1.1),4.));}return un(o,vec2f(tor(g,1.42*vem((t-.30)/.35)+.01,.016)+select(9.,0.,t>.30),3.));`,
pinta:`let k=t-.30;if(k<0.){return vec4f(0.);}var pu=1.;for(var i=0;i<3;i++){pu+=.16*puls(t,TR(i),6.)+.09*step(TR(i),t);}let R=.50*vem(k/.18)*pu*sm(2.7,2.3,t);if(R<.03){return vec4f(0.);}let v=gira(q,.12)*vec2f(.88,1.10);let l=length(v)/R;let a=atan2(v.y,v.x);let z=sqrt(max(1.-l*l,0.));let e=v/R/(.55+.6*z);let n=nv(gira(e,t*1.1+.9*(1.-l))*.34+vec2f(t*.10,0.));let n2=nv(gira(e,-t*1.7)*.62+n.rg*.12);let fi=ven(n.g)*.75+ven(n2.r)*.55;
 var c=mix(vec3f(.004,.045,.26),C1*.95,sm(.15,.95,n.r*.6+n2.a*.5+.25*z));c+=C2*fi*.75;c+=C2*pow(sat(1.-z),3.)*1.25;let nu=ga(l,.40+.06*n2.g);c=mix(c,vec3f(1.55,1.75,1.9),sat(nu*1.25));c+=BR*ga(length(v/R-vec2f(-.42,-.48))*1.,.13)*.55;
 let m=sm(1.+1.4*PX/R,1.-1.4*PX/R,l);let fo=max(l-1.,0.);let li=nv(uni(a+t*.5)*.45+vec2f(fo*.6-t*.6,0.));let h=(C2*ga(fo,.05)*.8+C1*cauda(fo,.16)*.55+mix(C1,C2,.4)*sm(.10,-.12,fo-.42*li.r*li.r)*li.b*.9)*(1.-m);return vec4f(c*m+h,m);`,
rosto:`let l=length(w);s=vec4f(mix(s.rgb,s.rgb*vec3f(.55,.80,1.35),.6*gV)+(C1*ga(l,.80)*.55+C2*ga(l,.55)*.10)*s.a*gV*step(.30,t),s.a);`,
luz:`var c=vec3f(0.);for(var i=0;i<3;i++){let T=TR(i);let A=vec2f(1.75-.55*f32(i),-2.4);c+=tiro(q,A,vec2f(0.),T-.24,T,C1)*1.7;let k=t-T;if(k>0.){c+=clar(q,.24*exp(-k*9.),C1)+C2*anel(length(q),k/.55,.35,1.75,3.6)+C1*anel(length(q),(k-.07)/.55,.3,1.4,2.4);}}return c;`,
grao:`if(i<144u){let c=i/48u;let g=f32(c)*2.09+floor(t*7.)*1.3;return gRaio(i,c,uni(g)*70.,uni(g+.6)*205.,t,mix(C1,C2,.4),2.2,gV*step(.3,t));}let j=i32(i%3u);return fagulha(n,a,b,t-TR(j),vec2f(0.),520.,60.,.9,mix(C1,C2,b.z));`});
stat("CAOS",{c:[[1,.13,.58],[1,.74,.93],[.60,.14,1]],ruim:1,bri:.4,
pose:`return vec4f(.02*gV*sin(t*61.),.02*gV*cos(t*53.),0.,1.);`,
mapa:`let q=p-vec3f(0.,0.,.70);let a=rz(q,t*1.3);let b=rz(q,-t*1.0+.39);let r=rep(a.xy,4.,0.);let e=rep(b.xy,4.,0.);let j=1.+.16*sin(t*23.+r.z*2.);let k=sat(r.x/(1.30*j));let k2=sat(e.x/1.0);let d=max(abs(r.y)+abs(a.z)*1.3-.26*(1.-k),r.x-1.30*j)*.6;let d2=max(abs(e.y)+abs(b.z-.06)*1.3-.20*(1.-k2),e.x-1.0)*.6;var o=un(vec2f(d,0.),vec2f(d2,1.));return un(o,vec2f(length(q-vec3f(0.,0.,.10))-.21-.03*sin(t*20.),4.));`,
luz:`let a=atan2(q.y,q.x);let l=length(q);let n=nv(uni(a+t*.6)*.4+vec2f(0.,t*.2));var c=(C1*ven(n.r)*.55+C2*ven(n.g)*.30)*ga(l-1.,.45)*gV+clar(q,.12*gV*(.8+.2*sin(t*25.)),C1);let k=t-1.15;return c+C3*anel(l,k/.5,.2,1.2,3.)*1.3;`,
grao:`if(i<90u){return fagulha(n,a,b,t-1.15,vec2f(0.),420.,80.,.7,mix(C3,C2,b.z));}return gOrb(n,a,b,t,150.+50.*a.y,mix(C1,C2,b.y),5.);`});
stat("SCOUT",{c:[[.30,1,.22],[.70,.85,.78],[1,.30,.20]],ruim:1,bri:.12,esc:`return 1.;`,
mapa:`let k=vem((t-.12)/.35);let q=ry(p-vec3f(.16+2.4*(1.-k),-.10,.92),-.24+.05*sin(t*2.));let d=cx2(q.xy-vec2f(-.02,0.),vec2f(.46,.26))-.16;var o=vec2f(ext(d+.05,q.z,.025,.02),2.);o=un(o,vec2f(ext(abs(d+.025)-.045,q.z,.055,.03),1.));let e=q-vec3f(.80,.02,-.18);o=un(o,vec2f(cx3(e,vec3f(.15,.34,.26),.09),1.));o=un(o,vec2f(tor(ry(e-vec3f(.16,0.,0.),1.571),.17,.045),7.));o=un(o,vec2f(length(e-vec3f(0.,-.22,.27))-.05,11.));return un(o,vec2f(cap(e,vec3f(0.,-.3,0.),vec3f(.04,-.72,-.05),.022,.014),7.));`,
luz:`let k=vem((t-.12)/.35);let v=q-vec2f(.14+2.4*(1.-k),-.10);let d=cx2(v,vec2f(.44,.24))-.12;let m=sm(.02,-.05,d)*gV;let l=length(v*vec2f(1.,1.));let a=atan2(v.y,v.x);let sw=fract((a-t*4.)/TAU);var c=C1*m*(pow(sw,5.)*.8+ga(l-.16,.010)+ga(l-.29,.010)*.8+ga(v.x,.006)*.5+ga(v.y,.006)*.5+step(.62,h1(floor(v.y*24.)+floor(t*9.)*7.))*step(.24,v.x)*sm(.44,.24,v.x)*.6*step(.4,fract(v.x*26.)));let b=abs(q);let co=max(b.x,b.y);let br=ga(co-1.06,.016)*step(.62,min(b.x,b.y))*sm(1.09,1.05,co);let g=jan(.5,.65,2.1,2.5,t)*(.6+.4*step(.5,fract(t*5.)));c+=C1*br*g*1.6;let y=fract(t*.8)*2.2-1.1;c+=C1*(ga(q.y-y,.014)*.9+sm(.35,0.,q.y-y+.35)*step(q.y,y)*.10*step(y-.35,q.y))*step(co,.86)*gV;return c;`,
rosto:`s=vec4f(mix(s.rgb,C1*dot(s.rgb,vec3f(.55)),.35*gV),s.a);`,
grao:`return gCai(n,a,b,t,C1*.5*step(.6,b.x),170.);`});
stat("TOON",{c:[[1,.80,.10],[1,.14,.34],[.12,.70,1]],ruim:1,bri:0,np:80,
pose:`let k=t-.16;return vec4f(0.,0.,.22*exp(-max(k,0.)*5.)*sin(k*30.)*step(0.,k),1.+.18*exp(-max(k,0.)*6.)*cos(k*26.)*step(0.,k));`,
tras:`return vec3f(0.);`,
pinta:`var o=vec4f(0.);let s=max(gE*sm(2.65,2.45,t),.001);if(s<.02){return o;}let v=q/s;let e=PX/s;let PT=vec3f(.03,.015,.05);let r1=gira(v,.14*sin(t*7.));
 let b0=sEstrela(r1,15.,1.72,1.16);let h=sEstrela(r1,15.,1.52,1.02);let fu=max(b0,.80-max(abs(q.x),abs(q.y)));o=por(o,vec4f(PT,1.)*sm(e,-e,max(b0-.05,.80-max(abs(q.x),abs(q.y)))),1.);o=por(o,vec4f(C2,1.)*sm(e,-e,fu),1.);
 let po=length(fract(gira(v,.6)*8.)-.5)-.38*sat((length(v)-.9)*1.6);o=por(o,vec4f(mix(C1,C1*.72+vec3f(.10,0.,0.),sm(.08,-.08,po)),1.)*sm(e,-e,max(h,.82-max(abs(q.x),abs(q.y)))),1.);
 // contagem: três bolas que acendem uma a uma
 for(var i=0;i<3;i++){let f=f32(i);let T=.60+.42*f;let k=t-T;let c=v-vec2f((f-1.)*.50,1.02-.03*sin(t*9.+f));let pu=1.+.55*exp(-max(k,0.)*8.)*step(0.,k);let d=length(c)-.20*pu;o=por(o,vec4f(PT,1.)*sm(e,-e,d-.055),1.);let co=select(vec3f(.96),C2,k>0.);o=por(o,vec4f(co,1.)*sm(e,-e,d),1.);o=por(o,vec4f(1.)*sm(e,-e,length(c-vec2f(-.06,-.07))-.05),.95);}
 // engrenagem de aviso no canto
 let g=v-vec2f(.98,-.98);let z=gira(g,.2*sin(t*12.));let ex=sEstrela(z,9.,.42,.27);o=por(o,vec4f(PT,1.)*sm(e,-e,ex-.05),1.);o=por(o,vec4f(C3,1.)*sm(e,-e,ex),1.);let m=min(cx2(z-vec2f(0.,-.05),vec2f(.030,.11))-.012,length(z-vec2f(0.,.14))-.042);return por(o,vec4f(1.)*sm(e,-e,m),1.);`,
grao:`let j=i%3u;let T=.60+.42*f32(j);let q=t-T;if((q<0.)||(q>.55)){return nada();}let g=n*2.4;let o=vec2f((f32(j)-1.)*75.,150.)+uni(g)*(30.+150.*vem(q/.5)*(.4+.6*b.x));return placa(o,(5.+8.*b.z)*sm(.55,.35,q),n+q*9.,1.,select(C1,C3,a.y>.5),10.,1.,0.,0.);`,
desenho:`if(k.x<10.5){let d=sEstrela(q,5.,.9,.42);let m=sm(.05,-.05,d);let n0=sm(.05,-.05,d+.18);return vec4f(mix(vec3f(.03,.015,.05),c,n0)*m,m);}`});
stat("FNOVA",{c:[[1,.34,.04],[1,.80,.30],[.50,.10,1]],ruim:1,bri:.2,np:260,
mapa:`let g=rx(ry(p,.35),1.12);var o=vec2f(tor(rz(g,t),1.36,.030),1.);let r=rep(g.xy,3.,t*2.6);return un(o,vec2f(length(vec3f(r.x-1.36,r.y,g.z))-.105,3.));`,
pinta:`let s=vem((t-.14)/.45)*(1.+.035*sin(t*9.)+.10*puls(t,1.15,5.))*sm(2.7,2.3,t);let R=.62*s;if(R<.02){return vec4f(0.);}let v=q*K;let a=astro(v,R*K,t*1.2,t*1.3,vec3f(.40,.030,.008),C1,C2);let fo=max(length(q)-R,0.);let an=atan2(q.y,q.x);let n=nv(uni(an+t*.2)*.35+vec2f(fo*.5-t*.35,0.));let c=(C1*cauda(fo,.10)*.95+C2*ga(fo,.035)*.9+C1*sm(.12,-.14,fo-.55*n.r*n.r)*n.b*1.2)*step(R*.97,length(q))*sm(1.7,.9,length(q));return vec4f(a.rgb*a.a*1.1+c*s,max(a.a,sat(.55*ga(fo,.10))*s));`,
rosto:`let l=length(w);s=vec4f(s.rgb+(C1*ga(l,.75)*.55+C2*ga(l,.6)*.12)*s.a*gV,s.a);`,
luz:`let k=t-1.15;let e=gira(q,.35)*vec2f(1.,2.4);return C3*anel(length(e),(t-.4)/.8,.4,1.4,2.4)*.8+C1*anel(length(q),k/.55,.6,1.1,3.4)*1.2;`,
grao:`let L=.6+.7*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.4)||(t0>2.0)){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s);let o=uni(g)*(90.+(30.+90.*b.x)*sin(PI*q*.8))+vec2f(-sin(g),cos(g))*q*70.*(b.y-.3);return traco(o,o+uni(g)*(4.+9.*b.z),.7+1.6*b.z*b.z,mix(C1,C2,b.y)*(1.-q)*1.8);`});
stat("IKAZ",{c:[[1,.08,.24],[1,.74,.82]],ruim:1,bri:.45,np:384,esc:`return 1.;`,
pose:`let k=t-.26;return vec4f(.09*exp(-max(k,0.)*8.)*sin(k*90.)*step(0.,k),.10*exp(-max(k,0.)*7.)*step(0.,k),0.,1.);`,
mapa:`let k=sat((t-.12)/.14);let q=p-vec3f(.02,mix(-3.2,-.06,k*k)+.015*sin(t*60.)*exp(-max(t-.26,0.)*4.),.48);let z=ry(q,.35*sin(t*2.4));var o=vec2f(ext(raio2(z.xy/vec2f(1.12,1.30))-.03,z.z,.12,.05)*.85,0.);o=un(o,vec2f(ext(raio2(z.xy/vec2f(1.12,1.30))+.10,z.z-.08,.07,.03)*.85,3.));return o;`,
rosto:`let ra=rachas(w-vec2f(.02,.1),1.5*vem((t-.26)/.4),3.);s=vec4f(s.rgb+(C1*ra*1.6+C1*ga(length(w),.6)*.16)*s.a*gV*step(.26,t),s.a);`,
luz:`let k=t-.26;if(k<0.){return vec3f(0.);}let e=vec2f(q.x,(q.y-.95)*3.6);return clar(q-vec2f(0.,.1),.34*exp(-k*8.),C1)+C2*anel(length(e),k/.6,.3,1.7,3.6)+C1*anel(length(q),(k-.05)/.6,.4,1.4,2.6)+C1*ga(length(q),.85)*.20*gV*(.8+.3*sin(t*28.));`,
grao:`let c=i/48u;if(c<2u){let q=t-.14;return raio(i%48u,vec2f(60.*f32(c)-30.,-360.),vec2f(30.*(h1(floor(t*20.))-.5),20.),floor(t*20.)*3.+f32(c)*17.,.5,3.4,mix(C1,C2,.35)*step(0.,q)*exp(-max(q-.1,0.)*5.)*2.6);}if(c<6u){let g=f32(c)*1.57+floor(t*7.)*1.9;return gRaio(i,c,uni(g)*70.,uni(g+.4)*225.,t,mix(C1,C2,.3),2.,gV*step(.26,t));}return fagulha(n,a,b,t-.26,vec2f(0.,30.),560.,200.,.9,mix(C1,C2,b.z));`});
stat("CHIB",{c:[[.50,.20,1],[.80,.62,1]],ruim:1,bri:.25,np:240,
pose:`let k=sm(.3,1.,t)*sm(2.6,2.1,t);return vec4f(.012*k*sin(t*50.),-.10*k+.012*k*cos(t*46.),.03*sin(t*3.)*k,1.-.06*k);`,
mapa:`var o=vec2f(length(p-vec3f(0.,0.,.80))-.34-.015*sin(t*14.),9.);let k=sm(.2,1.7,t);for(var j=0;j<3;j++){let f=f32(j);let g=rx(ry(p,f*1.05),1.05+.35*f);let r=rep(g.xy,5.,t*(1.5+.5*f)+f*.7);let h=h3(r.z*3.1+f*11.);let R=mix(1.95,1.02,k)+.28*h.x-.10*f;let q=vec3f(r.x-R,r.y,g.z-.16*(h.y-.5));o=un(o,vec2f(pedaco(rz(q,t*2.*(h.z-.5)+h.x*6.),.115+.10*h.z,h.y)*.7,5.));}return o;`,
rosto:`let l=length(w);s=vec4f(s.rgb*(1.-.72*ga(l,.72)*gV)+C1*s.a*ga(l-.50,.10)*.25*gV,s.a);`,
luz:`let l=length(q);let a=atan2(q.y,q.x);let n=nv(uni(a-t*1.4+l*1.2)*.4+vec2f(l*.2,0.));let e=gira(q,.30)*vec2f(1.,3.4);let d=length(e);return (C1*(ga(l-.40,.035)*1.6+cauda(l-.40,.12)*.45)*step(.33,l)+(C2*ga(d-.72,.10)+C1*ga(d-.80,.26)*.6)*(.35+1.1*n.r)*step(select(.36,0.,q.y+.3*q.x>0.),l))*gV;`,
grao:`if(i<70u){let L=.8+.5*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.12)||(t0>1.9)){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s)+2.6*q;let r=300.*(1.-q*q)+40.;return placa(uni(g)*r,(3.+8.*b.z*b.z)*sm(1.,.75,q),n+t*5.*(a.y-.5),.8,vec3f(.30,.24,.28),2.,sm(0.,.15,q),n,.05);}return gSuga(n,a,b,t,mix(C1,C2,b.y),300.,2.4);`,rocha:1});
stat("ALVO",{c:[[1,.10,.20],[1,.74,.46]],ruim:1,bri:.4,esc:`return mix(2.0,1.,vem((t-.12)/.40));`,
mapa:`let q=p-vec3f(0.,0.,.50);let a=rz(q,t*1.4);let b=rz(q,-t*2.0);let r=rep(a.xy,4.,0.);let e=rep(b.xy,3.,0.);let arc=abs(e.y)-.62;var o=vec2f(max(tor(a,1.24,.045),-(abs(abs(atan2(r.y,r.x))-0.)-.14)*1.2+.0),0.);o=un(o,vec2f(cx3(vec3f(r.x-1.20,r.y,a.z),vec3f(.22,.036,.05),.02),1.));o=un(o,vec2f(max(tor(b,.80,.034),arc),3.));let z=rep(q.xy,4.,.785);let w=z.x-.52-.05*sin(t*8.);return un(o,vec2f(max(abs(z.y)-.30*sat(w/.30)*.5,max(-w,w-.24))*.7+max(abs(q.z)-.05,0.),0.));`,
luz:`let k=t-.52;let l=length(q);var c=C1*(ga(l,.045)*1.4+cauda(l,.05)*.4)*gV*(.7+.3*step(.5,fract(t*6.)));if(k>0.){c+=C1*anel(l,k/.45,1.2,-.6,3.);}let U=normalize(vec2f(-.55,1.));for(var i=0;i<2;i++){let T=1.05+.45*f32(i);let H=vec2f(.0,.0);c+=clar(q,.12*puls(t,T,9.),C2);let D=select(vec2f(-.8,2.6),vec2f(-.8,-2.6),i==1);c+=tiro(q,H,D,T,T+.26,C1)*1.1;}return c;`,
rosto:`s=vec4f(s.rgb+C1*s.a*(.05+.18*puls(t,1.05,6.)+.18*puls(t,1.5,6.))*gV,s.a);`,
grao:`let T=select(1.05,1.5,i%2u==1u);return fagulha(n,a,b,t-T,vec2f(0.),360.,60.,.6,mix(C1,C2,b.z));`});
stat("HEMO",{c:[[.80,.006,.020],[1,.20,.16]],ruim:1,bri:.1,np:220,esc:`return 1.;`,
pose:`let k=exp(-fract((t-.2)*1.5)*7.)*step(.2,t)*gV;return vec4f(.035*k*sin(t*80.),.03*k,0.,1.-.05*k);`,
mapa:`var d=9.;let U=uni(.64);let N=vec2f(-U.y,U.x);for(var i=0;i<9;i++){let f=f32(i);let h=h3(f*5.3+2.);let q=t-.16-.012*f;if(q<0.){continue;}let s=select(-1.,1.,(i&1)==1);let x=(f-4.)*.235+.1*(h.x-.5);let L=(.30+.75*h.y)*(1.-.10*abs(f-4.))*vem(q/.30);let O=vec3f(U*x-N*0.,.08);let e=vec3f(N*s*L+U*(h.z-.5)*.35*L,.12+.45*h.z*sat(L))+vec3f(0.,.38*q*q*h.x,0.);let se=sm(2.3,.9,t);d=smin(d,cap(p,O,O+e*.62,.085*se,.022*se),.10);let k=O+e*(1.05+.32*h.z)+vec3f(0.,.45*q*q,0.);d=min(d,length((p-k)*vec3f(1.,.80,1.))-(.028+.052*h.x)*sm(0.,.2,q));}for(var i=0;i<6;i++){let f=f32(i);let h=h3(f*7.1+9.);let q=max(t-.50-.08*f,0.);let x=-.72+.28*f+.22*(h.x-.5);let y0=x*.745;let l=min(q*(.20+1.1*h.z*h.z),1.05);d=smin(d,cap(p,vec3f(x,y0,.05),vec3f(x+.025*sin(l*9.+f),y0+l,.07),.020+.02*h.y,.034+.05*h.z)+select(9.,0.,q>0.),.07);}let w=vec3f(gira(p.xy,-.64),p.z-.04);d=smin(d,length(vec3f(max(abs(w.x)-1.05,0.)*1.,w.y+.02*sin(w.x*9.),w.z))-.055*sm(1.25,.2,abs(w.x))*step(.18,t),.08);return vec2f(d*.8,6.);`,
pinta:`var o=golpe(q,.64,1.7,.085,.10,.85,vec3f(1.,.10,.12));return o;`,
rosto:`let v=gira(w,-.64);let c=ga(v.y+.10*(v.x*v.x-.35)*2.,.045)*sm(1.1,.7,abs(v.x));s=vec4f(mix(s.rgb,vec3f(.10,.0,.004),.92*c*gV*step(.2,t))+C1*s.a*ga(v.y,.16)*.35*gV,s.a);`,
luz:`let k=fract((t-.2)*1.5);return C2*anel(length(q),k/.8,.7,1.0,2.6)*.8*gV*step(.2,t);`,
grao:`if(i<150u){return cair(n,a,b,t-.16-.04*a.x,vec2f(0.),560.,C1*1.1,15.);}let L=.55+.3*a.z;let p0=(t+a.x*2.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.8)||(t0>2.0)){return nada();}let o=vec2f((h1(n*3.+floor(p0))-.5)*220.,100.+300.*q*q);return placa(o,6.+6.*b.z,0.,.8,C1*1.1,10.,sm(1.,.7,q),1.,0.);`,
desenho:`if(k.x<10.5){let y=q.y;let d=min(length(q-vec2f(0.,.25))-.58,max(abs(q.x)-.55*sat((y+.95)/1.15),max(-y-.95,y-.25)));let m=sm(.05,-.05,d);let br=length((q-vec2f(-.2,.12))*vec2f(1.3,1.));return vec4f((c*(.55+.5*sat(-y))+vec3f(1.,.85,.85)*ga(br,.14)*.9)*m,m)*k.y;}`});
stat("EXEC",{c:[[1,.05,.11],[.84,.88,.96]],ruim:1,bri:.15,esc:`return 1.;`,np:240,
pose:`let k=t-.92;return vec4f(.10*exp(-max(k,0.)*9.)*sin(k*85.)*step(0.,k),.10*exp(-max(k,0.)*8.)*step(0.,k),0.,1.);`,
mapa:`let k=sat((t-.70)/.22);let y=mix(-1.62+.05*sin(t*30.)*sm(.4,.7,t),.02,k*k)+select(-3.*(1.-vem((t-.10)/.30)),0.,t>.42);let q=p-vec3f(0.,y,.62);let g=q.y-.34-.30*q.x;let d2=max(max(abs(q.x)-1.04,g),-q.y-.52);let fio=sat(-g/.42);let l=max(d2,abs(q.z)-.02-.075*fio)*.72;var o=vec2f(l,select(1.,7.,fio>.62));o=un(o,vec2f(cx3(q-vec3f(0.,-.60,0.),vec3f(1.12,.13,.16),.05),0.));let r=abs(vec3f(abs(q.x)-.72,q.y+.60,q.z-.17));o=un(o,vec2f(length(r)-.055,1.));let s=p-vec3f(0.,.10,.70);if(k<1.){o=un(o,caveira(s/ .78)*vec2f(.78,1.)+vec2f(select(9.,0.,(t>.28)&&(t<.90)),0.));}return un(o,vec2f(cx3(vec3f(abs(p.x)-1.22,p.y+.2,p.z-.55),vec3f(.065,1.62,.09),.03)+3.*(1.-vem((t-.1)/.3)),7.));`,
luz:`let k=t-.92;var c=C1*ga(length(q),.7)*.14*gV;if(k>0.){let y=q.y-.34-.30*q.x;c+=(BR*ga(y,.018)*1.6+C1*cauda(y,.07)*.9)*exp(-k*4.)*sm(1.5,1.0,abs(q.x))+clar(q-vec2f(0.,.34),.30*exp(-k*9.),C1)+C1*anel(length(q),k/.6,.4,1.6,3.6);}return c;`,
rosto:`let k=t-.92;if(k>0.){let y=w.y-.34-.30*w.x;s=vec4f(s.rgb*mix(1.,.42,gV)+C1*s.a*(ga(y,.05)*1.2+cauda(y,.10)*.35)*gV,s.a);}`,
grao:`return fagulha(n,a,b,t-.92,vec2f((a.x-.5)*270.,50.+45.*(a.x-.5)*2.),560.,260.,.9,mix(C1,C2,.7*b.z));`});
/* ---- marcas de personagem ---- */
stat("HER",{c:[[.26,.66,1],[1,.78,.30],[.80,.93,1]],bri:.2,esc:`return 1.;`,np:200,
mapa:`let k=sat((t-.12)/.24);let y=mix(-3.4,.10,k*k);let g=.0;let q=rz(ry(p-vec3f(.0,y,.55),.35*sin(t*2.4)),.30);let e=espada(q/1.22);return vec2f(e.x*1.22,select(e.y,11.,e.y==1.));`,
luz:`let k=t-.36;let v=gira(q,-.0);let U=vec2f(sin(-.30),cos(.30));let x=dot(q,vec2f(.2955,.9553));let y=dot(q,vec2f(.9553,-.2955));var c=C1*(cauda(y,.10)*.30+ga(y,.20)*.12)*sm(-.6,-.3,x)*sm(1.75,1.3,x)*gV*step(.3,t);if(k>0.){let e=vec2f(q.x-.45,(q.y-1.45)*3.4);c+=clar(q-vec2f(.45,1.48),.22*exp(-k*7.),C1)+C1*anel(length(e),k/.7,.2,1.7,3.2)+C1*anel(length(q),(k-.05)/.6,.5,1.3,2.2);let z=x-(-.7+2.6*sat((k-.35)/.35));c+=clar(q-vec2f(.2955,.9553)*(-.7+2.6*sat((k-.35)/.35)),.12*jan(.32,.45,.62,.75,k),BR)+BR*ga(z,.10)*ga(y,.10)*jan(.32,.45,.62,.75,k)*1.4;}return c;`,
rosto:`s=vec4f(s.rgb+C1*s.a*(.06+.35*puls(t,.36,5.))*gV,s.a);`,
grao:`if(i<120u){return fagulha(n,a,b,t-.36,vec2f(66.,218.),420.,160.,.8,mix(C1,C3,b.z));}return gSobe(n,a,b,t,mix(C1,C2,step(.7,b.y)),150.);`});
stat("NVP",{c:[[.26,1,.40],[.82,1,.70],[1,.20,.10]],bri:.22,np:288,
mapa:`let l=length(p*vec3f(1.,1.,1.15));let g=ry(rx(p,.35),t*.9);let n=nv(g.xy*.35+g.z*.2+t*.05);let li=ga(abs(fract(atan2(g.z,g.x)/TAU*8.)-.5)-.5,.05)+ga(abs(fract(g.y*2.2)-.5)-.5,.06);let d=max(l-1.46-.015*li,1.41-l);return vec2f(max(d,-p.z-.5)*.8,select(2.,3.,li>.75));`,
luz:`let l=length(q);let n=nv(q*.5+vec2f(t*.3,-t*.2));var c=C1*ven(n.g)*.50*sm(1.46,1.3,l)*sm(.2,1.2,l)*gV+C1*ga(l-1.47,.03)*.7*gV*(1.-gX);let H=vec2f(1.30,-.35);c+=tiro(q,vec2f(2.5,-.75),H,.62,.80,C3);let k=t-.80;if(k>0.){c+=clar(q-H,.18*exp(-k*8.),C1)+C1*(anel(length(q-H),k/.6,.1,1.2,3.)+anel(length(q-H),(k-.1)/.6,.05,.9,2.))*step(l,1.5);}c+=tiro(q,vec2f(0.),vec2f(2.7,-.80),1.12,1.40,C1)*2.2+clar(q,.16*jan(.95,1.12,1.14,1.5,t),C1);return c;`,
grao:`let c=i/48u;if(c<4u){let g=f32(c)*1.57+floor(t*7.)*2.3;return gRaio(i,c,uni(g)*200.,uni(g+.9)*212.,t,mix(C1,C2,.4),2.,gV);}return fagulha(n,a,b,t-.80,vec2f(195.,-52.),460.,80.,.7,mix(C3,C1,step(.3,b.z)));`});
stat("PARM",{c:[[1,.68,.18],[.62,.30,.10],[1,.20,.10]],bri:.1,
mapa:`var o=escudo3(p-vec3f(0.,.02,.72),1.12);var z=p-vec3f(0.,.02,.72);z.z+=.17*dot(z.xy,z.xy);let sd=escudo2(z.xy/1.12);for(var i=0;i<3;i++){let y=-.46+.44*f32(i);o=un(o,vec2f(max(ext(cx2(vec2f(z.x,z.y-y+.10*abs(z.x)),vec2f(1.,.085)),z.z-.05,.06,.03),sd+.08)*.85,select(0.,1.,i==1)));}let r=vec3f(abs(p.x)-1.0,abs(p.y+.02)-.84,p.z-.38);let k=vem((t-.55)/.22);let g=r-vec3f(.9,.7,0.)*(1.-k);o=un(o,vec2f(cx3(rz(g,.785*1.),vec3f(.26,.10,.22),.04)+select(9.,0.,k>.01),7.));return un(o,vec2f(length(g-vec3f(0.,0.,.23))-.055+select(9.,0.,k>.01),0.));`,
luz:`var c=vec3f(0.);for(var i=0;i<2;i++){let T=1.0+.5*f32(i);let H=vec2f(.55,-.2+.45*f32(i));c+=tiro(q,H+vec2f(1.9,-.2),H,T-.2,T,C3)+tiro(q,H,H+vec2f(1.3,select(-2.,2.,i==1)),T,T+.25,C3)*.7;let k=t-T;if(k>0.){c+=clar(q-H,.11*exp(-k*10.),C1);}}let k=t-.77;return c+C1*anel(length(q),k/.5,.8,.9,3.)*.8;`,
grao:`if(i<60u){let s=vec2f(select(-1.,1.,(i&1u)==1u),select(-1.,1.,(i&2u)==2u));return fagulha(n,a,b,t-.77,s*vec2f(150.,125.),260.,140.,.5,mix(C1,C2,b.z));}let w=i%2u;return fagulha(n,a,b,t-1.0-.5*f32(w),vec2f(82.,-30.+68.*f32(w)),420.,200.,.6,mix(C3,C1,b.z));`});
stat("KDESP",{c:[[.22,.38,1],[.66,.86,1]],bri:.35,extra:`fn kar(w:vec2f)->f32{let v=w-vec2f(-.36,-.20);let r=length(v);let a=atan2(v.y,v.x);let l=log(max(r,.03));let d=abs(fract((a+l*1.6)/TAU*3.)-.5)*r*1.6;let e=abs(fract((a*1.-l*2.3)/TAU*2.+.3)-.5)*r*1.6;return min(max(d,r-1.6),max(e,.30-r));}`,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<3;i++){let f=f32(i);let q=rz(ry(rx(p,.5*sin(t*1.4+f)),.6*sin(t*1.9+f*2.)),.785+t*(1.4-.9*f));let d=abs(cx2(q.xy,vec2f(1.02+.20*f)));o=un(o,vec2f(length(vec2f(d,q.z))-.034,select(0.,3.,i==1)));}let q=p-vec3f(-.36,-.20,.30);return un(o,vec2f(octa(ry(rz(q,.0),t*3.)*vec3f(1.,.8,1.),.20),3.));`,
rosto:`let k=vem((t-.30)/1.0);let r=length(w-vec2f(-.36,-.20));let d=kar(w);let m=sm(.80,.77,max(abs(w.x),abs(w.y)))*sm(k*1.9,k*1.9-.35,r);s=vec4f(s.rgb*(1.-.45*m*gV)+(C1*ga(d,.050)*1.7+C2*ga(d,.018)*1.4)*m*gV*(.8+.25*sin(t*9.-r*8.)),s.a);`,
luz:`let v=q-vec2f(-.36,-.20);return clar(v,.14*gV*(.85+.2*sin(t*8.)),C1)+C1*anel(length(v),(t-.35)/.7,.1,1.9,3.4)+C2*anel(length(v),(t-.5)/.7,.1,1.6,2.);`,
grao:`return gSuga(n,a,b,t,mix(C1,C2,b.y),260.,-1.4);`});
stat("LVRD",{c:[[.30,.92,.86],[1,.72,.28],[.86,.92,1]],bri:.12,esc:`return 1.;`,np:200,
mapa:`var o=vec2f(9.,0.);let k=vem((t-.12)/.42);for(var i=0;i<2;i++){let s=select(-1.,1.,i==1);var q=p-vec3f(s*1.9*(1.-k),-.9*(1.-k),.86+.10*f32(i));q=rz(q,s*(-.80+7.5*(1.-k)));let e=espada(q/1.16-vec3f(0.,-.02,0.));o=un(o,vec2f(e.x*1.16,select(e.y,11.,e.y==1.)));}let z=vem((t-.62)/.25);let g=escudo3(p-vec3f(0.,.02,.48),.98*max(z,.02));return un(o,g+vec2f(select(9.,0.,z>.02),0.));`,
pinta:`var o=golpe(q,.75,1.6,.045,.50,.50,C1);return por(o,golpe(q,-.75,1.6,.045,.54,.50,C1),1.);`,
luz:`let k=t-.54;return clar(q,.22*exp(-max(k,0.)*8.)*step(0.,k),C1)+C1*anel(length(q),k/.6,.3,1.5,3.)+BR*ga(q.x+q.y*.4-(-2.2+4.6*sat((t-1.2)/.4)),.06)*sm(1.1,.9,max(abs(q.x),abs(q.y)))*.6;`,
grao:`return fagulha(n,a,b,t-.54,vec2f(0.),460.,160.,.7,mix(C1,C2,step(.6,b.z)));`});
stat("TITA",{c:[[1,.58,.10],[1,.92,.56],[.9,.88,.82]],bri:.2,np:340,fumo:1,
pose:`let k=t-.30;return vec4f(.10*exp(-max(k,0.)*5.)*sin(k*80.)*step(0.,k),.06*exp(-max(k,0.)*6.)*step(0.,k),0.,1.+.16*vem((t-.34)/.35)*sm(2.6,2.1,t));`,
mapa:`let k=vem((t-.30)/.35);var o=vec2f(9.,0.);let r=rep(p.xz,10.,t*.8);let y=p.y-1.02;let g=vec3f(r.x-1.45*k,y,r.y);o=un(o,vec2f(pedaco(rz(g,r.z+t),.12+.05*h1(r.z*3.),h1(r.z*7.))*.7,5.));return un(o,vec2f(torY(p-vec3f(0.,1.04,0.),1.28*k+.02,.035+.02*sin(atan2(p.z,p.x)*9.+t*12.)),3.));`,
rosto:`let k=vem((t-.32)/.8);let ra=rachas(w*1.25,1.7*k,5.);s=vec4f(mix(s.rgb,s.rgb*vec3f(1.5,.75,.35),.6*gV)+(C1*ra*2.0+C2*ra*ra*1.2+C1*ga(max(abs(w.x),abs(w.y))-.84,.08)*.6)*s.a*gV*step(.30,t),s.a);`,
luz:`let k=t-.30;if(k<0.){return vec3f(0.);}let e=vec2f(q.x,(q.y-1.02)*3.4);let n=nv(vec2f(q.x*.8,q.y*.10+t*2.));return (C2*ga(q.x+.08*(n.r-.5),.10)*1.5+C1*cauda(q.x+.12*(n.g-.5),.22)*.9)*exp(-k*4.5)*sm(1.3,.9,q.y)+clar(q-vec2f(0.,.2),.36*exp(-k*6.),C1)+C2*anel(length(e),k/.6,.3,1.8,4.)+C1*anel(length(q),(k-.05)/.7,.5,1.6,3.);`,
grao:`let c=i/48u;if(c<3u){let q=t-.24;let s=floor(t*22.)*3.+f32(c)*17.;return raio(i%48u,vec2f(130.*(f32(c)-1.),-360.),vec2f(70.*(h1(s)-.5),120.),s,.45,4.2,mix(C1,C2,.4)*step(0.,q)*exp(-max(q-.15,0.)*4.)*2.8);}if(c<5u){let g=f32(c)*3.1+floor(t*7.)*1.9;return gRaio(i,c,uni(g)*110.,uni(g+.5)*225.,t,mix(C1,C2,.3),2.2,gV*step(.3,t));}if(i<276u){let L=.9+.5*a.z;let p0=(t+a.x*3.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.38)||(t0>1.9)){return nada();}let x=(h1(n*3.+floor(p0))-.5)*330.;return placa(vec2f(x+20.*sin(n+q*3.),150.-(140.+130.*b.x)*q),(28.+52.*q)*(.7+.6*b.z),(a.z-.5)*2.,1.,mix(vec3f(.24,.20,.17),vec3f(.70,.62,.54),b.y),3.,.34*sin(PI*q),1.+q*44.,.7*(1.-q));}return fagulha(n,a,b,t-.30,vec2f(0.,120.),520.,120.,1.,mix(C1,C2,b.z));`});
stat("SACN",{c:[[.24,1,.68],[1,.80,.38],[.62,.14,.95]],bri:.35,np:200,
mapa:`var o=escudo3(ry(p-vec3f(0.,.02,.74),.20*sin(t*2.)),.86);let q=p-vec3f(0.,.0,.86);let e=vec3f(q.x,q.y+.05,q.z);let h=min(length(vec2f(abs(e.x)-.17,e.y+.12))-.19,max(abs(e.x)*.76+e.y*.65-.235,-e.y-.12));o=un(o,vec2f(ext(h*.9,e.z,.08,.05),1.));let g=rx(p,.38);let r=rep(g.xz,3.,t*2.0);return un(o,vec2f(tor(vec3f(r.x-1.46,g.y,r.y),.13,.040),1.));`,
luz:`var c=vec3f(0.);for(var i=0;i<3;i++){let f=f32(i);let T=.50+.45*f;let u0=(t-T)/.60;if((u0<0.)||(u0>1.)){continue;}let A=vec2f(2.4,-1.3+1.1*f);let D=vec2f(-2.4,.4-1.0*f);var m=9.;var hh=0.;for(var j=0;j<10;j++){let k=u0-.030*f32(j);if(k<0.){break;}let B=vec2f(.2,select(-1.75,1.75,i==2));let p1=mix(mix(A,B,k),mix(B,D,k),k);let d=length(q-p1);c+=mix(C3,C1,sm(.35,.75,k))*ga(d,.10-.007*f32(j))*(1.-.1*f32(j))*.62;if(j==0){c+=BR*ga(d,.035)*1.2+C3*cauda(d,.10)*.35;}}let b=t-T-.30;if(b>0.){c+=C1*anel(length(q),b/.45,.8,.5,2.6)*.8;}}return c+C2*ga(length(q-vec2f(0.,-.02)),.22)*(.25+.2*sin(t*9.))*gV;`,
grao:`return gSobe(n,a,b,t,mix(C1,C2,step(.6,b.y)),170.);`});
stat("ERESP",{c:[[.22,.55,1],[.94,.97,1],[.86,.93,1]],bri:.16,
mapa:`let ab=vem((t-.20)/.55)+.07*sin(t*4.2)*sm(.8,1.,t);let w=asa((p-vec3f(0.,.12,-.16))/1.40,ab);var o=vec2f(w.x*1.40,w.y);let z=escudo3(p-vec3f(0.,.03,.70),1.0);return un(o,z);`,
tras:`let e=gira(q,.0);let a=atan2(q.x,-q.y);let n=nv(vec2f(a*.6,t*.08));return (C1*ga(length(q),1.3)*.30+mix(C1,C2,.5)*ven(n.r)*sm(1.7,.2,abs(a))*ga(length(q)-1.1,.75)*.40)*gV;`,
luz:`let k=t-.50;let x=q.x*.94+q.y*.34-(-2.4+4.8*sat((t-1.1)/.5));return C1*anel(length(q),k/.7,.6,1.5,3.)+C2*anel(length(q),(k-.1)/.7,.5,1.3,1.8)+BR*ga(x,.07)*sm(.95,.8,length(q*vec2f(1.05,.9)))*.55;`,
grao:`if(i<40u){let q=t-.4-1.0*a.x;let D=1.4;if((q<0.)||(q>D)){return nada();}let o=vec2f((b.x-.5)*440.+40.*q,-150.+(90.+70.*b.y)*q);return placa(o,8.+8.*b.z,1.1*sin(q*3.+n)+n,.42,mix(vec3f(.82,.90,.98),C1,.45*step(.5,a.y)),5.,sm(D,D*.6,q)*sm(0.,.2,q)*.95,1.,0.);}return gSobe(n,a,b,t,mix(C1,C2,b.y),180.);`});
stat("ERTK",{c:[[1,.20,.03],[1,.70,.20],[1,.94,.70]],bri:.14,
pose:`let k=t-.46;return vec4f(.05*exp(-max(k,0.)*7.)*sin(k*80.)*step(0.,k),0.,0.,1.);`,
mapa:`let q=p-vec3f(0.,.02,.74);var o=escudo3(q,1.08);var z=q;z.z+=.18*dot(z.xy,z.xy);let e=espada(vec3f(z.x,.02-z.y,z.z-.10)/.72);return un(o,vec2f(e.x*.72,1.));`,
tras:`var c=C1*ga(length(q),1.1)*.22*gV;for(var i=0;i<5;i++){let f=f32(i);let h=fogoU(q,(f-2.)*.42,1.15,.42,2.6-.35*abs(f-2.)+.3*sin(t*4.+f*2.),f*.31+.2,C1*.5,mix(C1,C2,.3),C2);c+=h.rgb*.80*gV;}return c;`,
pinta:`var o=vec4f(0.);for(var i=0;i<3;i++){let f=f32(i);let h=fogoU(q,(f-1.)*.50,1.28,.32,.62+.2*sin(t*5.+f*2.),f*.27+.1,C1*.7,C1,C2);o=por(o,h,.8*gV);}return o;`,
luz:`let k=t-.46;return clar(q,.18*exp(-max(k,0.)*8.)*step(0.,k),C1)+C2*anel(length(q),k/.55,.7,1.3,3.2);`,
grao:`return gSobe(n,a,b,t,mix(C1,C2,b.y),175.);`});
stat("HGFUM",{c:[[.30,1,.55],[.75,.80,.74],[1,.62,.16]],bri:0,np:210,fumo:1,
rosto:`let k=sm(.25,.9,t)*sm(2.6,2.1,t);let n=nv(w*.4+vec2f(t*.05,-t*.10));s=vec4f(mix(s.rgb,vec3f(.17,.20,.185)*(.5+n.r)*s.a,.62*k*sm(.1,.7,n.g+.2)),s.a*(1.-.35*k));`,
tras:`return C1*ga(length(q),1.2)*.10*gV;`,
luz:`let a=atan2(q.y,q.x);let l=length(q);let n=nv(uni(a+t*.4+l)*.4);var c=C1*ven(n.r)*ga(l-1.1,.35)*.22*gV;let T=1.15;c+=tiro(q,vec2f(2.4,-.5),vec2f(-2.4,-.1),T-.18,T+.18,vec3f(1.,.2,.1));let H=vec2f(1.45,-.32);let k=t-T-.05;if(k>0.){let v=q-H;c+=C3*anel(length(v),k/.5,.05,.40,2.6)*1.2+C3*(ga(length(v)-.20,.02)+ga(length(v),.05)*1.5)*jan(0.,.1,.7,1.1,k)*(.5+.5*step(.5,fract(k*7.)));}return c;`,
grao:`if(i<84u){let L=1.1+.6*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;if((t0<-.10)||(t0>1.75)){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s);let R=(60.+150.*b.x)*(.35+.65*vem(q*1.5));let o=vec2f(cos(g)*R*1.15,sin(g)*R*.70+70.-90.*q);return placa(o,(34.+70.*vem(q*1.4))*(.7+.6*b.z),(a.z-.5)*2.4+q*(a.y-.5),1.,mix(vec3f(.08,.11,.095),vec3f(.44,.52,.48),b.y),3.,.44*sin(PI*q),1.+q*44.,0.);}if(i<120u){return fagulha(n,a,b,t-1.20,vec2f(217.,-48.),240.,120.,.6,C3);}return gOrb(n,a,b,t,190.,C1*step(.3,b.z),1.6);`});
stat("ZKMAS",{c:[[1,.07,.03],[1,.52,.16],[.95,.90,.80]],bri:.2,np:200,extra:`fn GC(i:f32)->vec3f{return array<vec3f,5>(vec3f(1.,.16,.25),vec3f(1.,.42,.75),vec3f(.24,.62,1.),vec3f(1.,.80,.16),vec3f(.45,1.,.30))[i32(i)%5];}`,
pose:`let k=t-.30;return vec4f(-.09*exp(-max(k,0.)*7.)*cos(k*60.)*step(0.,k),.05*exp(-max(k,0.)*7.)*step(0.,k),0.,1.);`,
mapa:`let g=rx(p,.40);let r=rep(g.xz,5.,t*2.3);let q=vec3f(r.y,g.y,r.x-1.50);return vec2f(octa(rz(ry(q,t*4.+r.z),t*2.)*vec3f(1.,.8,1.),.22)+3.*(1.-vem((t-.55)/.3)),10.);`,
tras:`var c=C1*ga(length(q),1.1)*.22*gV;for(var i=0;i<3;i++){let f=f32(i);let h=fogoU(q,(f-1.)*.62,1.05,.50,2.3+.3*sin(t*4.+f*2.),f*.31+.4,C1*.45,C1,C2);c+=h.rgb*.62*gV;}return c;`,
pinta:`var o=vec4f(0.);for(var i=0;i<4;i++){let f=f32(i);let e=golpe(q-vec2f(-.48+.32*f,.03*f),-1.18,1.55,.072,.20+.045*f,1.15,vec3f(1.,.13,.06));o=por(o,e,1.);}return o;`,
rosto:`for(var i=0;i<4;i++){let v=gira(w-vec2f(-.48+.32*f32(i),0.),1.18);s=vec4f(mix(s.rgb,vec3f(.05,.004,.0),.8*ga(v.y,.05)*sm(1.1,.6,abs(v.x))*gV*step(.32,t))+C1*s.a*ga(v.y,.11)*.32*gV*step(.32,t),s.a);}`,
luz:`let g0=t*2.3;var c=vec3f(0.);for(var i=0;i<5;i++){let a=g0+f32(i)*TAU/5.;let P0=vec3f(cos(a)*1.5,sin(a)*1.5,0.);let y=-sin(-.40)*P0.y*0.+P0.y*.389;let e=vec2f(P0.x,y);c+=GC(f32(i))*(cauda(length(q-e),.12)*.75+ga(length(q-e),.20)*.5)*step(select(-.1,9.,max(abs(e.x),abs(e.y))>.95),P0.y+9.*step(.95,max(abs(e.x),abs(e.y))))*sm(.55,.85,t)*sm(2.5,2.1,t);}return c;`,
grao:`return fagulha(n,a,b,t-.30,vec2f(0.),520.,200.,.8,mix(C1,C2,b.z));`});
stat("TUFR",{c:[[.95,.03,.08],[1,.78,.30],[.14,.80,.24]],bri:.3,np:200,
mapa:`let q=ry(p-vec3f(0.,.04+.05*sin(t*3.),.74),t*.9);let l=length(q);let u0=q/max(l,.01);var b=0.;let la=atan2(u0.z,u0.x);let fi=floor((u0.y*.5+.5)*7.);let e=vec2f(fract(la/TAU*9.+.5*(fi%2.))-.5,fract((u0.y*.5+.5)*7.)-.5);b=sm(.52,.0,length(e*vec2f(1.05,1.)));var o=vec2f((l-.58-.085*b)*.62,6.);o=un(o,vec2f(cap(q,vec3f(0.,-.55,0.),vec3f(.08,-.92,.0),.05,.035),5.));let f=q-vec3f(.30,-.86,.05);let h=gira(f.xy,-.42);o=un(o,vec2f(max(length(vec2f(h.x*.52,abs(h.y)+.16))-.26,abs(f.z-.25*h.x*h.x)-.018)*.8,11.));let g=rx(p,.42);let r=rep(g.xz,2.,t*2.4);return un(o,vec2f(torY(g,1.42,.026),1.));`,
tras:`let a=atan2(q.y,q.x);let n=nv(uni(a+t*.12)*.4);return (C1*ga(length(q),1.2)*.30+C1*ven(n.r)*ga(length(q)-1.,.6)*.40)*gV;`,
rosto:`let n=nv(w*.30+vec2f(0.,t*.05));s=vec4f(s.rgb+C1*s.a*(.05+.40*ven(n.g)*sm(.2,.9,max(abs(w.x),abs(w.y))))*gV,s.a);`,
luz:`let k=t-.42;return clar(q-vec2f(0.,.04),.10*gV*(.8+.2*sin(t*8.)),C1)*.45+C1*anel(length(q),k/.7,.5,1.6,3.2)+C2*anel(length(q),(k-.12)/.7,.4,1.3,2.);`,
grao:`return gSuga(n,a,b,t,mix(C1,C2,step(.6,b.y)),270.,1.6);`});
stat("BJRD",{c:[[.52,.20,1],[.22,1,.80],[.86,.90,1]],bri:.25,np:220,esc:`return 1.;`,
mapa:`let k=1.-vem((t-.15)/.55);let q0=p-vec3f(0.,.02,.72);let r=rep(q0.xy,6.,.3);let h=h3(r.z*3.7);let U=uni(r.z*TAU/6.+.3);let D=vec3f(U*(1.4+1.2*h.x)*k+vec2f(1.9,.0)*k,h.y*k);var q=q0-D;q=vec3f(q.xy,q.z);let sec=abs(dot(q.xy,vec2f(-U.y,U.x)))-dot(q.xy,U)*.577;var o=escudo3(q,1.04);let fe=sm(.72,.95,t);o=vec2f(max(o.x,(sec+.012*(1.-fe))*.6-9.*step(.999,fe)),o.y);for(var i=0;i<3;i++){let f=f32(i);let z=sat((t-.95-.10*f)/.16);if(z<=0.){continue;}let a=-.55+.55*f;var s=p-vec3f((f-1.)*.62+(f-1.)*1.2*(1.-z),-.25-2.4*(1.-z*z)+.06*abs(f-1.),1.02);s=rz(s,-(f-1.)*.42);let g=espada(vec3f(s.x*1.15,s.y,s.z)/.62);o=un(o,vec2f(g.x*.62*.85,select(7.,11.,g.y==1.)));}return o;`,
luz:`let k=t-.70;var c=C1*anel(length(q),k/.6,.6,1.3,3.)+clar(q,.14*puls(t,.70,8.),C1);for(var i=0;i<3;i++){let f=f32(i);let z=t-1.11-.10*f;if(z>0.){c+=clar(q-vec2f((f-1.)*.72,.35),.13*exp(-z*11.),C2)+C2*anel(length(q-vec2f((f-1.)*.72,.35)),z/.35,.05,.45,2.2);}}let x=q.x-1.7+1.5*vem((t-.15)/.55);return c+C2*ga(x,.5)*ga(q.y,.8)*.25*sm(.75,.2,t)*step(.1,t);`,
grao:`if(i<120u){let j=i%3u;let f=f32(j);return fagulha(n,a,b,t-1.11-.10*f,vec2f((f-1.)*108.,52.),300.,180.,.6,mix(C1,C2,b.z));}return gSuga(n,a,b,t,mix(C1,C2,b.y)*sm(1.,.6,t),300.,.4);`});
/* ---- debuffs ---- */
stat("CARGA",{c:[[1,.26,.03],[1,.78,.30],[1,.08,.04]],ruim:1,bri:.10,esc:`return 1.;`,np:160,
pose:`let k=t-.42;return vec4f(.0,.07*exp(-max(k,0.)*7.)*cos(k*50.)*step(0.,k),0.,1.);`,
mapa:`let k=vem((t-.12)/.30);var q=p-vec3f(0.,.06-2.4*(1.-k),.82);q=ry(q,.35*sin(t*2.)+3.*(1.-k));var o=vec2f(length(q)-.52,7.);o=un(o,vec2f(max(abs(length(q)-.535)-.025,abs(q.y)-.085),0.));let r=rep(q.xz,6.,0.);o=un(o,vec2f(length(vec3f(r.x-.575,q.y,r.y))-.042,1.));o=un(o,vec2f(max(length(q.xz)-.16,abs(q.y+.54)-.09)*.9,0.));let f=q-vec3f(0.,-.62,0.);o=un(o,vec2f(cap(vec3f(f.x-.10*sin(f.y*5.+0.)*sat(-f.y*3.),f.y,f.z),vec3f(0.),vec3f(.12,-.34*(1.-.55*sat((t-.5)/1.7)),0.),.035,.030),5.));let c=vec3f(abs(q.x)-.0,q.y-.02,q.z-.50);o=un(o,vec2f(length(q-vec3f(0.,.02,.50))-.105,select(5.,11.,fract((t-.45)*2.4)<.5)));let g=p-vec3f(0.,0.,-.05);let ab=vem((t-.38)/.22);let a=rep(vec2f(p.x,p.y),4.,.785);return un(o,vec2f(cx3(vec3f(a.x-1.18-.8*(1.-ab),a.y,p.z-.10),vec3f(.28,.075,.12),.04)+select(9.,0.,ab>.01),0.));`,
luz:`let on=step(fract((t-.45)*2.4),.5)*step(.45,t)*sm(2.4,2.1,t);let f=vec2f(.14,-.90-.02+.19*sat((t-.5)/1.7));var c=C3*(cauda(length(q-vec2f(0.,.08)),.16)*.9*on)+clar(q-f,.075*gV*(.7+.5*h1(floor(t*30.))),C2);let l=length(q);let a=atan2(q.x,-q.y)/TAU+.5;let z=sat((t-.5)/1.6);let seg=step(.03,abs(fract(a*2.)-.0))*step(abs(fract(a*2.)-.5),.47);c+=(C1*ga(l-1.40,.030)*1.4+C2*ga(l-1.40,.012))*seg*step(z*.5,fract(a))*gV;return c+C1*anel(l,(t-.42)/.5,.6,1.1,3.);`,
grao:`let L=.25+.30*a.y;let p0=(t+a.x*2.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.35)||(t0>2.0)){return nada();}let s=floor(p0)*3.;let g=TAU*h1(n+s);let O=vec2f(21.,-137.+28.*sat((t-.5)/1.7));let o=O+uni(g)*(8.+60.*b.x)*vem(q)+vec2f(0.,45.*q*q);return traco(o,o-uni(g)*(4.+7.*b.z)*(1.-q),.6+1.2*b.z,mix(C1,C2,b.y)*(1.-q)*2.);`});
stat("CARGA_X",{c:[[1,.30,.03],[1,.76,.26],[1,.95,.74]],ruim:1,bri:.05,esc:`return 1.;`,np:420,fumo:1,rocha:1,
pose:`let k=t-.50;let s=step(0.,k);return vec4f(.20*exp(-max(k,0.)*4.)*sin(k*66.)*s,.14*exp(-max(k,0.)*4.)*cos(k*58.)*s,.16*exp(-max(k,0.)*3.)*sin(k*30.)*s,1.);`,
mapa:`if(t<.50){let g=1.+.22*sm(.15,.50,t)+.05*sin(t*70.);var q=(p-vec3f(0.,.06,.82))/g;var o=vec2f((length(q)-.52)*g,select(7.,3.,(fract(t*9.)<.5)&&(t>.2)));o=un(o,vec2f(max(abs(length(q)-.535)-.025,abs(q.y)-.085)*g,0.));return un(o,vec2f(max(length(q.xz)-.16,abs(q.y+.54)-.09)*.9*g,0.));}let k=t-.50;var o=vec2f(9.,0.);let g=rx(p-vec3f(0.,-.85,0.),.42);let r=rep(g.xz,5.,t*4.4);let e=rz(vec3f(r.y,g.y,r.x-1.12),t*3.);return un(o,vec2f(ext(sEstrela(e.xy,5.,.20,.09),e.z,.05,.02)*.8+3.*(1.-vem((t-1.05)/.3)),1.));`,
pinta:`let k=t-.50;if(k<0.){return vec4f(0.);}return fogo(q*K,k,190.,vec3f(.10,.030,.018),C1,C2,C3)*vec4f(1.,1.,1.,1.);`,
rosto:`let k=t-.50;s=vec4f(s.rgb*mix(1.,.36,step(0.,k)*sm(2.7,1.6,t))+C1*s.a*rachas(w*1.2,1.6*step(0.,k),2.)*1.2*sm(2.4,.7,t)*step(0.,k),s.a);`,
luz:`let k=t-.50;if(k<0.){return C1*cauda(length(q),.4)*.5*step(fract(t*9.),.5)*step(.2,t);}let l=length(q);return clar(q,.70*exp(-k*7.),C1)+C2*anel(l,k/.55,.3,2.1,5.)*1.3+C1*anel(length(q*vec2f(1.,2.6)),(k-.04)/.6,.3,2.0,3.5);`,
grao:`if(i<48u){let q=t-.50-.10*a.x*a.x;let D=1.2+.6*b.x;if((q<0.)||(q>D)){return nada();}let k=1.-exp(-q*2.4);let g=TAU*a.y;let o=uni(g)*(40.+190.*b.y)*k+vec2f(0.,-50.*q);return placa(o,(40.+70.*k)*(.6+.7*b.z),(a.z-.5)*2.4,1.,mix(vec3f(.05,.035,.032),vec3f(.24,.17,.14),b.y),3.,.55*sm(D,D*.3,q)*sm(0.,.05,q),1.+q/D*42.,3.*exp(-q*3.));}if(i<90u){let q=t-.50;if((q<0.)||(q>1.5)){return nada();}let g=n*2.4;let v=uni(g)*(180.+380.*b.x)+vec2f(0.,-140.);let o=v*(1.-exp(-q*1.5))/1.5+vec2f(0.,300.*q*q);return placa(o,(3.+13.*b.z*b.z)*sm(1.5,1.,q),n+q*(a.z-.5)*14.,.8,vec3f(.20,.13,.10),2.,1.,n,exp(-q*1.6)*1.4);}return fagulha(n,a,b,t-.50-.03*a.x,vec2f(0.),820.,240.,1.2,mix(C1,C2,b.z));`});
stat("CTRL",{c:[[1,.05,.20],[.46,.24,.12],[1,.70,.72]],ruim:1,bri:.12,esc:`return 1.;`,np:120,
extra:`fn pu(b:f32,t:f32)->f32{return sm(0.,.14,t-b)*sm(.47,.21,t-b);}fn LR(t:f32)->vec2f{return vec2f(pu(.55,t)+pu(1.25,t)+pu(1.80,t)*.6,pu(.90,t)+pu(1.55,t)+pu(1.80,t)*.6);}fn barra(t:f32)->vec3f{let f=LR(t);let e=vem((t-.10)/.35);return vec3f((f.y-f.x)*.10,-1.72-1.5*(1.-e)-.10*(f.x+f.y),(f.x-f.y)*.26);}fn noh(i:i32,t:f32)->vec2f{let f=pose(t);let l=array<vec2f,5>(vec2f(-.74,.30),vec2f(-.42,-.74),vec2f(0.,-.80),vec2f(.42,-.74),vec2f(.74,.30))[i];return f.xy+gira(l*f.w,f.z);}`,
pose:`let f=LR(t);let g=sm(.30,.60,t)*sm(2.6,2.2,t);return vec4f((f.y-f.x)*.17,g*(.30+.03*sin(6.*t))-.15*(f.x+f.y),(f.x-f.y)*.22+.02*g*sin(15.*t),1.-.22*g);`,
mapa:`let b=barra(t);var q=p-vec3f(b.xy,.30);q=rz(rx(q,-.35),-b.z);var o=vec2f(cx3(q,vec3f(.98,.060,.075),.035),1.);o=un(o,vec2f(cx3(q-vec3f(0.,-.06,0.),vec3f(.060,.055,.52),.035),1.));for(var i=0;i<5;i++){let x=(f32(i)-2.)*.44;o=un(o,vec2f(tor(ry(q-vec3f(x,.085,0.),1.571),.045,.016),0.));}for(var i=0;i<5;i++){let h=noh(i,t);o=un(o,vec2f(length(p-vec3f(h,.10))-.055,0.));}return o;`,
rosto:`let k=sm(.35,.7,t)*sm(2.6,2.2,t);s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.45)))*vec3f(1.35,.55,.62),.65*k),s.a);let e=length((vec2f(abs(w.x),w.y)-vec2f(.085,-.24))*vec2f(1.,1.3))-.045;s=vec4f(s.rgb+(C1*ga(max(e,0.),.05)*1.6+C3*sm(.01,-.01,e))*k,s.a);`,
luz:`let b=barra(t);let f=LR(t);var c=vec3f(0.);let g=vem((t-.18)/.28);for(var i=0;i<5;i++){let x=(f32(i)-2.)*.44;let A=b.xy+gira(vec2f(x,.12),b.z);let B=noh(i,t);let fo=select(select((f.x+f.y)*.5,f.x,i<2),f.y,i>2);let d=B-A;let L=length(d);let U=d/L;let v=q-A;let h=clamp(dot(v,U),0.,L*g);let ba=(1.-fo)*(.07*sin(t*8.+f32(i)*1.7)+.03*(f32(i)-2.))*sin(PI*h/L);let y=length(v-U*h-vec2f(-U.y,U.x)*ba);let on=ga(fract(h/L*1.2-t*1.9+f32(i)*.2)-.5,.07);c+=(C1*(ga(y,.017+.010*fo)*(1.2+1.2*fo)+cauda(y,.035)*(.18+.4*fo))+C3*ga(y,.007)*(.7+on*2.)+C1*ga(y,.05)*on*.8)*gV;}return c;`,
grao:`return gOrb(n,a,b,t,190.,C1*step(.45,b.z)*.8,1.4);`});
stat("ATORD",{c:[[1,.14,.08],[1,.78,.22],[1,.95,.75]],ruim:1,bri:.2,esc:`return 1.;`,np:150,
pose:`let u0=sat((t-.14)/2.2);let g=gV;return vec4f(.05*g*sin(t*5.),.05*g*cos(t*5.),12.566*(u0-.55*sin(u0*TAU)/TAU),1.-g*(.13+.07*pow(sin(u0*PI),2.)));`,
mapa:`var o=vec2f(9.,0.);let k=vem((t-.14)/.30);for(var j=0;j<2;j++){let s=select(-1.,1.,j==1);let g=rz(rx(p-vec3f(0.,s*.80,0.),.34*s),.10*sin(t*3.+f32(j)));let r=rep(g.xz,4.,t*(4.2-.7*f32(j))*s);let e=vec3f(r.y,g.y,r.x-1.38*k);let z=rz(e,t*5.+r.z);o=un(o,vec2f(ext(sEstrela(z.xy,5.,.215-.02*f32(j),.10),z.z,.06,.03)*.8,1.));o=un(o,vec2f(torY(g,1.38*k+.01,.014),0.));}return o;`,
luz:`let l=length(q);let a=atan2(q.y,q.x);let s=abs(fract((a+l*4.6-t*8.)/TAU)-.5)*TAU*l/sqrt(1.+21.*l*l);let sp=sm(1.05,.85,l)*sm(.06,.2,l);let k=t-.16;return (C1*ga(s,.055)*.75+C3*ga(s,.018)*.8)*sp*gV*.85+clar(q,.24*exp(-max(k,0.)*8.)*step(0.,k),C1)+C2*anel(l,k/.5,.3,1.5,3.6);`,
grao:`if(i<90u){return fagulha(n,a,b,t-.16,vec2f(0.),500.,80.,.8,mix(C1,C2,b.z));}return gOrb(n,a,b,t,190.,mix(C1,C2,b.y),3.4);`});
stat("SOBR",{c:[[.20,.58,1],[1,.30,.05],[1,.92,.80]],ruim:1,bri:.3,np:288,
pose:`let k=sm(.5,2.,t)*sm(2.7,2.2,t);return vec4f(.022*k*sin(t*70.),.04*k,0.,1.);`,
mapa:`let ho=sm(.6,1.7,t);var o=vec2f(length(p-vec3f(0.,-1.32,.10))-.30-.02*sin(t*30.)*ho,select(3.,4.,ho>.5));for(var i=0;i<2;i++){let f=f32(i);let q=rx(ry(p-vec3f(0.,-1.32,.10),t*(2.5+f)),1.1+.5*f);o=un(o,vec2f(tor(q,.44+.10*f,.030),7.));}for(var i=0;i<3;i++){let k=fract((t-.1)*.75+f32(i)/3.);let x=abs(p.x)-1.22;let y=.95-1.9*k;o=un(o,vec2f(ext(chev(vec2f(x,p.y-y),.20,.17)-.060*sin(PI*k)-.002,p.z-.25,.06,.025),1.));}return o;`,
rosto:`let y=.84-1.68*sm(.3,1.8,t);let f=sm(.02,-.02,y-w.y);let on=.02*sin(w.x*14.+t*9.);s=vec4f(s.rgb+(mix(C1,C2,sm(.8,-.8,w.y))*(.20*f+ga(w.y-y+on,.03)*1.3))*s.a*gV,s.a);`,
luz:`let ho=sm(.6,1.7,t);let v=q-vec2f(0.,-1.34);let co=mix(C1,C2,ho);return co*cauda(length(v),.22)*.8*gV+clar(v,.10*gV*(.8+.3*ho),co)*.7+C2*anel(length(v),(t-1.55)/.55,.3,1.5,3.4);`,
grao:`let c=i/48u;if(c<4u){let g=f32(c)*1.57+floor(t*7.)*1.7;let B=select(vec2f(0.,-200.)+uni(g)*105.,uni(g)*190.,c>1u);return gRaio(i,c,select(vec2f(0.,-200.),uni(g+.7)*150.,c>1u),B,t,mix(C1,C2,sm(.6,1.7,t)*.8),2.2,gV);}return gSobe(n,a,b,t,mix(C1,C2,step(.5,b.y)),180.);`});
stat("SANG",{c:[[.86,.006,.022],[1,.24,.20]],ruim:1,bri:.06,esc:`return 1.;`,np:110,
mapa:`var d=9.;for(var i=0;i<8;i++){let f=f32(i);let h=h3(f*7.7+3.);let q=max(t-.14-.16*h.x,0.);if(q<=0.){continue;}let x=-.76+.217*f+.05*(h.y-.5);let l=min(q*(.35+1.25*h.z),.45+1.35*h.y);let r=.050+.045*h.x;let y1=-.80+l;d=smin(d,cap(p,vec3f(x,-.82,.06),vec3f(x+.03*sin(l*7.+f),y1,.08),r*.75,r*.55),.09);d=smin(d,length((p-vec3f(x+.03*sin(l*7.+f),y1+.03,.09))*vec3f(1.,.78,1.))-r*1.25,.06);let g=fract(q*.95+h.z);let yy=y1+.12+1.3*g*g;d=min(d,length((p-vec3f(x+.03*sin(l*7.+f),yy,.10))*vec3f(1.,.70,1.))-r*.95*step(.45,q)*sm(1.,.8,g));}d=smin(d,cx3(p-vec3f(0.,-.87,.04),vec3f(.84*sat((t-.10)/.2),.050,.05),.045)+select(9.,0.,t>.11),.13);return vec2f(d*.8,6.);`,
rosto:`let y=-.84+1.5*sm(.2,2.,t);let n=nv(vec2f(w.x*.5,w.y*.1)).r;s=vec4f(s.rgb*mix(vec3f(1.),vec3f(.62,.30,.32),gV*sm(y+.25,y-.3,w.y+.5*n-.2))+C1*s.a*.05*gV,s.a);`,
luz:`let k=fract((t-.2)*1.2);let b=max(abs(q.x),abs(q.y));return C1*(ga(b-.93-.12*k,.030)*(1.-k)*1.1)*gV*step(.2,t)+C1*ga(length(q-vec2f(0.,1.3)),.7)*.14*gV;`,
grao:`let L=.5+.35*a.z;let p0=(t+a.x*2.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.7)||(t0>2.1)){return nada();}let o=vec2f((h1(n*3.+floor(p0))-.5)*260.,60.+300.*q*q);return placa(o,4.+7.*b.z,0.,.75,C1*1.15,10.,sm(1.,.75,q),1.,0.);`,
desenho:`if(k.x<10.5){let y=q.y;let d=min(length(q-vec2f(0.,.25))-.58,max(abs(q.x)-.55*sat((y+.95)/1.15),max(-y-.95,y-.25)));let m=sm(.05,-.05,d);let br=length((q-vec2f(-.2,.12))*vec2f(1.3,1.));return vec4f((c*(.55+.5*sat(-y))+vec3f(1.,.85,.85)*ga(br,.14)*.9)*m,m)*k.y;}`});
stat("EXAU",{c:[[.95,.12,.24],[.34,.30,.46],[.7,.72,.8]],ruim:1,bri:.10,esc:`return 1.;`,np:130,
pose:`let k=t-.42;let g=step(0.,k)*sm(2.65,2.25,t);return vec4f(0.,g*(.20+.05*sin(t*3.5)-.14*exp(-max(k,0.)*7.)*cos(k*28.)),.05*g*sin(t*3.5),1.-.10*g);`,
mapa:`let f=pose(t);let k=sat((t-.12)/.30);let q=rz(p-vec3f(0.,mix(-3.2,-1.18,k*k)+select(0.,f.y,t>.42),.10),-f.z);let w=.62+.26*q.y;var o=vec2f(cx3(vec3f(q.x*(.62/ w),q.y,q.z),vec3f(.62,.34,.42),.07)*.85,7.);o=un(o,vec2f(max(cx3(vec3f(q.x*(.62/w),q.y-.20,q.z),vec3f(.645,.055,.445),.03),0.)*.85,1.));o=un(o,vec2f(tor(q-vec3f(0.,-.44,0.),.17,.052),0.));let z=vec3f(q.xy,q.z-.43);return un(o,vec2f(max(ext(chev(vec2f(z.x,.16-z.y-.0),.22,.16)-.045,z.z,.03,.015),0.),3.));`,
rosto:`s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.36))),.80*gV*step(.42,t))*(1.-.18*gV),s.a);`,
luz:`let k=t-.42;var c=vec3f(0.);for(var i=0;i<4;i++){let h=fract((t-.2)*.85+f32(i)*.25);let y=-.9+2.4*h;let d=chev(vec2f(abs(q.x)-1.22,-(q.y-y)),.18,.15);c+=(C1*ga(d,.035)*1.2+C1*cauda(d,.06)*.25)*sin(PI*h)*gV;}if(k>0.){let e=vec2f(q.x,(q.y-1.05)*3.6);c+=C1*anel(length(e),k/.55,.5,1.3,3.)*.9+clar(q-vec2f(0.,-.80),.13*exp(-k*10.),C1);}return c;`,
grao:`if(i<40u){let s=select(-1.,1.,(i&1u)==1u);return fagulha(n,a,b,t-.42,vec2f(s*92.,-118.),260.,200.,.6,mix(C1,C3,b.z));}return gCai(n,a,b,t,C1*step(.4,b.z),190.);`});
stat("FRAG",{c:[[1,.10,.22],[.72,.90,1]],ruim:1,bri:.10,np:240,esc:`return 1.;`,
pose:`let k=t-.55;return vec4f(.08*exp(-max(k,0.)*8.)*sin(k*85.)*step(0.,k),.05*exp(-max(k,0.)*8.)*step(0.,k),0.,1.);`,
mapa:`let g=vem((t-.12)/.25);let k=max(t-.55,0.);let q0=p-vec3f(.10,-.08,0.);let r=rep(q0.xy,9.,.25);let an=select(0.,1.,length(q0.xy)>.52);let h=h3(r.z*3.7+an*23.);let U=uni(r.z*TAU/9.+.25);let v=vec3f(U*(.55+.9*h.x)*(.35+.65*an),.7*h.y)*(1.-exp(-k*2.2))/1.1+vec3f(0.,.62*k*k*(.4+.6*h.z),0.);var q=p-vec3f(.10,-.08,0.)-v;let c=U*select(.28,.72,an>.5);var z=vec3f(q.xy-c,q.z-.22);z=rz(rx(z,k*2.4*(h.x-.5)),k*3.*(h.y-.5));let w=vec3f(z.xy+c,z.z);let sec=abs(dot(w.xy,vec2f(-U.y,U.x)))-dot(w.xy,U)*.364;let ra=length(w.xy);let anel_=select(ra-.52,.52-ra,an>.5);let f=.010*step(.001,k)+.001;let b=cx2(w.xy+vec2f(.10,-.08),vec2f(.92));return vec2f(max(max(max(sec,anel_)+f,b),abs(w.z)-.035)*.55+select(0.,3.,g<.02),2.);`,
rosto:`let k=max(t-.55,0.);let v=w-vec2f(.10,-.08);let ra=rachas(v*1.3+.3,2.2*vem(k/.25),7.);s=vec4f(s.rgb*(1.-.25*gV*step(.55,t))+(C1*ra*1.9+C2*ra*ra*.8+C1*ga(length(v),.5)*exp(-k*4.)*step(.55,t))*s.a*gV,s.a);`,
luz:`let k=t-.55;let H=vec2f(.10,-.08);return tiro(q,vec2f(2.3,-1.5),H,.32,.55,C1)+(clar(q-H,.24*exp(-max(k,0.)*9.),C1)+C1*anel(length(q-H),k/.6,.2,1.7,3.6)+C2*anel(length(q-H),(k-.06)/.6,.2,1.4,2.))*step(0.,k);`,
grao:`return cair(n,a,b,t-.55-.03*a.x,vec2f(15.,-12.),560.,mix(C2,C1,step(.75,b.y))*.7,12.);`});
stat("BKI",{c:[[1,.09,.16],[.24,.62,1]],ruim:1,bri:.14,np:240,esc:`return 1.;`,
mapa:`let g=vem((t-.12)/.30);let q=ry(p-vec3f(0.,0.,.62),.35*sin(t*2.2));let off=sm(.88,1.05,t);var o=vec2f(ext(raio2(q.xy/vec2f(.80,.92)/max(g,.05))*.8*max(g,.05)-.03,q.z,.11,.05)*.85,select(3.,7.,off>.5));if(off<.5){o.y=4.;}let k=vem((t-.70)/.20);let z=p-vec3f(0.,0.,.80);let R=mix(2.2,1.12,k);o=un(o,vec2f(tor(z,R,.095)+select(3.,0.,t>.70),0.));let b=rz(z,.785);let k2=vem((t-.86)/.16);o=un(o,vec2f(cx3(vec3f(b.x+1.12*(1.-k2),b.y,b.z),vec3f(1.12*k2+.001,.080,.075),.035)+select(3.,0.,t>.86),0.));let r=rep(z.xy,8.,t*.5);return un(o,vec2f(length(vec3f(r.x-R,r.y,z.z-.09))-.045+select(3.,0.,t>.70),7.));`,
luz:`let on=1.-sm(.88,1.02,t);let k=t-.88;return C2*(ga(length(q),.75)*.35+ven(nv(q*.4+t*.3).g)*ga(length(q)-.9,.4)*.3)*on*gV+clar(q,.24*exp(-max(k,0.)*8.)*step(0.,k),C1)+C1*anel(length(q),k/.6,.7,1.4,3.6);`,
rosto:`let k=sm(.88,1.1,t)*sm(2.6,2.2,t);s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.33))),.55*k),s.a);`,
grao:`if(i<96u){let c=i/48u;let g=f32(c)*3.1+floor(t*7.)*1.7;return gRaio(i,c,uni(g)*60.,uni(g+.6)*200.,t,C2,2.4,sm(.15,.3,t)*sm(.95,.80,t));}return fagulha(n,a,b,t-.88,vec2f(0.),480.,240.,.9,mix(C1,C2,step(.55,b.z)));`});
stat("ANTIB",{c:[[1,.08,.20],[.16,1,.42]],ruim:1,bri:.14,np:220,esc:`return 1.;`,
mapa:`var o=vec2f(9.,0.);let off=sm(.86,1.0,t);let s=vem((t-.12)/.3);for(var i=0;i<2;i++){let f=f32(i);let x=(f*2.-1.)*.36;let y=mix(1.6,-.02,vem((t-.12-.08*f)/.45))+.30*(1.-off)*0.+off*.10;let q=ry(p-vec3f(x,y,.60),.4*sin(t*2.+f));let d=min(cx2(q.xy-vec2f(0.,.18),vec2f(.085,.32)),tri2(q.xy,vec2f(0.,-.52),vec2f(-.27,-.10),vec2f(.27,-.10)))-.025;let br=off*(.05*(f*2.-1.));o=un(o,vec2f(ext(d,q.z,.09,.045)*.9,select(4.,7.,off>.5)));}let k=vem((t-.68)/.20);let z=p-vec3f(0.,0.,.84);let R=mix(2.3,1.14,k);o=un(o,vec2f(tor(rx(z,(1.-k)*2.),R,.10)+select(3.,0.,t>.68),0.));let k2=vem((t-.84)/.16);let b=rz(z,.785);return un(o,vec2f(cx3(vec3f(b.x+1.14*(1.-k2),b.y,b.z),vec3f(1.14*k2+.001,.085,.080),.035)+select(3.,0.,t>.84),0.));`,
luz:`let on=1.-sm(.86,1.,t);let k=t-.86;var c=C2*(ga(length(q),.8)*.30)*on*gV+clar(q,.24*exp(-max(k,0.)*8.)*step(0.,k),C1)+C1*anel(length(q),k/.6,.7,1.4,3.6);for(var i=0;i<2;i++){let T=1.30+.40*f32(i);let H=vec2f(select(-.75,.75,i==1),.85);c+=tiro(q,H*2.2,H,T-.20,T,C2);let z=t-T;if(z>0.){c+=mix(C2,C1,sm(0.,.12,z))*anel(length(q-H),z/.35,.05,.42,2.4)*1.2;}}return c;`,
rosto:`let k=sm(.86,1.05,t)*sm(2.6,2.2,t);s=vec4f(mix(s.rgb,s.rgb*vec3f(.95,.42,.46),.6*k)+C2*s.a*.16*sm(.2,.4,t)*(1.-sm(.86,1.,t)),s.a);`,
grao:`if(i<130u){return fagulha(n,a,b,t-.86,vec2f((a.x-.5)*130.,0.),460.,260.,.9,mix(C1,C2,step(.5,b.z)));}let w=i%2u;return fagulha(n,a,b,t-1.30-.40*f32(w),vec2f(select(-112.,112.,w==1u),127.),240.,140.,.6,mix(C1,C2,step(.5,b.z)));`});
stat("BCURA",{c:[[1,.06,.10],[.22,1,.40]],ruim:1,bri:.10,np:200,esc:`return 1.;`,
pose:`let k=t-.80;return vec4f(.06*exp(-max(k,0.)*9.)*sin(k*85.)*step(0.,k),.04*exp(-max(k,0.)*9.)*step(0.,k),0.,1.);`,
mapa:`let g=elast((t-.12)*.95);let k=max(t-.80,0.);let U=uni(-.72);let N=vec2f(-U.y,U.x);var o=vec2f(9.,0.);for(var i=0;i<2;i++){let s=select(-1.,1.,i==1);var q=p-vec3f(0.,0.,.70)-vec3f(N*s*(.34*(1.-exp(-k*4.)))+vec2f(0.,.55*k*k),0.);q=rz(q,-s*k*.55);q=ry(q,select(.45*sin(t*2.6),0.,k>0.)+s*k*.6);let w=mix(q.xy,q.xy,1.);let c=dot(w,N)*s;let d=ext(max(mais(q.xy,.72*max(g,.02))-.03,select(-9.,-c+.012,k>0.)),q.z,.16,.05)*.85;o=un(o,vec2f(d,select(4.,7.,k>.12)));}return o;`,
pinta:`return golpe(q,-.72,1.85,.085,.72,.75,C1);`,
luz:`let on=step(t,.80);let k=t-.80;return C2*(ga(length(q),.8)*.36*gV*on)+C2*anel(length(q),(t-.2)/.55,.4,1.3,3.)+clar(q,.26*exp(-max(k,0.)*8.)*step(0.,k),C1)+C1*anel(length(q),k/.6,.5,1.5,3.6)+C1*cauda(abs(length(q)-1.30),.05)*.35*sm(.9,1.1,t)*gV+C1*ga(length(q)-1.30,.035)*1.1*sm(.9,1.1,t)*gV+C1*ga(dot(q,vec2f(.659,.752)),.035)*sm(1.30,1.26,length(q))*.9*sm(1.0,1.2,t)*gV;`,
rosto:`let k=sm(.80,1.,t)*sm(2.6,2.2,t);s=vec4f(mix(s.rgb,s.rgb*vec3f(.95,.40,.44),.55*k)+C2*s.a*.18*sm(.2,.4,t)*step(t,.8),s.a);`,
grao:`return fagulha(n,a,b,t-.80,uni(-.72)*(a.x-.5)*260.,480.,260.,.9,mix(C1,C2,step(.5,b.z)));`});
stat("DREN",{c:[[.16,.62,1],[.74,.96,1]],ruim:1,bri:.35,np:300,extra:`fn cam_(k:f32,j:f32)->vec2f{let a=j*2.1;let A=uni(a)*.55*(1.-k);return mix(A,vec2f(-2.25,-.55),k*k)+vec2f(0.,-.75*sin(PI*k)*(.6+.4*sin(j*1.7)));}`,
mapa:`var o=vec2f(length(p-vec3f(0.,0.,.62))-.24-.03*sin(t*15.),9.);let g=rx(ry(p-vec3f(0.,0.,.62),.35),1.15);o=un(o,vec2f(tor(g,.46,.030),0.));for(var j=0;j<4;j++){let f=f32(j);let k=(t-.42-.36*f)/.62;if((k<0.)||(k>1.)){continue;}let c=cam_(k,f);let q=p-vec3f(c,.70);o=un(o,vec2f(length(q)-.17*sm(0.,.2,k),4.));o=un(o,vec2f(tor(ry(rx(q,1.1),t*6.),.27*sm(0.,.2,k)+.001,.022),0.));}return o;`,
luz:`let l=length(q);let a=atan2(q.y,q.x);let n=nv(vec2f((a+l*2.6-t*2.6)/TAU*2.,l*.25+t*.35));var c=(C1*ven(n.r)*.55+C2*ven(n.g)*.25)*ga(l-.8,.55)*gV+C1*(ga(l-.29,.03)*1.4+cauda(l-.29,.09)*.35)*step(.22,l)*gV;for(var j=0;j<4;j++){let f=f32(j);let k=(t-.42-.36*f)/.62;if((k<0.)||(k>1.25)){continue;}for(var i=1;i<9;i++){let kk=k-.045*f32(i);if((kk<0.)||(kk>1.)){continue;}c+=C1*ga(length(q-cam_(kk,f)),.12-.009*f32(i))*.38*(1.-.1*f32(i));}}return c;`,
rosto:`let l=length(w);let k=sm(.3,1.8,t)*sm(2.6,2.2,t);s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.30))),.6*k)+C1*s.a*ga(l,.6)*.12*gV,s.a);`,
grao:`return gSuga(n,a,b,t,mix(C1,C2,b.y),280.,3.);`});
stat("PROV",{c:[[1,.42,.04],[1,.08,.04]],ruim:1,bri:.22,np:200,
pose:`let k=exp(-fract((t-.3)*1.9)*7.)*step(.3,t)*gV;return vec4f(.04*k*sin(t*80.),0.,.03*k*sin(t*66.),1.+.06*k);`,
mapa:`let pu=1.+.12*exp(-fract((t-.3)*1.9)*6.)*step(.3,t);let v=(p-vec3f(.78,-.80,.42))/pu;let a=abs(v.xy);let d=abs(length(a-vec2f(.50))-.38);let m=max(d-.0,max(a.x,a.y)-.47);var o=vec2f(length(vec2f(max(m,0.),v.z*.9))-.055,1.);let r=rep(p.xy,4.,.785);let w=1.55-.16*abs(sin(t*6.));let e=vec3f(r.x-w,r.y,p.z-.25);let c=sat((e.x+.30)/.52);o=un(o,vec2f(max(length(vec2f(e.y,e.z))-.20*c,max(-e.x-.30,e.x-.22))*.72,0.));o=un(o,vec2f(max(abs(length(p.xy)-1.12)-.035,abs(p.z+.05)-.05)+.0,0.));return o;`,
rosto:`let k=exp(-fract((t-.3)*1.9)*4.)*step(.3,t);let ca=max(length((w-vec2f(0.,.62))*vec2f(.82,1.))-.42,w.y-.60);s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.55)))*vec3f(1.7,.60,.32),.62*gV)+C2*s.a*(.05+.18*k)*gV,s.a);`,
luz:`let k=fract((t-.3)*1.9);let v=q-vec2f(.78,-.80);var c=C2*cauda(length(v),.20)*.35*gV+C1*anel(length(q),k/.8,.9,.7,2.6)*gV*step(.3,t);let r=rep(q,4.,.785);c+=C1*ga(r.y,.018)*sm(1.35,.95,r.x)*sm(.88,1.0,r.x)*1.1*gV;return c;`,
grao:`if(i<80u){let L=.5+.3*a.z;let p0=(t+a.x*2.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.35)||(t0>2.0)){return nada();}let s=select(-1.,1.,b.x>.5);let o=vec2f(s*(130.+60.*q),-110.-90.*q+30.*b.y);return placa(o,(12.+20.*q),q*2.+n,1.,vec3f(.34,.30,.28),3.,.0,1.+q*40.,0.);}return gSuga(n,a,b,t,mix(C1,C2,b.y),270.,.0);`});
stat("DILAC",{c:[[.98,.03,.09],[1,.62,.50]],ruim:1,bri:.05,np:260,esc:`return 1.;`,extra:`fn TD(i:i32)->f32{return .16+.20*f32(i);}`,
pose:`var x=vec2f(0.);for(var i=0;i<3;i++){let k=t-TD(i)-.06;if(k>0.){x+=vec2f(-.10,.06)*select(-1.,1.,i==1)*exp(-k*9.)*cos(k*40.);}}return vec4f(x,x.x*.5,1.);`,
mapa:`var d=9.;for(var i=0;i<3;i++){let k=t-TD(i)-.10;if(k<0.){continue;}let f=f32(i);let U=uni(-1.24);let N=vec2f(-U.y,U.x);let O=vec2f(-.42+.42*f,.02);let e=p-vec3f(O,.05);let x=dot(e.xy,U);let y=dot(e.xy,N)+.05*(x*x-.4);let w=.075*(1.-pow(abs(x)/.92,2.))*sm(0.,.12,k);d=smin(d,length(vec3f(max(abs(x)-.86,0.),max(abs(y)-w*.55,0.),e.z))-.030*sm(0.,.1,k)*step(abs(x),.92),.05);for(var j=0;j<2;j++){let h=h3(f*5.+f32(j)*13.+2.);let q=max(k-.12-.2*h.x,0.);let xx=(h.y-.5)*1.1;let A=O+U*xx;let l=min(q*(.35+.9*h.z),.9);d=smin(d,cap(p,vec3f(A,.06),vec3f(A+vec2f(.02*sin(l*9.),l),.08),.024,.036+.02*h.x)+select(9.,0.,q>0.),.06);}}return vec2f(d*.75,6.);`,
pinta:`var o=vec4f(0.);for(var i=0;i<3;i++){let f=f32(i);let e=golpe(q-vec2f(-.42+.42*f,.02),-1.24+3.1416*f32(i==1),1.75,.105,TD(i),.80,C1);o=por(o,e,1.);}return o;`,
rosto:`for(var i=0;i<3;i++){let k=t-TD(i)-.06;if(k<0.){continue;}let v=gira(w-vec2f(-.42+.42*f32(i),.02),1.24);let y=v.y+.05*(v.x*v.x-.4);let m=sm(1.0,.6,abs(v.x));s=vec4f(mix(s.rgb,vec3f(.035,.0,.004),.9*ga(y,.075)*m*gV)+C1*s.a*(ga(abs(y)-.08,.022)*1.0+ga(y,.17)*.35)*m*gV,s.a);}`,
luz:`var c=vec3f(0.);for(var i=0;i<3;i++){let k=t-TD(i)-.08;if(k>0.){let O=vec2f(-.42+.42*f32(i),.02);c+=clar(q-O,.16*exp(-k*11.),C1)+C1*anel(length(q-O),k/.45,.2,1.1,2.4)*.7;}}return c;`,
grao:`let j=i32(i%3u);let q=t-TD(j)-.08;return cair(n,a,b,q,vec2f(-63.+63.*f32(j),3.)+uni(-1.24)*(a.z-.5)*220.,420.,C1,11.);`,
desenho:`if(k.x<10.5){let y=q.y;let d=min(length(q-vec2f(0.,.25))-.58,max(abs(q.x)-.55*sat((y+.95)/1.15),max(-y-.95,y-.25)));let m=sm(.05,-.05,d);let br=length((q-vec2f(-.2,.12))*vec2f(1.3,1.));return vec4f((c*(.55+.5*sat(-y))+vec3f(1.,.85,.85)*ga(br,.14)*.9)*m,m)*k.y;}`});
stat("EXP",{c:[[1,.24,.12],[.66,.72,.84],[1,.86,.62]],ruim:1,bri:.10,np:220,esc:`return 1.;`,
pose:`let k=t-.62;return vec4f(.05*exp(-max(k,0.)*9.)*sin(k*80.)*step(0.,k),0.,0.,1.);`,
mapa:`let g=elast((t-.12)*.95);let k=vem((t-.62)/.35);var o=vec2f(9.,0.);for(var i=0;i<2;i++){let s=select(-1.,1.,i==1);var q=p-vec3f(s*.78*k,.02+.10*k*k+.35*pow(max(t-1.,0.),2.)*0.,.70-.1*k);q=rz(ry(q,s*.85*k),s*.16*k);let z=q/max(1.06*g,.03);var w=z;w.z+=.20*dot(w.xy,w.xy);let d=escudo2(w.xy);let zi=.045*(abs(fract(w.y*3.+.25)-.5)*4.-1.)*sm(.5,.62,t+.0);let co=(-s*(w.x+zi)+.006*step(.62,t));let m=max(ext(d,w.z,.060,.035),co);let au=max(ext(abs(d+.07)-.07,w.z-.03,.075,.035),co);o=un(o,vec2f(m*1.06*max(g,.03)*.8,7.));o=un(o,vec2f(au*1.06*max(g,.03)*.8,1.));}let r=rep(p.xy,4.,0.);let k2=vem((t-.95)/.25);let q=p-vec3f(0.,0.,.42);o=un(o,vec2f(tor(q,mix(1.3,.46,k2),.030)+select(3.,0.,t>.95),0.));return un(o,vec2f(cx3(vec3f(r.x-mix(1.4,.52,k2),r.y,q.z),vec3f(.13,.022,.03),.012)+select(3.,0.,t>.95),0.));`,
rosto:`let k=sm(.62,1.,t)*sm(2.6,2.2,t);let l=length(w);let ra=rachas(w*1.2,1.4*k,9.);s=vec4f(s.rgb+(C1*(ga(l,.36)*.9+ra*1.1)+C3*ga(l,.13)*.9)*s.a*k*(.8+.25*sin(t*13.)),s.a);`,
luz:`let k=sm(.62,1.,t)*gV;let z=t-.62;let x=q.x+.045*(abs(fract(q.y*3.+.25)-.5)*4.-1.);var c=C3*(ga(x,.02)*1.4+cauda(x,.06)*.5)*exp(-abs(z)*9.)*sm(1.1,.9,abs(q.y));c+=clar(q,.10*k*(.8+.25*sin(t*13.)),C1)+C1*anel(length(q),z/.55,.3,1.5,3.4);let T=1.45;c+=tiro(q,vec2f(2.4,-.9),vec2f(0.),T-.22,T,C1);let b=t-T;if(b>0.){c+=clar(q,.26*exp(-b*8.),C1)+C3*anel(length(q),b/.5,.2,1.2,3.);}return c;`,
grao:`return fagulha(n,a,b,t-select(.62,1.45,i%2u==1u),vec2f(0.,(a.x-.5)*select(250.,20.,i%2u==1u)),440.,240.,.8,mix(C1,C2,step(.5,b.z)));`});
stat("PARAL",{c:[[.66,.32,1],[1,.95,.42]],ruim:1,bri:.3,np:480,
pose:`let k=step(.5,fract(t*3.2))*gV;return vec4f(.030*k*sin(t*120.),.022*k*cos(t*111.),.02*k*sin(t*97.),1.);`,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<3;i++){let y=-.62+.62*f32(i);let q=rx(p-vec3f(0.,y,0.),.16);let R=1.24-.10*abs(f32(i)-1.);o=un(o,vec2f(max(abs(length(q.xz)-R)-.035,abs(q.y)-.060),7.));let r=rep(q.xz,8.,t*.6*select(-1.,1.,i==1));o=un(o,vec2f(cx3(vec3f(r.x-R,q.y,r.y),vec3f(.075,.095,.10),.03),select(0.,1.,(i32(r.z)&1)==1)));}return o;`,
rosto:`let k=gV;let n=nv(w*.45+floor(t*9.)*.37);s=vec4f(mix(s.rgb,vec3f(dot(s.rgb,vec3f(.36)))*vec3f(1.05,.95,1.25),.65*k)+(C1*ven(n.g)*.85+C2*ven(n.r)*.35)*s.a*k*step(.35,h1(floor(t*14.))),s.a);`,
luz:`let b=max(abs(q.x),abs(q.y));let f=.5+.6*h1(floor(t*18.));return C1*(ga(b-.87,.025)*1.1+cauda(b-.87,.06)*.25)*gV*f+C2*anel(length(q),(t-.14)/.5,.5,1.3,3.2);`,
grao:`let c=i/48u;let g=f32(c);let s=select(-1.,1.,(c&1u)==1u);let x=s*(128.+50.*h1(floor(t*7.)+g));if(c<6u){let y0=-150.+100.*f32(c/2u);return gRaio(i,c,vec2f(x,y0),vec2f(s*(120.+40.*h1(g+floor(t*7.)*3.)),y0+105.),t,mix(C1,C2,step(.5,h1(g*3.))),2.4,gV);}return gRaio(i,c,vec2f(-180.,(h1(g+floor(t*7.))-.5)*230.),vec2f(180.,(h1(g*5.+floor(t*7.))-.5)*230.),t,mix(C1,C2,step(.6,h1(g*3.))),2.2,gV*.85);`});
stat("PAVOR",{c:[[.46,.12,.95],[.85,.60,1]],ruim:1,bri:.16,np:200,fumo:1,esc:`return 1.;`,
pose:`let k=sm(.35,.8,t)*sm(2.6,2.2,t);return vec4f(.025*k*sin(t*67.),.05*k+.02*k*sin(t*59.),.025*k*sin(t*51.),1.-.13*k);`,
mapa:`let k=vem((t-.14)/.75);let in_=sm(1.25,1.75,t);let q=(p-vec3f(.0,mix(.6,-.92,k)+.05*sin(t*2.6)+.10*in_,-1.0+.35*in_))/1.62;let z=rx(ry(q,.16*sin(t*1.9)),.16*in_);var o=caveira(vec3f(z.x,z.y-.10*sat(z.y-.36)*0.,z.z))*vec2f(1.62,1.);for(var i=0;i<2;i++){let s=select(-1.,1.,i==1);let g=t*1.6+f32(i)*2.;let c=vec3f(s*(1.45+.1*sin(g)),.35+.18*cos(g*1.3),.25);let e=caveira(ry(p-c,-s*.45)/.46);let v=vem((t-.55-.12*f32(i))/.35);o=un(o,vec2f(e.x*.46+2.*(1.-v),e.y));}return o;`,
tras:`let n=nv(q*.30+vec2f(.03*t,-.12*t));let l=length(q-vec2f(0.,-.6));return (C1*ga(l,1.25)*.35+C1*n.r*n.g*ga(l,1.5)*.55)*gV;`,
rosto:`let k=sm(.35,.8,t)*sm(2.6,2.2,t);let n=nv(w*.35+vec2f(t*.08,t*.05));s=vec4f(mix(s.rgb,s.rgb*vec3f(.42,.34,.62),.8*k)*(1.-.45*k*sm(-.2,-.9,w.y)*n.g),s.a);`,
luz:`let k=t-.75;return C1*anel(length(q-vec2f(0.,-.6)),k/.8,.7,1.5,3.)*.7;`,
grao:`if(i<70u){let L=1.2+.7*a.z;let p0=(t+a.x*4.)/L;let q=fract(p0);let t0=t-q*L;if((t0<.0)||(t0>1.8)){return nada();}let s=floor(p0)*3.;let x=(h1(n*3.+s)-.5)*520.;return placa(vec2f(x+20.*sin(n+q*4.),175.-(60.+90.*b.x)*q),(40.+55.*q)*(.7+.6*b.z),(a.z-.5)*2.,1.,mix(vec3f(.03,.012,.06),vec3f(.20,.09,.36),b.y),3.,.42*sin(PI*q),1.+q*44.,0.);}return gSobe(n,a,b,t,mix(C1,C2,b.y),200.);`});
stat("RESTR",{c:[[1,.66,.20],[.80,.34,.08]],ruim:1,bri:.06,esc:`return 1.;`,np:180,
pose:`let k=t-.52;let l=t-.80;return vec4f(.03*exp(-max(k,0.)*8.)*sin(k*70.)*step(0.,k),.05*exp(-max(l,0.)*8.)*cos(l*44.)*step(0.,l),0.,1.-.07*vem((t-.34)/.25)*sm(2.6,2.2,t));`,
mapa:`var o=vec2f(9.,0.);let te=.02*sin(t*24.)*exp(-max(t-.55,0.)*3.);for(var i=0;i<2;i++){let s=select(-1.,1.,i==1);let k=vem((t-.12-.10*f32(i))/.40);var q=rz(p,s*.785);let x=q.x-s*5.2*(1.-k)*0.;let co=abs(q.x)-mix(.0,1.95,k);let z=q.z-.42-.10*f32(i)+.12*q.x*q.x*.6;o=un(o,vec2f(max(corrente(vec3f(q.x-3.*(1.-k),q.y+te*cos(q.x*3.),z),.215)*.9,co),0.));}let k=vem((t-.62)/.20);let l=p-vec3f(0.,-2.2*(1.-k)+.05,.80);var c=vec2f(cx3(l-vec3f(0.,.12,0.),vec3f(.34,.27,.13),.07),1.);c=un(c,vec2f(max(abs(cx3(l-vec3f(0.,.12,.10),vec3f(.285,.215,.06),.04)),-l.z+.10)-.018,0.));let h=vec3f(l.x,min(l.y+.17-.0,0.)*1.,l.z);let ar=vec3f(l.x,l.y+.18+.14*(1.-vem((t-.80)/.08)),l.z);c=un(c,vec2f(max(length(vec2f(length(vec2f(ar.x,min(ar.y+.06,0.)))-.205,ar.z))-.058,ar.y-.06),7.));let f=l-vec3f(0.,.10,.14);c=un(c,vec2f(max(min(length(f.xy)-.062,max(abs(f.x)-.028,abs(f.y-.09)-.09)),abs(f.z)-.02),4.));return un(o,c+vec2f(select(9.,0.,t>.62),0.));`,
luz:`let k=t-.52;let l=t-.82;return C1*anel(length(q),k/.5,1.4,-.7,2.4)*.7*step(0.,k)+clar(q-vec2f(0.,.05),.20*exp(-max(l,0.)*9.)*step(0.,l),C1)+C1*anel(length(q),l/.55,.3,1.4,3.4);`,
rosto:`s=vec4f(s.rgb*mix(vec3f(1.),vec3f(.62,.52,.50),gV*step(.4,t)),s.a);`,
grao:`if(i<100u){return fagulha(n,a,b,t-.82,vec2f(0.,8.),440.,260.,.8,mix(C2,C1,b.z));}let s=vec2f(select(-1.,1.,(i&1u)==1u),select(-1.,1.,(i&2u)==2u));return fagulha(n,a,b,t-.48,s*112.,260.,220.,.6,mix(C2,C1,b.z));`});
stat("DESTR",{c:[[1,.05,.12],[1,.82,.40]],ruim:1,bri:.16,np:230,esc:`return 1.;`,
pose:`let k=t-.86;return vec4f(.09*exp(-max(k,0.)*7.)*sin(k*80.)*step(0.,k),.06*exp(-max(k,0.)*7.)*step(0.,k),0.,1.);`,
mapa:`let k=max(t-.86,0.);let g=vem((t-.12)/.35);var o=vec2f(9.,0.);if(k<=0.){o=vec2f(torY(rx(p-vec3f(0.,-1.28-.8*(1.-g)+.03*sin(t*5.),.10),.34),.56,.062),4.);}else{let c0=vec3f(0.,-1.28,.10);for(var i=0;i<6;i++){let f=f32(i);let h=h3(f*4.1+1.);let a=f*TAU/6.+.3;let D=vec3f(cos(a)*(.5+.7*h.x),-.55*h.y,sin(a)*.8)*(1.-exp(-k*2.))*1.1+vec3f(0.,1.15*k*k,0.);var q=rx(p-c0-D,.34);let m=vec3f(cos(a),0.,sin(a))*.56;q=rz(rx(q-m,k*5.*(h.x-.5)),k*7.*(h.y-.5))+m;let b=atan2(q.z,q.x)-a;let bb=abs((fract(b/TAU+.5)-.5)*TAU)-.46;o=un(o,vec2f(max(torY(q,.56,.062),bb*.5),select(4.,7.,k>.35)));}}let s=vem((t-.98)/.35);let z=(p-vec3f(0.,.04+.03*sin(t*4.),.72))/.98;let e=caveira(ry(z,.22*sin(t*2.)));return un(o,vec2f(e.x*.98+select(9.,2.*(1.-s),t>.98),e.y));`,
pinta:`return golpe(q-vec2f(0.,-1.28),-.50,1.25,.080,.78,.65,C1);`,
rosto:`let k=sm(.9,1.2,t)*sm(2.6,2.2,t);s=vec4f(s.rgb*mix(vec3f(1.),vec3f(.45,.20,.24),k)+(C2*ga(w.y+.9,.5)*.25*(1.-sm(.8,.9,t))*gV+C1*rachas(w,1.6*k,4.)*1.0)*s.a,s.a);`,
luz:`let k=t-.86;let v=q-vec2f(0.,-1.28);return clar(v,.24*exp(-max(k,0.)*8.)*step(0.,k),C1)+C1*anel(length(v),k/.6,.3,1.6,3.6)+C1*anel(length(q),(t-1.05)/.7,.4,1.4,3.)+C2*cauda(length(v*vec2f(1.,2.)),.3)*.25*gV*step(t,.86);`,
grao:`if(i<130u){return fagulha(n,a,b,t-.86,vec2f((a.x-.5)*150.,-190.),420.,300.,1.,mix(C1,C2,step(.4,b.z)));}return gSobe(n,a,b,max(t-.8,0.),mix(C1,C1*.5,b.y),180.);`});
/* ---- limpeza ---- */
stat("PURIF",{c:[[.52,1,.60],[1,.95,.70],[.42,.10,.62]],bri:.3,np:220,
mapa:`var o=vec2f(9.,0.);for(var i=0;i<2;i++){let k=fract((t-.1)*.60+f32(i)*.5);let y=1.25-2.5*k;o=un(o,vec2f(torY(rx(p-vec3f(0.,y,0.),.14),1.28,.045*sin(PI*k)+.001),select(0.,3.,i==1)));}for(var i=0;i<4;i++){let f=f32(i);let k=(t-.30-.26*f)/.95;if((k<0.)||(k>.9)){continue;}let s=select(-1.,1.,(i&1)==1);let c=vec3f(s*(.30+.18*f)+.14*sin(k*7.+f),.35-1.75*k,.55);let q=(p-c)/.40;let e=caveira(ry(q,.5*sin(k*5.+f)));let di=sm(.35,.85,k);let v=nv(q.xy*.5+f*.3).r;o=un(o,vec2f(e.x*.40+.12*max(di*1.25-v,0.)+select(0.,.5,di*1.25-v>.0),select(5.,3.,(e.y<4.)||((abs(di*1.25-v)<.16)&&(di>.01)))));}return o;`,
tras:`let n=nv(vec2f(q.x*.5,q.y*.10+t*.35));let n2=nv(vec2f(q.x*1.3,q.y*.14+t*.6));return (mix(C2,BR,.3)*(.10+.42*ven(n.r))+C1*ven(n2.g)*.35)*ga(q.x,.95)*gV;`,
rosto:`let y=.95-2.2*sm(.25,1.6,t);let f=sm(-.05,.05,w.y-y);s=vec4f(mix(s.rgb*vec3f(.55,.42,.66),s.rgb,max(f,step(2.5,t)))+(C1*ga(w.y-y,.07)*1.1+C2*ga(w.y-y,.02)*1.1+C2*.06*f)*s.a*gV,s.a);`,
luz:`let y=.95-2.2*sm(.25,1.6,t);var c=(C1*ga(q.y-y,.05)*.9+C2*ga(q.y-y,.015))*sm(1.4,.8,abs(q.x))*gV*.8;for(var i=0;i<4;i++){let f=f32(i);let k=(t-.30-.26*f)/.95;let s=select(-1.,1.,(i&1)==1);if((k>.5)&&(k<1.3)){let e=vec2f(s*(.30+.18*f)+.14*sin(k*7.+f),.35-1.75*min(k,.9));c+=clar(q-e,.05*jan(.5,.8,.9,1.3,k),C2)+C1*anel(length(q-e),(k-.75)/.5,.08,.45,2.2)*.8;}}return c;`,
grao:`return gSobe(n,a,b,t,mix(C1,C2,b.y),180.);`});
stat("IMUN",{c:[[.24,.78,.16],[.80,1,.55],[1,.14,.22]],bri:.12,np:240,extra:`fn IH(i:i32)->vec2f{return array<vec2f,3>(vec2f(1.02,-.78),vec2f(1.24,.20),vec2f(.86,.98))[i];}`,
mapa:`let l=length(p);let n=nv(p.xy*.18+vec2f(t*.06,0.)).r;var o=vec2f(max(l-1.40-.03*(n-.5)-.015*sin(t*6.+p.y*4.),1.36-l),2.);let g=rx(p,1.571-.34);let r=rep(g.xy,12.,t*.8);return un(o,vec2f(max(abs(length(g.xy)-1.52)-.03,abs(g.z)-.05*step(abs(r.y),.26)-.01),0.));`,
luz:`var c=C1*(ga(length(q)-1.40,.03)*.7+cauda(length(q)-1.40,.08)*.18)*gV*(1.-gX);for(var i=0;i<3;i++){let T=.62+.42*f32(i);let H=IH(i);let D=H*1.9+vec2f(.9,select(-1.3,1.3,i==0)*.5);c+=tiro(q,H*2.,H,T-.20,T,C3)+tiro(q,H,D,T,T+.22,C3)*.6;let k=t-T;if(k>0.){let v=q-H;c+=clar(v,.13*exp(-k*10.),C1)+C1*(anel(length(v),k/.6,.05,.95,3.)+anel(length(v),(k-.08)/.6,.05,.65,2.))*sm(1.50,1.40,length(q))*1.2;}}return c;`,
grao:`let j=i32(i%3u);let H=IH(j)*150.;return fagulha(n,a,b,t-.62-.42*f32(j),H,320.,120.,.7,mix(C3,C1,step(.5,b.z)));`});

return {motor:motorAnima,fx:k=>FX["s_"+k]()};
};
