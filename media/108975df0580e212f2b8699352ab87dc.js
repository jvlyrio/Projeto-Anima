/* lobbies 3D do Modo PvE do Ânima (WebGPU, com imagem parada de reserva) */
window.PV3=(()=>{

/* cena 3D dos modos do Ânima (WebGPU): malha com sombra, céu por pixel, nuvens e faíscas, brilho em HDR.
   const c = await cena3D(canvas, DEF, aoPerder);  c.quadro(t, {olho,alvo,fov,est,ex})  c.ritmo(ms)  c.dispose()
   DEF: malha(M), ceu/mater/par em WGSL, n (particulas), objs(t,s)->[mat4], img: listas de imagens (camadas) */
const m4={mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 trs(p,[x,y,z]=[0,0,0],s=1){const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z),S=Array.isArray(s)?s:[s,s,s];
  return new Float32Array([(cy*cz+sy*sx*sz)*S[0],cx*sz*S[0],(cy*sx*sz-sy*cz)*S[0],0,(sy*sx*cz-cy*sz)*S[1],cx*cz*S[1],(sy*sz+cy*sx*cz)*S[1],0,sy*cx*S[2],-sx*S[2],cy*cx*S[2],0,p[0],p[1],p[2],1])},
 olha(e,a,u=[0,1,0]){const z=v3.n(v3.s(e,a)),x=v3.n(v3.x(u,z)),y=v3.x(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-v3.d(x,e),-v3.d(y,e),-v3.d(z,e),1])},
 persp(f,a,n,r){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,r/(n-r),-1,0,0,n*r/(n-r),0])},
 orto(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,1/(n-f),0,(l+r)/(l-r),(t+b)/(b-t),n/(n-f),1])}};
const v3={s:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],a:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],e:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],d:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n(a){const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},m:(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)};
const PA3=[3,3,2,1];
/* construtor de malha. vertice: pos3 nor3 uv2 id(u32: material | etapa<<8 | objeto<<16) */
function malha3(){const V=[],D=[];let T=m4.id(),pil=[],id=0,A=V,ini=0;
 /* faixas: M.faixa({p,r}) abre um grupo (centro e raio no mundo). O motor pula o que está atrás da câmera e desenha do mais perto para o mais longe.
    M.fino(1) .. M.fino(0): miudezas do grupo, desenhadas só quando a câmera está olhando para ele (q.foco) */
 const fxs=[];let fx={};const fecha=()=>{if(V.length>ini)fxs.push({...fx,a:ini/9,n:(V.length-ini)/9});ini=V.length;if(D.length){for(const x of D)V.push(x);D.length=0;fxs.push({...fx,fino:1,a:ini/9,n:(V.length-ini)/9});ini=V.length}};
 const M={V,faixa(o={}){fecha();fx=o;return M},fino(s){A=s?D:V;return M},faixas(){fecha();return fxs},rnd:(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647})(),
  usa(mat,et=0,ob=0){id=(mat|et<<8|ob<<16)>>>0;return M},poe(){pil.push(T);return M},tira(){T=pil.pop();return M},
  em(p,r,s){T=m4.mul(T,m4.trs(p,r,s));return M},
  v(p,n,u){const t=T,l=[t[0]*n[0]+t[4]*n[1]+t[8]*n[2],t[1]*n[0]+t[5]*n[1]+t[9]*n[2],t[2]*n[0]+t[6]*n[1]+t[10]*n[2]],q=Math.hypot(...l)||1;
   A.push(t[0]*p[0]+t[4]*p[1]+t[8]*p[2]+t[12],t[1]*p[0]+t[5]*p[1]+t[9]*p[2]+t[13],t[2]*p[0]+t[6]*p[1]+t[10]*p[2]+t[14],l[0]/q,l[1]/q,l[2]/q,u[0],u[1],id)},
  tri(a,b,c,ua=[0,0],ub=[1,0],uc=[0,1]){const n=v3.n(v3.x(v3.s(b,a),v3.s(c,a)));M.v(a,n,ua);M.v(b,n,ub);M.v(c,n,uc)},
  quad(a,b,c,d,U=[[0,1],[1,1],[1,0],[0,0]]){const n=v3.n(v3.x(v3.s(b,a),v3.s(c,a)));for(const[p,u]of[[a,U[0]],[b,U[1]],[c,U[2]],[a,U[0]],[c,U[2]],[d,U[3]]])M.v(p,n,u)},
  /* caixa centrada em x e z, base em y=0. uv em unidades do mundo */
  caixa(w,h,d,t=1){const x=w/2,z=d/2,X=x*t,Z=z*t,a=[[-x,0,z],[x,0,z],[x,0,-z],[-x,0,-z]],b=[[-X,h,Z],[X,h,Z],[X,h,-Z],[-X,h,-Z]];
   for(let i=0;i<4;i++){const j=(i+1)%4,l=i%2?d:w;M.quad(a[i],a[j],b[j],b[i],[[0,0],[l,0],[l,h],[0,h]])}M.quad(b[0],b[1],b[2],b[3],[[0,0],[w,0],[w,d],[0,d]]);M.quad(a[3],a[2],a[1],a[0],[[0,0],[w,0],[w,d],[0,d]]);return M},
  /* torno: perfil [[raio,y],...] girado; uv.x = voltas*rep, uv.y = comprimento no perfil */
  torno(P,seg=32,{a0=0,a1=Math.PI*2,rep=1,liso=0,def=null}={}){let L=0;for(let i=0;i<P.length-1;i++){const[r0,y0]=P[i],[r1,y1]=P[i+1],l=Math.hypot(r1-r0,y1-y0),n=[y1-y0,r0-r1];const nn=j=>{if(!liso)return n;const q=k=>P[k+1]&&P[k]?[P[k+1][1]-P[k][1],P[k][0]-P[k+1][0]]:null,a=q(j-1)||q(j),b=q(j)||q(j-1);return[a[0]+b[0],a[1]+b[1]]},n0=nn(i),n1=nn(i+1);
    for(let s=0;s<seg;s++){const f=a0+(a1-a0)*s/seg,g=a0+(a1-a0)*(s+1)/seg,pt=(r,y,a)=>{const p=[Math.sin(a)*r,y,Math.cos(a)*r];return def?def(p,a):p},no=(m,a)=>v3.n([Math.sin(a)*m[0],m[1],Math.cos(a)*m[0]]),U=(a,v)=>[(a-a0)/(a1-a0)*rep,v];
     const A=pt(r0,y0,f),B=pt(r0,y0,g),C=pt(r1,y1,g),D=pt(r1,y1,f);if(def){let N=v3.x(v3.s(C,A),v3.s(D,A));if(Math.hypot(...N)<1e-6)N=v3.x(v3.s(B,A),v3.s(D,A));N=v3.n(N);const k=(p,u)=>M.v(p,N,u);k(A,U(f,L));k(B,U(g,L));k(C,U(g,L+l));k(A,U(f,L));k(C,U(g,L+l));k(D,U(f,L+l))}
     else{M.v(A,no(n0,f),U(f,L));M.v(B,no(n0,g),U(g,L));M.v(C,no(n1,g),U(g,L+l));M.v(A,no(n0,f),U(f,L));M.v(C,no(n1,g),U(g,L+l));M.v(D,no(n1,f),U(f,L+l))}}L+=l}return M},
  /* setor de anel com tampa: plataformas e degraus */
  setor(r0,r1,y0,y1,a0,a1,seg=6){const p=(r,y,a)=>[Math.sin(a)*r,y,Math.cos(a)*r];for(let s=0;s<seg;s++){const f=a0+(a1-a0)*s/seg,g=a0+(a1-a0)*(s+1)/seg,w=(g-f)*r1,x=s*w;
    M.quad(p(r1,y1,f),p(r1,y1,g),p(r0,y1,g),p(r0,y1,f),[[x,0],[x+w,0],[x+w,r1-r0],[x,r1-r0]]);M.quad(p(r0,y0,f),p(r0,y0,g),p(r1,y0,g),p(r1,y0,f),[[x,0],[x+w,0],[x+w,r1-r0],[x,r1-r0]]);
    M.quad(p(r1,y0,f),p(r1,y0,g),p(r1,y1,g),p(r1,y1,f),[[x,0],[x+w,0],[x+w,y1-y0],[x,y1-y0]])}
   M.quad(p(r0,y0,a0),p(r1,y0,a0),p(r1,y1,a0),p(r0,y1,a0),[[0,0],[r1-r0,0],[r1-r0,y1-y0],[0,y1-y0]]);M.quad(p(r1,y0,a1),p(r0,y0,a1),p(r0,y1,a1),p(r1,y1,a1),[[0,0],[r1-r0,0],[r1-r0,y1-y0],[0,y1-y0]]);return M},
  /* arco cheio (porta ou janela) no plano xy, virado para +z; uv 0..1 */
  arco(w,h,z=0,n=8){const r=w/2,b=h-r,P=[[-r,0],[r,0]];for(let i=0;i<=n;i++){const a=Math.PI*i/n;P.push([Math.cos(a)*r,b+Math.sin(a)*r])}const c=[0,b*.6,z];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],u=k=>[k[0]/w+.5,k[1]/h];M.v([p[0],p[1],z],[0,0,1],u(p));M.v([q[0],q[1],z],[0,0,1],u(q));M.v(c,[0,0,1],u(c))}return M},
  /* moldura do arco, com espessura e saliencia */
  moldura(w,h,e,pr,n=10){const r=w/2,b=h-r,I=[[r,0],[r,b]],O=[[r+e,0],[r+e,b]];for(let i=1;i<=n;i++){const a=Math.PI*i/n;I.push([Math.cos(a)*r,b+Math.sin(a)*r]);O.push([Math.cos(a)*(r+e),b+Math.sin(a)*(r+e)])}I.push([-r,0]);O.push([-r-e,0]);let L=0;
   for(let i=0;i<I.length-1;i++){const a=I[i],c=I[i+1],o=O[i],q=O[i+1],l=Math.hypot(o[0]-q[0],o[1]-q[1]),U=[[0,L],[e,L],[e,L+l],[0,L+l]],z=(p,k)=>[p[0],p[1],k];M.quad(z(a,pr),z(o,pr),z(q,pr),z(c,pr),U);M.quad(z(o,pr),z(o,0),z(q,0),z(q,pr),U);M.quad(z(a,0),z(a,pr),z(c,pr),z(c,0),U);L+=l}return M},
  cristal(r,h,k=.35,n=6){const P=i=>{const a=i/n*Math.PI*2;return[Math.sin(a)*r,h*k,Math.cos(a)*r]};for(let i=0;i<n;i++){M.tri([0,0,0],P(i+1),P(i),[.5,0],[1,k],[0,k]);M.tri(P(i),P(i+1),[0,h,0],[0,k],[1,k],[.5,1])}return M},
  /* pedra: esfera deformada, faces retas */
  pedra(r,sq=[1,1,1],am=.35,det=2){const s=M.rnd()*50,N=[4,6,9][det]||7,h=(a,b,c)=>{const q=Math.sin(a*12.9+b*78.2+c*37.7+s)*43758.5;return q-Math.floor(q)},P=(i,j)=>{const a=(i%(N*2))/N*Math.PI,b=j/N*Math.PI,d=[Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a)],q=j==0||j==N?h(0,j,0):h(i%(N*2),j,1),k=r*(1-am+am*2*q*.8);return[d[0]*k*sq[0],d[1]*k*sq[1],d[2]*k*sq[2]]};
   for(let j=0;j<N;j++)for(let i=0;i<N*2;i++){const a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j),u=p=>[p[0]+p[2],p[1]];M.tri(a,b,c,u(a),u(b),u(c));if(j)M.tri(a,c,d,u(a),u(c),u(d))}return M},
  /* tubo ao longo de pontos: chifres, correntes, aneis */
  tubo(P,R,n=8,fecha=0){const L=P.length,F=[];let up=[0,1,0];for(let i=0;i<L;i++){const a=P[fecha?(i-1+L)%L:Math.max(0,i-1)],b=P[fecha?(i+1)%L:Math.min(L-1,i+1)],t=v3.n(v3.s(b,a));let x=v3.x(up,t);if(Math.hypot(...x)<.05)x=v3.x([1,0,0],t);x=v3.n(x);const y=v3.n(v3.x(t,x));up=y;F.push([x,y])}let l=0;
   for(let i=0;i<(fecha?L:L-1);i++){const j=(i+1)%L,r0=typeof R=='function'?R(i/(L-1)):R,r1=typeof R=='function'?R((i+1)/(L-1)):R,d=Math.hypot(...v3.s(P[j],P[i])),q=(k,s,r)=>{const a=s/n*Math.PI*2,m=v3.a(v3.e(F[k][0],Math.cos(a)),v3.e(F[k][1],Math.sin(a)));return[v3.a(P[k],v3.e(m,r)),m]};
    for(let s=0;s<n;s++){const A=q(i,s,r0),B=q(i,s+1,r0),C=q(j,s+1,r1),D=q(j,s,r1);for(const[p,u]of[[A,[s/n,l]],[B,[(s+1)/n,l]],[C,[(s+1)/n,l+d]],[A,[s/n,l]],[C,[(s+1)/n,l+d]],[D,[s/n,l+d]]])M.v(p[0],p[1],u)}l+=d}return M}};return M}
const CENA_BASE=/*wgsl*/`
struct Un{vp:mat4x4f,luz:mat4x4f,inv:mat4x4f,cam:vec4f,tela:vec4f,sol:vec4f,ex:array<vec4f,4>,est:array<vec4f,20>};
@group(0) @binding(0) var<uniform> U:Un;@group(0) @binding(1) var<storage,read> OB:array<mat4x4f>;@group(0) @binding(2) var ru:texture_2d<f32>;@group(0) @binding(3) var sr:sampler;@group(0) @binding(4) var sl:sampler;
@group(0) @binding(5) var ia:texture_2d_array<f32>;@group(0) @binding(6) var ib:texture_2d_array<f32>;
const PI=3.14159265;const TAU=6.2831853;
fn sat(x:f32)->f32{return clamp(x,0.,1.);}fn sm(a:f32,b:f32,x:f32)->f32{let k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}fn ga(x:f32,s:f32)->f32{return exp(-x*x/(s*s));}
fn h1(n:f32)->f32{return fract(sin(n*127.1+311.7)*43758.5453);}fn h3(n:f32)->vec3f{return vec3f(h1(n),h1(n+17.3),h1(n+41.9));}
fn nz(u:vec2f)->vec4f{return textureSampleLevel(ru,sr,u,0.);}fn nzl(u:vec2f,l:f32)->vec4f{return textureSampleLevel(ru,sr,u,l);}
fn fb(u:vec2f)->f32{return nz(u).r*.55+nz(u*2.13+.3).g*.28+nz(u*4.7+.7).b*.17;}
fn gir(p:vec2f,a:f32)->vec2f{let c=cos(a);let s=sin(a);return vec2f(p.x*c-p.y*s,p.x*s+p.y*c);}
fn aces(x:vec3f)->vec3f{return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.));}
`;
const CENA_MALHA=/*wgsl*/`
@group(1) @binding(0) var sb:texture_depth_2d;@group(1) @binding(1) var sc:sampler_comparison;
struct S{@builtin(position) q:vec4f,@location(0) p:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) @interpolate(flat) id:u32,@location(4) lo:vec3f};
@vertex fn vm(@location(0) p:vec3f,@location(1) n:vec3f,@location(2) uv:vec2f,@location(3) id:u32)->S{var s:S;let m=OB[id>>16u];let w=desloca(m*vec4f(p,1.),id,uv);s.q=U.vp*vec4f(w.xyz,1.);s.p=w.xyz;s.n=(m*vec4f(n,0.)).xyz;s.uv=uv;s.id=id;s.lo=p;return s;}
fn sombra(p:vec3f,n:vec3f)->f32{let q=U.luz*vec4f(p+n*.09,1.);let u=q.xy*vec2f(.5,-.5)+.5;if((min(u.x,u.y)<.01)||(max(u.x,u.y)>.99)||(q.z>1.)){return 1.;}var s=0.;for(var i=0;i<4;i++){let o=vec2f(f32(i%2)-.5,f32(i/2)-.5)*1.4/2048.;s+=textureSampleCompareLevel(sb,sc,u+o,q.z-.0012);}return s*.25;}
struct Mt{cor:vec3f,n:vec3f,rug:f32,met:f32,luz:vec3f,oc:f32};
fn mt(c:vec3f,n:vec3f,r:f32)->Mt{var m:Mt;m.cor=c;m.n=n;m.rug=r;m.met=0.;m.luz=vec3f(0.);m.oc=1.;return m;}
// tijolo: x,y relevo · z tom do bloco · w junta
fn tijolo(u:vec2f,t:vec2f)->vec4f{var q=u/t;let l=floor(q.y);q.x+=.5*(l-2.*floor(l*.5));let c=floor(q);let f=fract(q)-.5;let h=h1(c.x*7.3+c.y*31.7);let b=vec2f(.045,.045*t.x/t.y);let d=(vec2f(.5)-abs(f))/b;let j=sat(min(d.x,d.y));let e=vec2f(select(0.,-sign(f.x),d.x<1.6),select(0.,-sign(f.y),d.y<1.6))*(1.-sat(min(d.x,d.y)*.62));return vec4f(-e,h,j);}
fn relevo(n:vec3f,e:vec2f)->vec3f{var T=cross(vec3f(0.,1.,0.),n);if(dot(T,T)<.02){T=vec3f(1.,0.,0.);}T=normalize(T);let B=cross(n,T);return normalize(n+T*e.x+B*e.y);}
fn grao(u:vec2f,k:f32)->vec2f{let e=.004;let a=nz(u).a;return vec2f(a-nz(u+vec2f(e,0.)).a,a-nz(u+vec2f(0.,e)).a)*k;}
`;
const CENA_FIM=/*wgsl*/`
@fragment fn fm(s:S,@builtin(front_facing) fr:bool)->@location(0) vec4f{let v=normalize(U.cam.xyz-s.p);var n=normalize(s.n);if(dot(n,v)<0.){n=-n;}let m=mater(s,n,v,s.id&255u,(s.id>>8u)&255u);
 let l=U.sol.xyz;let nl=sat(dot(m.n,l));let sh=select(0.,sombra(s.p,n),nl>0.);let h=normalize(l+v);let nh=sat(dot(m.n,h));let nv_=sat(dot(m.n,v))+.001;let a=m.rug*m.rug;let d=a*a/(PI*pow(nh*nh*(a*a-1.)+1.,2.));let f0=mix(vec3f(.04),m.cor,m.met);let F=f0+(1.-f0)*pow(sat(1.-nv_),5.)*(1.-m.rug*.7);let g=.25/mix(nl*nv_*4.,1.,a+.25);
 let am=ambiente(m.n,s.p);let r=reflect(-v,m.n);let re=ceu(r,m.rug*4.);let k=corSol(s.p);
 var c=m.cor*(1.-m.met)*(k*nl*sh*.95+am*m.oc)+F*(k*min(d*g,14.)*nl*sh+re*m.oc*(1.-m.rug*.75))+m.luz;
 c+=ambiente(-v,s.p)*pow(sat(1.-nv_),3.5)*.55*m.oc*(1.-m.met);
 return vec4f(nevoa(c,s.p,v),1.);}
struct SS{@builtin(position) q:vec4f};
@vertex fn vs(@location(0) p:vec3f,@location(2) uv:vec2f,@location(3) id:u32)->SS{var s:SS;s.q=U.luz*vec4f(desloca(OB[id>>16u]*vec4f(p,1.),id,uv).xyz,1.);if(semSombra(id&255u)){s.q=vec4f(3.,3.,3.,1.);}return s;}
struct F{@builtin(position) q:vec4f,@location(0) u:vec2f};
@vertex fn vf(@builtin(vertex_index) i:u32)->F{var f:F;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));f.q=vec4f(p*2.-1.,1.,1.);f.u=vec2f(p.x,1.-p.y);return f;}
@fragment fn fc(f:F)->@location(0) vec4f{let p=vec2f(f.u.x*2.-1.,1.-f.u.y*2.);let a=U.inv*vec4f(p,1.,1.);return vec4f(ceu(normalize(a.xyz/a.w-U.cam.xyz),0.),1.);}
// particulas: P.o centro, P.r meio-tamanho (x,y), P.a giro, P.e eixo (traco) , P.c cor, P.t tipo, P.f forca
struct P{o:vec3f,r:vec2f,a:f32,e:vec3f,c:vec3f,t:f32,f:f32,s:f32};
fn nada()->P{var p:P;p.f=0.;return p;}
struct Q{@builtin(position) q:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) t:vec4f,@location(3) p:vec3f};
@vertex fn vp(@builtin(vertex_index) v:u32,@builtin(instance_index) i:u32)->Q{var s:Q;let p=par(i,U.cam.w);if(p.f<=.002){s.q=vec4f(3.,3.,3.,1.);return s;}let k=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,-1.),vec2f(1.,1.),vec2f(-1.,1.))[v];let d=normalize(U.cam.xyz-p.o);var x=normalize(cross(vec3f(0.,1.,0.),d));var y=cross(d,x);if(dot(p.e,p.e)>0.){y=normalize(p.e);x=normalize(cross(y,d));}else{let c=cos(p.a);let z=sin(p.a);let x2=x*c+y*z;y=y*c-x*z;x=x2;}
 let w=p.o+x*k.x*p.r.x+y*k.y*p.r.y;s.q=U.vp*vec4f(w,1.);s.u=k;s.c=vec4f(p.c,p.f);s.t=vec4f(p.t,p.s,p.r);s.p=w;return s;}
@fragment fn fp(s:Q)->@location(0) vec4f{return desenha(s);}
`;
const CENA_POS=/*wgsl*/`
@group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var b:texture_2d<f32>;@group(0) @binding(2) var s:sampler;@group(0) @binding(3) var<uniform> P:vec4f;
struct F{@builtin(position) q:vec4f,@location(0) u:vec2f};
@vertex fn v(@builtin(vertex_index) i:u32)->F{var f:F;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));f.q=vec4f(p*2.-1.,0.,1.);f.u=vec2f(p.x,1.-p.y);return f;}
fn S(u:vec2f)->vec3f{return textureSampleLevel(a,s,u,0.).rgb;}
fn baixa(u:vec2f)->vec3f{let e=1./vec2f(textureDimensions(a));return S(u)*.25+(S(u+e*vec2f(1.,1.))+S(u+e*vec2f(-1.,1.))+S(u+e*vec2f(1.,-1.))+S(u+e*vec2f(-1.,-1.)))*.125+(S(u+e*vec2f(2.,0.))+S(u-e*vec2f(2.,0.))+S(u+e*vec2f(0.,2.))+S(u-e*vec2f(0.,2.)))*.0625;}
@fragment fn d0(f:F)->@location(0) vec4f{let c=min(baixa(f.u),vec3f(24.));let l=max(c.r,max(c.g,c.b));return vec4f(c*max(l-.72,0.)/max(l,.001),1.);}
@fragment fn d(f:F)->@location(0) vec4f{return vec4f(baixa(f.u),1.);}
@fragment fn u(f:F)->@location(0) vec4f{let e=1./vec2f(textureDimensions(a));var c=S(f.u)*4.;for(var i=-1;i<2;i+=2){c+=(S(f.u+vec2f(f32(i),0.)*e)+S(f.u+vec2f(0.,f32(i))*e))*2.+S(f.u+vec2f(f32(i),1.)*e)+S(f.u+vec2f(f32(i),-1.)*e);}return vec4f(c/16.*.92,1.);}
fn ac(x:vec3f)->vec3f{return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.));}
@fragment fn f(f:F)->@location(0) vec4f{let q=f.u-.5;let ab=q*dot(q,q)*.010*(1.+P.y*6.);var c=vec3f(textureSampleLevel(a,s,f.u-ab,0.).r,textureSampleLevel(a,s,f.u,0.).g,textureSampleLevel(a,s,f.u+ab,0.).b);c+=textureSampleLevel(b,s,f.u,0.).rgb*.30;c*=1.-.55*smoothstep(.32,.86,length(q*vec2f(1.,.92)));c+=P.y*vec3f(1.);c=ac(c*1.05*P.z);let g=fract(sin(dot(f.q.xy+P.x*61.,vec2f(12.9898,78.233)))*43758.5453)-.5;return vec4f(pow(c,vec3f(.4545))+g*.014,1.);}
`;
/* imagem -> bitmap no tamanho da camada, cortando a sobra (a CSP do site não deixa buscar data:) */
async function bmp(s,w,h){const b=s.startsWith("data:")?new Blob([Uint8Array.from(atob(s.slice(s.indexOf(",")+1)),x=>x.charCodeAt(0))],{type:s.slice(5,s.indexOf(";"))}):await(await fetch(s)).blob(),i=await createImageBitmap(b),k=Math.max(w/i.width,h/i.height),cw=Math.min(i.width,Math.round(w/k)),ch=Math.min(i.height,Math.round(h/k)),r=await createImageBitmap(i,Math.round((i.width-cw)/2),Math.round((i.height-ch)*.2),cw,ch,{resizeWidth:w,resizeHeight:h,resizeQuality:"high"});i.close();return r}
async function cena3D(d,cv,E,aoPerder){let fim=false,k=0,bom=0,esp=8;const LX=[],nT=o=>{const x=d.createTexture(o);LX.push(x);return x},nB=o=>{const x=d.createBuffer(o);LX.push(x);return x};d.lost.then(x=>{if(!fim)aoPerder&&aoPerder(x.message)});
 const ctx=cv.getContext("webgpu"),fmt=navigator.gpu.getPreferredCanvasFormat(),BU=GPUBufferUsage,TU=GPUTextureUsage,HD="rgba16float",ESC=[1,.8,.62,.48];ctx.configure({device:d,format:fmt,alphaMode:"opaque"});
 // malha
 const M=malha3();E.malha(M);const FX=M.faixas(),nv=M.V.length/9,ab=new ArrayBuffer(nv*36),f=new Float32Array(ab),u=new Uint32Array(ab);for(let i=0;i<nv*9;i++)if(i%9==8)u[i]=M.V[i];else f[i]=M.V[i];const vb=nB({size:ab.byteLength,usage:BU.VERTEX|BU.COPY_DST});d.queue.writeBuffer(vb,0,ab);
 const ub=nB({size:16*4*3+16*3+16*24,usage:BU.UNIFORM|BU.COPY_DST}),NO=E.nobj||1,ob=nB({size:64*NO,usage:BU.STORAGE|BU.COPY_DST}),pb=nB({size:16,usage:BU.UNIFORM|BU.COPY_DST});
 // ruido que se repete, com mips
 const N=256,ruT=nT({size:[N,N],format:"rgba8unorm",mipLevelCount:7,usage:TU.TEXTURE_BINDING|TU.COPY_DST});{let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647,D=new Float32Array(N*N*4);for(let c=0;c<4;c++)for(let o=0,am=.5,fr=4<<(c==3?2:0);o<5;o++,am*=.5,fr*=2){const g=Array.from({length:fr*fr},R);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*fr,Y=y/N*fr,i=X|0,j=Y|0,a=X-i,b=Y-j,q=a*a*(3-2*a),w=b*b*(3-2*b),G=(p,r)=>g[(r%fr)*fr+p%fr];D[(y*N+x)*4+c]+=am*((G(i,j)*(1-q)+G(i+1,j)*q)*(1-w)+(G(i,j+1)*(1-q)+G(i+1,j+1)*q)*w)}}
  let L=Uint8Array.from(D,(v)=>Math.max(0,Math.min(255,((v/.97-.5)*1.7+.5)*255)));for(let m=0,n=N;m<7;m++,n>>=1){d.queue.writeTexture({texture:ruT,mipLevel:m},L,{bytesPerRow:n*4},[n,n]);const h=n>>1,Z=new Uint8Array(h*h*4);for(let y=0;y<h;y++)for(let x=0;x<h;x++)for(let c=0;c<4;c++)Z[(y*h+x)*4+c]=(L[(y*2*n+x*2)*4+c]+L[(y*2*n+x*2+1)*4+c]+L[((y*2+1)*n+x*2)*4+c]+L[((y*2+1)*n+x*2+1)*4+c])/4;L=Z}}
 async function camadas(L,w,h){const t=nT({size:[w,h,Math.max(1,L.length)],format:"rgba8unorm",usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT});await Promise.all(L.map(async(s,i)=>{const b=await bmp(s,w,h);d.queue.copyExternalImageToTexture({source:b},{texture:t,origin:[0,0,i]},[w,h])}));return t.createView({dimension:"2d-array"})}
 const IA=await camadas(E.imgA||[],E.imgA?(E.tamA||[512])[0]:4,E.imgA?(E.tamA||[0,683])[1]:4),IB=await camadas(E.imgB||[],E.imgB?1024:4,E.imgB?576:4);
 const sr=d.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"}),sl=d.createSampler({magFilter:"linear",minFilter:"linear"}),scm=d.createSampler({compare:"less",magFilter:"linear",minFilter:"linear"});
 const V=GPUShaderStage.VERTEX,Fg=GPUShaderStage.FRAGMENT,VF=V|Fg,L0=d.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},{binding:1,visibility:V,buffer:{type:"read-only-storage"}},{binding:2,visibility:VF,texture:{}},{binding:3,visibility:VF,sampler:{}},{binding:4,visibility:VF,sampler:{}},{binding:5,visibility:Fg,texture:{viewDimension:"2d-array"}},{binding:6,visibility:Fg,texture:{viewDimension:"2d-array"}}]}),L1=d.createBindGroupLayout({entries:[{binding:0,visibility:Fg,texture:{sampleType:"depth"}},{binding:1,visibility:Fg,sampler:{type:"comparison"}}]});
 const smT=nT({size:[2048,2048],format:"depth32float",usage:TU.TEXTURE_BINDING|TU.RENDER_ATTACHMENT}),smV=smT.createView();
 const g0=d.createBindGroup({layout:L0,entries:[{binding:0,resource:{buffer:ub}},{binding:1,resource:{buffer:ob}},{binding:2,resource:ruT.createView()},{binding:3,resource:sr},{binding:4,resource:sl},{binding:5,resource:IA},{binding:6,resource:IB}]}),g1=d.createBindGroup({layout:L1,entries:[{binding:0,resource:smV},{binding:1,resource:scm}]});
 const mod=async c=>{const m=d.createShaderModule({code:c}),i=await m.getCompilationInfo(),e=i.messages.filter(x=>x.type=="error");if(e.length)throw Error(e.slice(0,4).map(x=>x.lineNum+":"+x.linePos+" "+x.message+" « "+(c.split("\n")[x.lineNum-1]||"").slice(Math.max(0,x.linePos-60),x.linePos+60)).join("\n"));return m};
 const m1=await mod(CENA_BASE+CENA_MALHA+E.wgsl+CENA_FIM),m2=await mod(CENA_POS),VB=[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},{shaderLocation:2,offset:24,format:"float32x2"},{shaderLocation:3,offset:32,format:"uint32"}]}];
 const pl=d.createPipelineLayout({bindGroupLayouts:[L0,L1]}),pl0=d.createPipelineLayout({bindGroupLayouts:[L0]}),DS=(w,c)=>({format:"depth24plus",depthWriteEnabled:w,depthCompare:c}),MS={count:4},pre={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}};
 const P=await Promise.all([d.createRenderPipelineAsync({layout:pl,vertex:{module:m1,entryPoint:"vm",buffers:VB},fragment:{module:m1,entryPoint:"fm",targets:[{format:HD}]},depthStencil:DS(true,"less"),multisample:MS}),
  d.createRenderPipelineAsync({layout:pl,vertex:{module:m1,entryPoint:"vf"},fragment:{module:m1,entryPoint:"fc",targets:[{format:HD}]},depthStencil:DS(false,"less-equal"),multisample:MS}),
  d.createRenderPipelineAsync({layout:pl,vertex:{module:m1,entryPoint:"vp"},fragment:{module:m1,entryPoint:"fp",targets:[{format:HD,blend:pre}]},depthStencil:DS(false,"less"),multisample:MS}),
  d.createRenderPipelineAsync({layout:pl0,vertex:{module:m1,entryPoint:"vs",buffers:VB},depthStencil:{format:"depth32float",depthWriteEnabled:true,depthCompare:"less",depthBias:2,depthBiasSlopeScale:2}})]);
 const lp=d.createBindGroupLayout({entries:[{binding:0,visibility:Fg,texture:{}},{binding:1,visibility:Fg,texture:{}},{binding:2,visibility:Fg,sampler:{}},{binding:3,visibility:Fg,buffer:{}}]}),plp=d.createPipelineLayout({bindGroupLayouts:[lp]}),pos=(e,t,bl)=>d.createRenderPipelineAsync({layout:plp,vertex:{module:m2,entryPoint:"v"},fragment:{module:m2,entryPoint:e,targets:[bl?{format:t,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}:{format:t}]}}),[p0,pd,pu,pf]=await Promise.all([pos("d0",HD),pos("d",HD),pos("u",HD,1),pos("f",fmt)]);
 let W,H,al=null;function monta(n){k=Math.min(n,ESC.length-1);const r=Math.min(devicePixelRatio||1,1.5),cw=Math.max(320,Math.min(1920,cv.clientWidth*r||cv.width)),ch=cw*(cv.clientHeight||cv.height)/(cv.clientWidth||cv.width);W=Math.round(cw*ESC[k]);H=Math.round(ch*ESC[k]);cv.width=W;cv.height=H;if(al)al.T.forEach(t=>t.destroy());
  const T=[],mk=(w,h,f,u,s)=>{const t=d.createTexture({size:[w,h],format:f,usage:u,sampleCount:s||1});T.push(t);return t.createView()},R=TU.RENDER_ATTACHMENT,cor=mk(W,H,HD,R|TU.TEXTURE_BINDING),niv=[];for(let i=0,w=W>>1,h=H>>1;i<6;i++,w>>=1,h>>=1)niv.push(mk(Math.max(1,w),Math.max(1,h),HD,R|TU.TEXTURE_BINDING));
  const b=(a,c)=>d.createBindGroup({layout:lp,entries:[{binding:0,resource:a},{binding:1,resource:c},{binding:2,resource:sl},{binding:3,resource:{buffer:pb}}]});al={T,ms:mk(W,H,HD,R,4),z:mk(W,H,"depth24plus",R,4),cor,niv,bd:niv.map((_,i)=>b(i?niv[i-1]:cor,ruT.createView())),bu:niv.map(v=>b(v,ruT.createView())),bf:b(cor,niv[0])}}
 monta(0);
 function quadro(t,q,alvo){const asp=W/H,vm=m4.olha(q.olho,q.alvo,q.cima||[0,1,0]),fv=asp<1?2*Math.atan(Math.tan(q.fov/2)*Math.min(1.75,.95/asp)):q.fov,pr=m4.persp(fv,asp,.2,420),vp=m4.mul(pr,vm);if(q.desl){const s=m4.id();s[12]=q.desl[0];s[13]=q.desl[1];vp.set(m4.mul(s,vp))}
  const L=v3.n(E.sol||[-.5,.7,.5]),c=q.foco||q.alvo,r=E.raioSombra||16,lv=m4.mul(m4.orto(-r,r,-r,r,1,120),m4.olha(v3.a(c,v3.e(L,60)),c)),D=new Float32Array(ub.size/4);D.set(vp,0);D.set(lv,16);D.set(inv4(vp),32);D.set([...q.olho,t],48);D.set([W,H,asp,0],52);D.set([...L,0],56);(q.ex||[]).forEach((x,i)=>D.set(x,60+i*4));(q.est||[]).forEach((x,i)=>D.set(x,76+i*4));d.queue.writeBuffer(ub,0,D);
  const O=new Float32Array(16*NO);O.set(m4.id());(E.objs?E.objs(t,q):[]).forEach((m,i)=>O.set(m,16*(i+1)));d.queue.writeBuffer(ob,0,O);d.queue.writeBuffer(pb,0,new Float32Array([t%10,q.clarao||0,q.expo??1,0]));quadro.vp=vp;
  const e=d.createCommandEncoder();{const p=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:smV,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"store"}});p.setPipeline(P[3]);p.setBindGroup(0,g0);p.setVertexBuffer(0,vb);const lx=rs=>Math.hypot(...v3.s(rs.p,c));for(const f of FX)if((!f.p||lx(f)<r+f.r*.6)&&!(f.fino&&q.foco&&lx(f)>4))p.draw(f.n,1,f.a);p.end()}
  {const p=e.beginRenderPass({colorAttachments:[{view:al.ms,resolveTarget:al.cor,loadOp:"clear",storeOp:"discard",clearValue:[0,0,0,1]}],depthStencilAttachment:{view:al.z,depthClearValue:1,depthLoadOp:"clear",depthStoreOp:"discard"}});p.setBindGroup(0,g0);p.setBindGroup(1,g1);p.setPipeline(P[0]);p.setVertexBuffer(0,vb);const fr=v3.n(v3.s(q.alvo,q.olho)),dz=f=>f.p?v3.d(v3.s(f.p,q.olho),fr):1e6;for(const f of FX.filter(f=>dz(f)>-(f.r||0)).filter(f=>!(f.fino&&q.foco&&Math.hypot(...v3.s(f.p,q.foco))>4)).sort((a,b)=>dz(a)-dz(b)))p.draw(f.n,1,f.a);p.setPipeline(P[1]);p.draw(3);p.setPipeline(P[2]);p.draw(6,E.n);p.end()}
  const ch=(v,pp,b,l)=>{const p=e.beginRenderPass({colorAttachments:[{view:v,loadOp:l||"clear",storeOp:"store",clearValue:[0,0,0,1]}]});p.setPipeline(pp);p.setBindGroup(0,b);p.draw(3);p.end()};al.niv.forEach((v,i)=>ch(v,i?pd:p0,al.bd[i]));for(let i=5;i>0;i--)ch(al.niv[i-1],pu,al.bu[i],"load");ch(alvo||ctx.getCurrentTexture().createView(),pf,al.bf);d.queue.submit([e.finish()]);return d.queue.onSubmittedWorkDone()}
 let s=0,c=0;return{quadro,monta,device:d,fmt,verts:nv,get escala(){return ESC[k]},get tam(){return[W,H]},refaz(){monta(k)},ritmo(ms){if(ms>1000)return;s+=ms;if(++c<30)return;const m=s/30;s=c=0;if(m>18.5&&k<ESC.length-1){monta(k+1);bom=0;esp=Math.min(64,esp*2)}else if(m>60&&!fim){fim=true;aoPerder&&aoPerder("lento")}else if(k&&m<17.4){if(++bom>=esp){bom=0;monta(k-1)}}else bom=0}/* depois de um tempo folgado tenta subir; se não segurar, desce e espera o dobro */,
  /* ponto do mundo -> fração da tela */
  tela(p){const m=quadro.vp;if(!m)return null;const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<=0)return null;return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5,.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5,w]},dispose(){fim=true;al.T.forEach(t=>t.destroy());LX.forEach(x=>x.destroy())}}}
function inv4(m){const a=m,o=new Float32Array(16),b=[];const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=a;b[0]=a00*a11-a01*a10;b[1]=a00*a12-a02*a10;b[2]=a00*a13-a03*a10;b[3]=a01*a12-a02*a11;b[4]=a01*a13-a03*a11;b[5]=a02*a13-a03*a12;b[6]=a20*a31-a21*a30;b[7]=a20*a32-a22*a30;b[8]=a20*a33-a23*a30;b[9]=a21*a32-a22*a31;b[10]=a21*a33-a23*a31;b[11]=a22*a33-a23*a32;
 const t=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);o.set([(a11*b[11]-a12*b[10]+a13*b[9])*t,(a02*b[10]-a01*b[11]-a03*b[9])*t,(a31*b[5]-a32*b[4]+a33*b[3])*t,(a22*b[4]-a21*b[5]-a23*b[3])*t,(a12*b[8]-a10*b[11]-a13*b[7])*t,(a00*b[11]-a02*b[8]+a03*b[7])*t,(a32*b[2]-a30*b[5]-a33*b[1])*t,(a20*b[5]-a22*b[2]+a23*b[1])*t,(a10*b[10]-a11*b[8]+a13*b[6])*t,(a01*b[8]-a00*b[10]-a03*b[6])*t,(a30*b[4]-a31*b[2]+a33*b[0])*t,(a21*b[2]-a20*b[4]-a23*b[0])*t,(a11*b[7]-a10*b[9]-a12*b[6])*t,(a00*b[9]-a01*b[7]+a02*b[6])*t,(a31*b[1]-a30*b[3]-a32*b[0])*t,(a20*b[3]-a21*b[1]+a22*b[0])*t]);return o}

/* TORRE DE ÂNIMA · 15 andares, escada em espiral por fora (1 volta a cada 3 andares), chefes no 5, 10 e 15 */
const TFH=4.2,TGI=Math.PI*2/3,TRAIO=k=>(k<5?4.7:k<10?4.05:3.4)-(k%5)*.07,TBOSS=k=>k%5==4,TANG=k=>k*TGI;
const torreMarca=f=>{ /* posicao do time na escada, f = andar (fracionado) */const k=Math.max(0,Math.min(13.999,f)),i=Math.floor(k),q=k-i,ab=.42,a0=TANG(i),R=TRAIO(i)+(TBOSS(i)?.45:0);if(f>=14){const a=TANG(14);const r=TRAIO(14)+1.5;return[Math.sin(a)*r,14*TFH+.55,Math.cos(a)*r]}
 const s=Math.min(1,Math.max(0,(q-.12)/.76)),a=a0+(q<.12?q/.12*ab:q>.88?TGI-ab+(q-.88)/.12*ab:ab+s*(TGI-2*ab)),r=R+(q<.12||q>.88?1.35:.95);return[Math.sin(a)*r,(i+s)*TFH+.5,Math.cos(a)*r]};
const TORRE={sol:[-.55,.62,.62],raioSombra:15,n:900,nobj:30,
malha(M){const S=Math.sin,C_=Math.cos,noA=(a,r,y)=>[S(a)*r,y,C_(a)*r];
 for(let k=0;k<15;k++){const y=k*TFH,B=TBOSS(k),R=TRAIO(k)+(B?.45:0),th=TANG(k);M.poe().em([0,y,0]);
  M.usa(1,k).torno([[R,.42],[R,3.55]],72,{rep:12,liso:1});
  M.usa(2,k).torno([[R+.30,0],[R+.30,.26],[R+.16,.34],[R+.12,.42],[R,.46]],72,{rep:24});M.torno([[R,3.5],[R+.10,3.56],[R+.16,3.7],[R+.42,3.86],[R+.46,3.9],[R+.46,4.12],[R+.32,4.2],[R-.9,4.2]],72,{rep:24});
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;M.poe().em(noA(a,R+.02,.42),[0,a,0]);M.usa(2,k).caixa(.40,3.1,.34,.94);M.em([0,3.02,.04]);M.caixa(.56,.24,.44);M.tira();
   const aw=a+Math.PI/12;let dd=Math.abs(((aw-th+Math.PI*3)%(Math.PI*2))-Math.PI);if(dd<.42)continue;M.poe().em(noA(aw,R*.996,1.05),[0,aw,0]);const w=B?.62:.52,h=B?1.75:1.5;M.usa(3,k).arco(w,h,.05);M.usa(2,k).moldura(w,h,.13,.17);M.usa(5,k).em([0,0,.07]).caixa(.045,h-.05,.03);M.em([0,h*.52,0]).caixa(w,.045,.03);M.tira()}
  // porta do andar + patamar
  M.poe().em(noA(th,R-.10,.42),[0,th,0]);const pw=B?1.7:1.25,ph=B?2.75:2.25;M.usa(4,k).arco(pw,ph,.42,14);M.usa(2,k).moldura(pw,ph,.30,.72,14);M.usa(5,k).moldura(pw+.5,ph+.25,.10,.80,14);M.poe().em([0,ph+.10,.74]);M.usa(6,k).cristal(B?.24:.16,B?.66:.44,.5);M.tira();
  for(const s of[-1,1]){M.poe().em([s*(pw/2+.62),0,.55]);M.usa(2,k).caixa(.34,ph*.86,.34,.88);M.em([0,ph*.86,0]);M.usa(5,k).caixa(.42,.10,.42);M.em([0,.1,0]);M.usa(8,k).cristal(.12,.42,.45);M.tira()}M.tira();
  M.usa(2,k).setor(R-.1,R+2.0,.12,.46,th-.46,th+.46,10);M.setor(R+.3,R+1.7,-.25,.12,th-.38,th+.38,8);M.setor(R,R+1.1,-.7,-.25,th-.28,th+.28,6);
  for(let i=0;i<7;i++){const a=th-.42+i*.14;if(i==3)continue;M.poe().em(noA(a,R+1.86,.46),[0,a,0]);M.usa(2,k).caixa(.26,.34,.2,.9);M.tira()}
  // escada ate o proximo
  if(k<14){const R2=TRAIO(k+1)+(TBOSS(k+1)?.45:0),n=24,a0=th+.44,a1=th+TGI-.44;for(let i=0;i<n;i++){const f=i/n,a=a0+(a1-a0)*f,b=a0+(a1-a0)*(i+1.04)/n,r=R+(R2-R)*f,t=.46+TFH*(i+1)/n;M.usa(2,k).setor(r-.35,r+1.28,t-.34,t,a,b,1);M.usa(11,k).setor(r+1.18,r+1.26,t,t+.05,a,b,1);if(i%4==1){M.poe().em(noA((a+b)/2,r+1.2,t),[0,a,0]);M.usa(5,k).caixa(.07,.55,.07);M.em([0,.55,0]);M.usa(11,k).cristal(.075,.2,.5);M.tira()}
     if(i%6==3){M.poe().em(noA((a+b)/2,r+.45,t-.34),[0,a,0]);M.usa(2,k).em([0,-.8,-.1]).caixa(.22,.8,.9,.9);M.tira()}}}
  // andar de chefe: chifres, cristais, estandartes
  if(B){for(let i=0;i<8;i++){const a=th+Math.PI/8+i*Math.PI/4,b=.5+.5*Math.cos(a-th);const P=[];for(let j=0;j<=9;j++){const q=j/9;P.push(noA(a,R+.30+1.9*S(q*1.9),3.6+q*q*3.0+.25*q))}M.usa(9,k).tubo(P,q=>.30*(1-q)+.02,9);M.usa(6,k);M.poe().em(noA(a,R+.44,3.42),[0,a,0]).cristal(.18,.55,.5);M.tira()}
   for(let i=0;i<6;i++){const a=th+Math.PI/3*(i+.5);M.poe().em(noA(a,R+.34,3.5),[0,a,0]);M.usa(5,k).em([0,-.04,.06]).caixa(1.0,.07,.07);M.usa(10,k);for(let j=0;j<10;j++){const u=j/10,v=(j+1)/10,h=2.7,c=q=>q>.84?(q-.84)*1.6:0;const p=(x,q)=>[x*.42,-q*h+(x==0?0:0)+(Math.abs(x)*c(q)*1.6),.1];for(const s of[-1,0])M.quad(p(s,v),p(s+1,v),p(s+1,u),p(s,u),[[(s+1)/2,v],[(s+2)/2,v],[(s+2)/2,u],[(s+1)/2,u]])}M.tira()}}
  // parapeito e torrinhas nas trocas de zona
  if(k==4||k==9){for(let i=0;i<22;i++){const a=i/22*Math.PI*2;M.poe().em(noA(a,R+.30,4.2),[0,a,0]);M.usa(2,k).caixa(.62,.5,.26,.94);M.tira()}
   for(let i=0;i<4;i++){const a=th+Math.PI/4+i*Math.PI/2;M.poe().em(noA(a,R+.55,0));M.usa(2,k).torno([[.02,-1.7],[.25,-1.35],[.62,-.5],[.78,-.1],[.78,.2],[.66,.3]],14,{rep:4});M.usa(1,k).torno([[.66,.3],[.66,3.7]],14,{rep:3,liso:1});M.usa(2,k).torno([[.66,3.6],[.9,3.85],[.9,4.15],[.6,4.2]],14,{rep:4});M.usa(13,k).torno([[.98,4.12],[.55,5.3],[.2,6.5],[.02,7.6]],14,{rep:6,liso:1});M.usa(5,k).em([0,7.5,0]).caixa(.05,.9,.05);M.em([0,.8,0]);M.usa(6,k).cristal(.10,.34,.5);M.tira();
    M.poe().em(noA(a,R+.55+.66,1.4),[0,a,0]);M.usa(3,k).arco(.26,1.0,.02);M.tira()}}
  M.tira()}
 // coroa do topo: ameias, 6 agulhas, arcos e o cristal
 const Y=15*TFH,R=TRAIO(14)+.45;M.poe().em([0,Y,0]);M.usa(2,14).torno([[0,0],[R+.35,0]],48,{rep:20});M.usa(2,14).torno([[R+.35,-.1],[R+.75,.25],[R+.75,.6],[R+.35,.6],[R+.35,0]],48,{rep:20});
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2;M.poe().em(noA(a,R+.55,.6),[0,a,0]);M.usa(2,14).caixa(.72,.75,.36,.94);M.tira()}
 for(let i=0;i<6;i++){const a=(i+.5)/6*Math.PI*2;M.poe().em(noA(a,R-.55,0),[0,a,0]);M.usa(2,14).caixa(.7,.5,.7);M.usa(1,14).em([0,.5,0]).caixa(.5,4.2,.5,.9);M.usa(2,14).em([0,4.2,0]).caixa(.74,.3,.74);M.usa(13,14).em([0,.3,0]).cristal(.52,3.0,.02,4);M.usa(6,14).em([0,2.9,0]).cristal(.11,.5,.5);M.tira();
  const P=[];for(let j=0;j<=10;j++){const q=j/10;P.push(noA(a,(R-.55)*(1-q*.86),4.4+S(q*Math.PI/2)*2.7))}M.usa(5,14).tubo(P,.11,7)}
 M.usa(5,14).tubo(Array.from({length:24},(_,i)=>noA(i/24*Math.PI*2,.5,7.1)),.09,6,1);M.usa(2,14).torno([[1.7,0],[1.7,.3],[1.3,.4],[1.2,1.0],[1.45,1.1],[1.45,1.3],[0,1.3]],8,{rep:8});
 M.usa(6,15,1);M.poe();M.em([0,-Y,0]);M.cristal(.95,3.5,.5,6);M.tira();M.tira();
 // rocha da base
 const nz=(a,y)=>Math.sin(a*5+y*.8)*.6+Math.sin(a*11-y*1.7)*.34+Math.sin(a*23+y*2.9)*.2;
 M.usa(7,0).torno([[5.4,.02],[8.6,-.15],[9.8,-.7],[10.8,-2.2],[11.2,-4],[12.8,-5.2],[13.2,-8],[15.5,-10],[16.5,-15]],60,{rep:30,def:(p,a)=>{const r=Math.hypot(p[0],p[2]),q=1+nz(a,p[1])*(p[1]<-.3?.085:.02);return[p[0]*q,p[1]+(r>6?nz(a*1.7,r)*.25:0),p[2]*q]}});
 for(let i=0;i<46;i++){const a=M.rnd()*6.283,r=8.2+M.rnd()*4.6;M.poe().em(noA(a,r,-(r-8)*1.05-.3),[M.rnd()*3,M.rnd()*6,0]);M.usa(7,0).pedra(.5+M.rnd()*1.3,[1,1.3,1],.35,M.rnd()<.4?1:0);M.tira()}
 for(let i=0;i<54;i++){const a=M.rnd()*6.283,r=6.6+M.rnd()*2.6,h=.7+M.rnd()*1.0;let q=Math.abs(((a+Math.PI*3)%6.283)-Math.PI);if(q<.45)continue;M.poe().em(noA(a,r,-.25-Math.max(0,r-8.6)*.6));M.usa(14,0);for(let j=0;j<3;j++)M.torno([[h*(.34-j*.08),h*(.2+j*.27)],[0,h*(.62+j*.3)]],6,{a0:j});M.tira()}
 M.usa(2,0).setor(4.6,8.8,-.1,.06,-.2,.2,6);for(const s of[-1,1]){M.poe().em(noA(s*.27,8.3,-.2));M.usa(2,0).caixa(.7,1.7,.7,.86);M.em([0,1.7,0]).caixa(.86,.2,.86);M.em([0,.2,0]);M.usa(8,0).cristal(.24,.8,.45);M.tira()}
 // anel do andar atual (2) e o do mostrador em volta dele (3); rochas flutuantes 4..29
 const an=(r,y,n=96)=>Array.from({length:n},(_,i)=>noA(i/n*Math.PI*2,r,y));M.usa(12,0,2).tubo(an(7.6,0),.055,6,1);M.usa(12,1,3).tubo(an(8.5,0),.022,5,1);for(let i=0;i<12;i++){M.poe().em(noA(i/12*Math.PI*2,8.5,-.16));M.usa(12,1,3).cristal(.07,.32,.5);M.tira()}
 for(let i=0;i<26;i++){const b=.8+M.rnd()*1.5;M.usa(7,1,4+i).pedra(b,[1,1.5,1],.4,1);if(i%3==0){M.poe().em([0,b*.8,0],[.3,0,.2]);M.usa(6,16,4+i).cristal(.18,.9,.4);M.em([.2,-.1,.1],[.5,0,-.5]).cristal(.12,.6,.4);M.tira()}}},
objs(t,q){const Y=15*TFH,f=(q.ex[0]||[])[1]||0,H=i=>{const s=Math.sin(i*127.1+3)*43758.5;return s-Math.floor(s)},o=[m4.trs([0,Y+2.6+Math.sin(t*1.1)*.18,0],[0,t*.5,0])];const y=f*TFH+2.0;o.push(m4.trs([0,y,0],[.10*Math.sin(t*.7),t*.2,.10]));o.push(m4.trs([0,y+.1,0],[-.12,-t*.13,.07*Math.sin(t*.5)]));
 for(let i=0;i<26;i++){const a=H(i)*6.283+t*.012*(i%2?1:-1),r=25+H(i+40)*16,h=6+i*2.55;o.push(m4.trs([Math.sin(a)*r,h+Math.sin(t*.4+i)*.35,Math.cos(a)*r],[t*.05+i,t*.07+i*2,0]))}return o},
wgsl:/*wgsl*/`
fn alt()->f32{return U.ex[0].x;}fn vermelho()->f32{return U.ex[0].z;}
fn semSombra(m:u32)->bool{return (m==12u)||(m==11u)||(m==8u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{var p=w;if((id&255u)==10u){let t=U.cam.w;let d=normalize(vec3f(p.x,0.,p.z)+1e-4);p=vec4f(p.xyz+d*(uv.y*uv.y*(.16+.16*sin(t*2.1+uv.y*5.+p.x))+.04*uv.y*sin(t*3.+uv.x*6.)),1.);}return p;}
fn hor()->vec3f{let a=alt();var c=mix(vec3f(.165,.058,.110),vec3f(.022,.038,.150),sm(.05,.55,a));c=mix(c,vec3f(.013,.018,.085),sm(.55,1.,a));return mix(c,vec3f(.115,.006,.018),vermelho()*.85);}
fn zen()->vec3f{let a=alt();var c=mix(vec3f(.016,.018,.075),vec3f(.007,.011,.052),sm(0.,.5,a));c=mix(c,vec3f(.004,.005,.020),sm(.5,1.,a));return mix(c,vec3f(.022,.002,.008),vermelho()*.7);}
const LUA=vec3f(-.56,.30,-.772);
fn corSol(p:vec3f)->vec3f{return mix(vec3f(1.25,1.45,2.15),vec3f(2.2,.85,.95),vermelho()*.7)*1.35;}
fn ambiente(n:vec3f,p:vec3f)->vec3f{let k=n.y*.5+.5;return mix(hor()*.75+vec3f(.014,.014,.036),zen()*2.2+hor()*.55+vec3f(.010,.012,.030),k)+hor()*.6*sat(dot(n,normalize(LUA)))*1.5;}
fn estrela(d:vec3f,k:f32)->f32{let u=vec2f(atan2(d.x,d.z)*k*2.,d.y*k*3.4);let c=floor(u);let h=h3(c.x*1.7+c.y*91.3);let f=fract(u)-.5-(h.xy-.5)*.7;return step(.80,h.z)*exp(-dot(f,f)*(260.-180.*h.x))*(.4+1.6*pow(h.y,5.))*(.7+.3*sin(U.cam.w*(1.+3.*h.x)+h.y*40.));}
fn ceu(d:vec3f,rug:f32)->vec3f{let a=alt();let t=U.cam.w;let h=d.y+.06+a*.10;var c=mix(hor(),zen(),pow(sat(h*1.25+.02),.52));let lu=normalize(LUA);let ml=dot(d,lu);c+=mix(vec3f(.36,.42,.75),vec3f(.8,.12,.14),vermelho())*(pow(sat(ml),7.)*.20+pow(sat(ml),60.)*.22);if(rug>1.){return c+hor()*.15*step(d.y,0.);}
 let u=vec2f(atan2(d.x,d.z)/TAU,d.y);
 // via lactea e estrelas
 let fa=d.y*.8+d.x*.35-.32;let dd=d.xz*(1.-.35*d.y)+vec2f(d.y*.4,-d.y*.3);let ne=fb(dd*.33+.1);let n2=fb(dd*.72+ne*.25);let vis=sm(-.02,.30,h)*(.35+.65*sm(.2,.9,a));c+=vis*(mix(vec3f(.16,.20,.62),vec3f(.50,.20,.55),ne)*pow(n2,2.6)*ga(fa,.42)*1.5*(.4+a)+vec3f(.05,.32,.40)*pow(nz(dd*.45+.6).g,4.)*.55*a);c+=vec3f(.85,.92,1.2)*(estrela(d,26.)+estrela(d.zyx,41.)*.7)*vis*1.7*(1.-.6*sat(pow(sat(ml),20.)));
 // lua
 {let r=length(cross(d,lu));let R=.105;if((r<R)&&(ml>0.)){let q=(d-lu*ml)/R;let z=sqrt(max(1.-r*r/R/R,0.));let mu=fb(vec2f(dot(q,normalize(cross(lu,vec3f(0.,1.,0.)))),q.y)*.33+.4);let li=sat(z*.75+q.y*.35+.15);c=mix(c,mix(vec3f(.95,1.,1.25),vec3f(1.5,.30,.28),vermelho())*(.35+1.15*mu)*li*1.25,sm(R,R*.985,r));}}
 // serras saindo da nevoa
 for(var i=0;i<3;i++){let z=f32(i);let dh=normalize(d.xz+1e-5);let r=.050-.034*z-a*.30+(fb(dh*(.26+.05*z)+z*.37)-.40)*(.25-.03*z)+(nz(dh*1.9+z*.2).r-.5)*.022;let m=sm(r+.004,r-.002,d.y);let k=mix(hor()*.80,zen()*1.4+hor()*.12,.35+.28*z);c=mix(c,mix(k,hor()*.9,sat((r-d.y)*7.)),m*step(-.4,d.y));}
 // mar de nuvens
 if(d.y<-.012){let y0=-9.;let s=(y0-U.cam.y)/d.y;if(s>0.){let p=(U.cam.xyz+d*s).xz;let f=exp(-s*.0065);let n=fb(p*.0052+vec2f(t*.0016,0.));let m=fb(p*.017+vec2f(-t*.003,.2));let q=n*.72+m*.28;let g=fb((p+vec2f(-7.,-9.))*.0052+vec2f(t*.0016,0.))*.72+m*.28;let li=sat(.5+(q-g)*4.5);let cl=mix(hor()*.42+zen()*.8,hor()*1.05+vec3f(.07,.09,.20)*(1.-vermelho()),li*sm(.25,.75,q));c=mix(c,mix(hor()*.95,cl,f),sm(-.012,-.05,d.y));}}
 return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);let b=exp(-max(p.y+9.,0.)*.22)*.85;let f=1.-exp(-max(d-12.,0.)*.0052);return mix(c,ceu(-v,3.)*1.0,sat(f+b*sm(4.,30.,d)));}
fn aceso(k:u32)->vec4f{return U.est[min(k,19u)];}
const AMB=vec3f(1.,.56,.17);const MENTA=vec3f(.20,.95,.62);const AZC=vec3f(.24,.42,1.);const ROSA=vec3f(1.,.10,.20);
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let e=aceso(k);let yl=s.p.y-f32(k)*4.2;let pul=.75+.25*sin(t*2.6);let cj=mix(AMB,ROSA,e.y*(1.-e.x));
 if(m==1u){let q=vec2f(s.uv.x*3.,s.p.y);let b=tijolo(q,vec2f(1.,.375));let g=nz(vec2f(s.uv.x*.23,s.p.y*.11));let g2=grao(vec2f(s.uv.x*.55,s.p.y*.27),2.2);var c=mix(vec3f(.175,.180,.265),vec3f(.31,.315,.42),b.z*.75+(g.r-.5)*.6);c*=mix(.34,1.,b.w)*(.75+.5*g.g);c=mix(c,vec3f(.09,.13,.13),sm(.55,.8,g.b)*sm(1.6,.3,yl)*.6);var o=mt(c,relevo(n,b.xy*.42+g2*.55),.86);o.oc=(.45+.55*sat((3.7-yl)*1.1))*(.6+.4*sat((yl-.3)*2.))*mix(.6,1.,b.w);
  let dx=(fract(s.uv.x)-.5)*2.25;let dy=yl-2.15;let jan=exp(-(dx*dx*1.7+dy*dy*.62));o.luz+=c*cj*jan*(e.x*4.6+e.y*(1.-e.x)*2.3*pul+e.z*(1.-e.x)*2.);o.luz+=c*MENTA*e.z*ga(yl-2.,1.2)*.8*pul;o.luz+=vec3f(1.,.7,.35)*e.w*ga(yl-(1.-e.w)*4.2,.5)*3.;return o;}
 if(m==2u){let q=vec2f(s.uv.x,s.uv.y);let g=nz(s.p.xz*.21+s.p.y*.13);let b=tijolo(vec2f(s.uv.x+.13*s.uv.y,s.uv.y+.21),vec2f(1.05,1.4));let g2=grao(vec2f(s.p.x+s.p.z,s.p.y)*.42,2.4);var c=mix(vec3f(.27,.275,.37),vec3f(.44,.44,.55),g.r)*(.8+.35*g.g);c*=mix(.6,1.,b.w);var o=mt(c,relevo(n,g2*.6+b.xy*.12),.78);o.oc=.72+.28*sat(n.y+.4);o.oc*=mix(.55,1.,sat((yl+1.2)*.8));o.luz+=c*cj*(e.x*.55+e.y*(1.-e.x)*.45*pul)*sat(-n.y*.8+.35);o.luz+=vec3f(1.,.7,.35)*e.w*ga(yl-(1.-e.w)*4.2,.5)*2.;return o;}
 if(m==3u){let q=s.uv;let on=max(e.x,e.y*.8);var o=mt(vec3f(.018,.022,.05),n,.12);let g=nz(vec2f(q.x*.2+f32(k)*.13,q.y*.3-t*.02));let lz=mix(cj*1.5,vec3f(1.,.82,.52)*2.6,sm(.75,.0,q.y)*e.x)*(.75+.7*g.r);o.luz=lz*(e.x*2.1+e.y*(1.-e.x)*1.25*pul)+AZC*.05*(1.-on)*(1.-q.y)+MENTA*e.z*(1.-e.x)*.7*pul;return o;}
 if(m==4u){let q=vec2f((s.uv.x-.5)*1.1,s.uv.y*1.9-.85);let r=length(q);let a=atan2(q.y,q.x);let w=nz(vec2f(a/TAU*2.+t*.09-r*.5,r*.32-t*.16));let w2=nz(vec2f(a/TAU*3.-t*.13+r*.7,r*.5-t*.2));var o=mt(vec3f(.02),n,.5);let co=mix(mix(MENTA,ROSA,e.y),AMB*1.2,e.x);let pw=pow(w.r*.6+w2.g*.5,2.4)*3.4;let ab=max(e.z,e.x*.55);o.luz=co*(pw+.35+exp(-r*3.4)*1.3)*ab*1.7+vec3f(1.)*pow(w2.g,5.)*ab*1.5;
  let ta=abs(fract(s.uv.x*5.)-.5);let f1=(1.-ab);o.cor=mix(vec3f(.01),vec3f(.12,.075,.05)*(.5+.8*nz(vec2f(s.uv.x*1.6,s.uv.y*.16)).r)*sm(.5,.44,ta),f1);o.luz+=mix(AZC,ROSA,e.y)*f1*.18*sm(.48,.5,ta);o.rug=.8;return o;}
 if(m==5u){var o=mt(mix(vec3f(.62,.42,.17),vec3f(.75,.56,.28),nz(s.p.xy*.6).r),relevo(n,grao(s.uv*.7,1.)),.34);o.met=1.;o.oc=.85;o.luz=o.cor*cj*(e.x*.35+e.z*.2);return o;}
 if(m==6u){let on=select(max(e.x,max(e.y*.75,e.z*.7)),1.,k>=15u);let co=select(mix(AZC,ROSA,e.y*(1.-e.x)),AZC,k>=15u);let fr=pow(1.-abs(dot(n,v)),2.);var o=mt(co*.25,n,.08);let g=nz(s.lo.xy*.3+t*.03).r;o.luz=co*(.35+1.7*fr+g*.9)*(.25+1.6*on)+vec3f(1.)*pow(sat(dot(n,normalize(v+vec3f(-.4,.7,.2)))),24.)*2.*(.3+on);if(k==15u){o.luz*=1.25+.35*sin(t*1.7)+U.ex[0].w*3.;}return o;}
 if(m==7u){let g=nz(s.p.xz*.09+s.p.y*.05);let g2=grao(s.p.xy*.2+s.p.z*.13,3.);let gr=sm(.55,.85,n.y+(g.r-.5)*.5)*step(f32(k),.5);var c=mix(vec3f(.115,.110,.165),vec3f(.235,.220,.30),g.g);c=mix(c,mix(vec3f(.055,.10,.085),vec3f(.11,.165,.105),g.b),gr);var o=mt(c,relevo(n,g2*.8),.93);o.oc=.55+.45*sat(n.y+.5);return o;}
 if(m==8u){let l=max(e.x,max(e.z,select(0.,.6,k==0u)));var o=mt(vec3f(.02),n,.5);let co=mix(AMB,ROSA,e.y*(1.-e.x));o.luz=co*(.05+l*(3.4+1.1*sin(t*9.+s.p.x*7.)*nz(vec2f(t*.7,s.p.x)).r));return o;}
 if(m==9u){let g=nz(vec2f(s.uv.x*.6,s.uv.y*.16));let sg=.5+.5*sin(s.uv.y*15.+g.r*5.);var o=mt(mix(vec3f(.36,.30,.25),vec3f(.70,.64,.54),g.r)*(.68+.32*sg),n,.52);o.cor*=mix(.45,1.,sat(s.uv.y*.7));o.luz=o.cor*ROSA*e.y*(1.-e.x)*.32*pul+o.cor*AMB*e.x*.2;return o;}
 if(m==10u){let q=s.uv;let bo=sm(.10,.07,min(q.x,1.-q.x))+sm(.045,.03,q.y);let c=(q-vec2f(.5,.40))*vec2f(1.,3.2);let r=length(c);var d=abs(r-.33)-.022;d=min(d,max(abs(c.x)*1.9+abs(c.y)-.27,-(abs(c.x)*1.9+abs(c.y)-.17)));let g=nz(q*vec2f(2.4,5.)).a;let ba=mix(vec3f(.30,.014,.045),vec3f(.030,.055,.24),e.x);var o=mt(ba*(.6+.7*g),n,.95);let ou=sat(bo+sm(.02,.0,d));o.cor=mix(o.cor,vec3f(.80,.56,.25),ou);o.met=ou*.6;o.rug=mix(.95,.45,ou);o.luz=mix(ROSA*.25*pul,AMB*.5,e.x)*ou*.5;return o;}
 if(m==11u){let nx=aceso(min(k+1u,14u));let on=max(e.x,0.);let c=mix(AZC*.10,mix(MENTA,AMB,.35)*2.6,on);var o=mt(vec3f(.03),n,.5);let anda=U.ex[0].y-f32(k);let pr=sm(0.,.02,anda);o.luz=c*(.6+.4*sin(t*3.-s.uv.x*4.-yl*3.))+MENTA*2.*ga(anda-yl/4.2,.12)*step(0.,anda);return o;}
 if(m==12u){let co=mix(MENTA,ROSA,vermelho());var o=mt(vec3f(0.),n,1.);let a=atan2(s.p.x,s.p.z);o.luz=co*(1.1+2.4*pow(.5+.5*sin(a*2.-t*1.8),6.))*select(1.35,.8,k==1u);return o;}
 if(m==13u){let q=vec2f(s.uv.x*2.4,s.uv.y*2.6);let b=tijolo(q,vec2f(1.,1.));let f=fract(q.y);var o=mt(mix(vec3f(.055,.080,.20),vec3f(.10,.15,.33),b.z)*(.55+.6*f)*mix(.4,1.,b.w),relevo(n,vec2f(b.x*.5,-.35)),.55);o.oc=.7+.3*f;return o;}
 let g=nz(s.p.xz*.5+s.p.y*.7);var o=mt(mix(vec3f(.020,.050,.052),vec3f(.055,.105,.085),g.r),relevo(n,grao(s.p.xz*.8,3.)),.95);o.oc=.4+.6*sat(yl*.5+.3);return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let f=U.ex[0].y;let yc=f*4.2+2.;
 if(i<96u){let c=i/32u;let y0=array<f32,3>(-3.,20.5,41.5)[c];let g=TAU*a.x+t*.010*(1.+a.y)*select(1.,-1.,c==1u);let r=10.5+15.*b.x;p.o=vec3f(sin(g)*r,y0+(a.z-.5)*5.5,cos(g)*r);p.r=vec2f(6.5+5.*b.y,3.6+2.6*b.y);p.a=(b.z-.5)*.5;p.t=0.;p.c=hor();p.s=n;p.f=(.40-.18*vermelho())*sm(16.,7.,abs(p.o.y-U.cam.y)*.75);return p;}
 if(i<330u){let L=5.+5.*a.z;let q=fract(t/L+a.x);let g=TAU*b.x+t*.05;let r=5.2+9.*b.y;p.o=vec3f(sin(g)*r+.4*sin(t+n),yc-7.+15.*fract(a.y+q*.3)+2.*q,cos(g)*r);let z=.018+.036*b.z*b.z;p.r=vec2f(z);p.t=1.;p.c=mix(mix(vec3f(.55,.75,1.3),MENTA,step(.6,a.z)),ROSA*1.6,vermelho())*1.9;p.f=sin(q*PI)*.9;return p;}
 // chama do time subindo a escada
 if(i<400u){let q=fract(t*(.7+.6*a.x)+a.y);let O=U.ex[1].xyz;p.o=O+vec3f((a.z-.5)*.34,.05+q*(.55+.6*b.x),(b.y-.5)*.34)*vec3f(1.-q*.6,1.,1.-q*.6);p.r=vec2f(.13*(1.-q)+.03);p.t=1.;p.c=mix(vec3f(.8,1.4,1.2),MENTA*1.6,q);p.f=(1.-q)*.55*U.ex[1].w;return p;}
 if(i==400u){p.o=U.ex[1].xyz+vec3f(0.,.35,0.);p.r=vec2f(1.7);p.t=2.;p.c=MENTA*1.1;p.f=.55*U.ex[1].w;return p;}
 // luzes: lanternas e janelas dos patamares
 if(i<431u){let j=i-401u;let k=j/2u;let e=aceso(k);let s=f32(j%2u)*2.-1.;let R=select(select(3.4,4.05,k<10u),4.7,k<5u)-f32(k%5u)*.07+select(0.,.45,k%5u==4u);let B=k%5u==4u;let th=f32(k)*2.0943951;let pw=select(1.25,1.7,B);let ph=select(2.25,2.75,B);let lx=s*(pw*.5+.62);let rz_=R+.45;p.o=vec3f(sin(th)*rz_+cos(th)*lx,f32(k)*4.2+.42+ph*.86+.3,cos(th)*rz_-sin(th)*lx);p.r=vec2f(.95);p.t=2.;p.c=mix(AMB,ROSA,e.y*(1.-e.x));p.f=max(e.x,e.z)*.40*(.9+.1*sin(t*11.+n*3.));return p;}
 // feixe do topo
 if(i==431u){p.o=vec3f(0.,15.*4.2+30.,0.);p.r=vec2f(3.4,34.);p.e=vec3f(0.,1.,0.);p.t=3.;p.c=mix(AZC*1.3,AMB*1.6,U.ex[0].w);p.f=.42+.9*U.ex[0].w;return p;}
 if(i==432u){p.o=vec3f(0.,15.*4.2+4.4,0.);p.r=vec2f(6.5);p.t=2.;p.c=AZC*1.2;p.f=.55;return p;}
 // estouro ao vencer: ex[2] = y do andar, tempo, forca, chefe
 let q=U.ex[2].y;if((q<=0.)||(q>2.6)){return p;}let T=q-.18*a.x;if(T<0.){return p;}
 if(i<760u){let g=TAU*a.y;let el=(b.x-.25)*1.5;let v=vec3f(sin(g)*cos(el),sin(el)+.35,cos(g)*cos(el))*(4.+11.*b.y*b.y);let k=(1.-exp(-T*1.7))/1.7;p.o=vec3f(sin(g)*4.6,U.ex[2].x+2.+2.*(a.z-.5),cos(g)*4.6)+v*k+vec3f(0.,-1.4*T*T,0.);p.e=v*exp(-T*1.7)+vec3f(0.,-2.8*T,0.);p.r=vec2f(.022+.03*b.z,.10+.26*b.z*exp(-T*1.5));p.t=1.;p.c=mix(AMB*2.4,mix(MENTA,ROSA,U.ex[2].w)*2.2,step(.55,a.z));p.f=sm(2.4,.5,T);return p;}
 if(i<764u){let k=f32(i-760u);let R=4.+k*.1+16.*(1.-exp(-q*2.4));p.o=vec3f(0.,U.ex[2].x+2.,0.);p.r=vec2f(R);p.t=4.;p.c=mix(AMB,ROSA,U.ex[2].w)*1.6;p.f=select(0.,exp(-q*3.)*1.2,i==760u);return p;}
 return p;}
fn desenha(s:Q)->vec4f{let r=length(s.u);let f=s.c.a;let c=s.c.rgb;let t=U.cam.w;
 if(s.t.x<.5){let d=distance(s.p,U.cam.xyz);let n=fb(s.u*.20+vec2f(s.t.y*.37,t*.004+s.t.y*.11));let m=sm(1.,.25,r+(.5-n)*.85)*sm(4.,11.,d)*f;let li=sat(.35+n*.9+s.u.y*.25);return vec4f(mix(c*.55+zen(),c*1.25+vec3f(.10,.12,.22)*(1.-vermelho()),li)*m,m);}
 if(s.t.x<1.5){let k=exp(-r*r*4.5)*sm(1.,.7,r);return vec4f(c*(k+pow(k,6.)*2.)*f,0.);}
 if(s.t.x<2.5){return vec4f(c*pow(sat(1.-r),2.6)*f,0.);}
 if(s.t.x<3.5){let n=nz(vec2f(s.u.x*.35,s.u.y*1.2-t*.14)).r;let x=abs(s.u.x);return vec4f(c*(exp(-x*x*90.)*2.2+exp(-x*x*9.)*.45*(.5+n))*sm(1.,.1,s.u.y)*sm(-1.,-.86,s.u.y)*f,0.);}
 return vec4f(c*(ga(r-.93,.03)+ga(r-.86,.10)*.4)*f,0.);}
`};

/* camera da torre: f = andar visto, z = afastamento */
function camTorre(f,t,{z=0,vence=f,verm=0,rot=0}={}){const y=f*TFH+2.6,a=f*TGI+.52+rot+Math.sin(t*.15)*.05,d=18.5+z*96,m=torreMarca(vence),q=z;
 const olho=[Math.sin(a)*d,y*(1-q)+36*q+1.2+z*6,Math.cos(a)*d],alvo=[0,y*(1-q)+31.5*q+.4,0];
 const est=Array.from({length:20},(_,k)=>k<15?[k<Math.floor(vence+.01)?1:0,TBOSS(k)?1:0,k==Math.floor(vence+.01)?1:0,0]:[0,0,0,0]);
 return{olho,alvo,fov:.72,foco:[0,y,0],est,ex:[[Math.min(1,f/14),vence,verm,0],[...m,1],[0,0,0,0]]}}

/* BOSS RUSH · o mapa dos 5 chefes: cada um na sua ilha, com um pedaço do mundo dele. venceu: o portal racha, as correntes do próximo caem e a ponte se monta */
const BPOS=[[-34,-5,7],[-17,.5,-5],[0,-3,6],[17,3,-5],[36,8,5]],BESC=[1,1,1,1,1.32];
const bossPt=(i,q)=>{const a=BPOS[i],b=BPOS[i+1],d=v3.n([b[0]-a[0],0,b[2]-a[2]]),A=v3.a(a,v3.e(d,5.3*BESC[i])),B=v3.a(b,v3.e(d,-5.3*BESC[i+1]));const p=v3.m(A,B,q);p[1]+=Math.sin(q*Math.PI)*1.1-.1;return p};
const BNS=11;
const BOSSM={sol:[-.35,.62,.70],raioSombra:20,n:1000,nobj:1+4*BNS+22,imgA:null,imgB:null,
malha(M){const S=Math.sin,noA=(a,r,y)=>[S(a)*r,y,Math.cos(a)*r];
 for(let k=0;k<5;k++){const e=BESC[k];M.poe().em(BPOS[k],[0,0,0],e);const s0=k*3.7,nz=(a,y)=>S(a*4+s0+y*.7)*.6+S(a*9-y*1.9+s0)*.4+S(a*19+y*3.1)*.22;
  M.usa(1,k).torno([[4.9,0],[5.5,-.25],[5.7,-.9],[5.1,-1.7],[4.6,-3.1],[3.3,-4.6],[2.7,-6.6],[1.5,-8.4],[.9,-10.6],[.05,-12.4]],44,{rep:20,def:(p,a)=>{const q=1+nz(a,p[1])*(p[1]<-.1?.13:.03);return[p[0]*q,p[1]+(p[1]<-1?nz(a*1.3,p[1])*.35:0),p[2]*q]}});
  for(let i=0;i<13;i++){const a=M.rnd()*6.28,r=4.9+M.rnd()*.7;if(Math.cos(a)>.25)continue;M.poe().em(noA(a,r,-.25),[M.rnd(),M.rnd()*6,0]);M.usa(1,k).pedra(.35+M.rnd()*.75,[1,1.5,1],.35,M.rnd()<.3?1:0);M.tira()}
  M.usa(2,k).torno([[4.75,-.05],[4.75,.16],[4.55,.22],[0,.22]],64,{rep:64});
  // degraus e altar
  M.poe().em([0,.2,-1.9]);M.usa(5,k).caixa(6.4,.32,2.5,.97);M.em([0,.32,0]).caixa(5.5,.32,2.0,.97);M.em([0,.32,0]);
  // portal: aro de ferro, retrato, pontas, gemas
  const w=3.9,h=5.2;M.usa(3,k).quad([-w/2,.3,.22],[w/2,.3,.22],[w/2,h+.3,.22],[-w/2,h+.3,.22],[[0,1],[1,1],[1,0],[0,0]]);
  const bar=(x,y,W,H,d)=>{M.poe().em([x,y,0]);M.caixa(W,H,d,.96);M.tira()};M.usa(6,k);bar(-w/2-.24,0,.56,h+.75,.86);bar(w/2+.24,0,.56,h+.75,.86);M.poe().em([0,-.02,0]);M.caixa(w+.2,.4,.80);M.em([0,h+.25,0]).caixa(w+1.0,.5,.86);M.tira();
  M.usa(7,k);for(const x of[-1,1]){M.poe().em([x*(w/2+.24),0,.40]);M.caixa(.10,h+.7,.12);M.tira()}
  for(const x of[-1,1])for(let i=0;i<6;i++){M.poe().em([x*(w/2+.5),.55+i*.92,0],[0,0,-x*Math.PI/2]);M.usa(6,k).cristal(.15,.62,.12,4);M.tira()}
  for(const x of[-1,1]){const P=[];for(let j=0;j<=14;j++){const q=j/14;P.push([x*(w/2+.35+2.35*S(q*2.05)),h-.5+q*q*4.6+.5*q,-.15+.9*q*q])}M.usa(9,k).tubo(P,q=>.42*Math.pow(1-q,.8)+.02,11);const P2=[];for(let j=0;j<=9;j++){const q=j/9;P2.push([x*(w/2+.4+1.35*S(q*1.9)),1.4+q*q*1.9,.1+.7*q])}M.tubo(P2,q=>.22*(1-q)+.02,8);
   M.poe().em([x*(w/2+.24),h*.5,.46]);M.usa(8,k).em([0,-.5,0]).cristal(.23,1.0,.5,4);M.tira()}
  // coroa
  M.poe().em([0,h+.72,.05]);const cr=[[-.95,0],[-.95,.45],[-1.25,1.25],[-.62,.72],[-.42,1.5],[0,.86],[0,1.95]];M.usa(7,k);const pc=[...cr,...cr.slice(0,6).reverse().map(p=>[-p[0],p[1]])];for(let i=0;i<pc.length;i++){const a=pc[i],b=pc[(i+1)%pc.length];M.tri([0,.35,.26],[...a,.20],[...b,.20]);M.tri([0,.35,-.2],[...b,-.14],[...a,-.14]);M.quad([...a,.2],[...a,-.14],[...b,-.14],[...b,.2])}
  for(const p of[[-1.25,1.25],[-.42,1.5],[0,1.95],[.42,1.5],[1.25,1.25]]){M.poe().em([p[0],p[1]-.05,.03]);M.usa(8,k).cristal(.10,.24,.5,6);M.tira()}M.poe().em([0,.08,.27]);M.usa(8,k).cristal(.27,.72,.5,6);M.tira();M.tira();M.tira();
  // cristais dos lados do altar
  for(const x of[-1,1])for(let i=0;i<5;i++){M.poe().em([x*(3.4+M.rnd()*.7),.1,-1.7+M.rnd()*1.3],[M.rnd()*.5-.25,0,-x*(.1+M.rnd()*.5)]);M.usa(8,k).cristal(.15+M.rnd()*.17,.8+M.rnd()*1.4,.3,5);M.tira()}
  // tochas
  for(const a of[-.95,-.42,.42,.95]){M.poe().em(noA(a,4.15,.2));M.usa(6,k).torno([[.24,0],[.12,.25],[.10,1.15],[.34,1.45],[.30,1.55],[0,1.5]],8,{rep:4});M.usa(10,k).em([0,1.5,0]).cristal(.17,.55,.4);M.tira()}
  // pedaço do mundo do chefe atras do portal
  M.usa(4,k);const N=22;for(let i=0;i<N;i++)for(let j=0;j<8;j++){const A=q=>-1.06+2.12*q,p=(u,v)=>{const r=8.6-1.2*Math.pow(v-.4,2);return[S(A(u))*r,-1.6+v*11.5,-Math.cos(A(u))*r*.72+.4]};const u=i/N,U=(i+1)/N,v=j/8,V=(j+1)/8;M.quad(p(u,v),p(U,v),p(U,V),p(u,V),[[u,1-v],[U,1-v],[U,1-V],[u,1-V]])}
  // correntes que prendem quem ainda nao foi liberado
  for(const x of[-1,1]){const n=17;for(let i=0;i<n;i++){const q=i/(n-1),p=[x*(-3.6+7.2*q),.7+6.4*q,-1.25+.62*S(q*Math.PI)],an=Math.atan2(6.4,x*7.2);M.poe().em(p,[0,0,an]).em([0,0,0],[i%2?Math.PI/2:0,0,0]);const P=Array.from({length:12},(_,j)=>{const a=j/12*Math.PI*2;return[Math.cos(a)*.34,S(a)*.19,0]});M.usa(11,k).tubo(P,.072,6,1);M.tira()}}
  M.tira();
  if(k<4)for(let i=0;i<BNS;i++){M.usa(12,k,1+k*BNS+i).torno([[0,-.42],[.62,-.30],[.86,-.10],[.88,.08],[.80,.14],[0,.14]],7,{rep:7})}
  // correntao de ferro entre as ilhas
  if(k<4){const n=46,a=v3.a(BPOS[k],[3.4,-3.6,0]),b=v3.a(BPOS[k+1],[-3.4,-3.6,0]);for(let i=0;i<n;i++){const q=i/(n-1),p=v3.m(a,b,q);p[1]-=S(q*Math.PI)*3.4;const y=v3.s(b,a);M.poe().em(p,[0,-Math.atan2(y[2],y[0]),Math.cos(q*Math.PI)*-.55]).em([0,0,0],[i%2?Math.PI/2:0,0,0]);M.usa(6,15).tubo(Array.from({length:10},(_,j)=>{const a=j/10*Math.PI*2;return[Math.cos(a)*.30,S(a)*.17,0]}),.06,5,1);M.tira()}}}
 for(let i=0;i<22;i++)M.usa(1,16,1+4*BNS+i).pedra(.5+M.rnd()*1.6,[1,1.4,1],.4,1)},
objs(t,q){const o=[],H=i=>{const s=Math.sin(i*91.7+3)*43758.5;return s-Math.floor(s)};for(let k=0;k<4;k++){const g=(q.pontes||[])[k]||0;for(let i=0;i<BNS;i++){const p=bossPt(k,(i+.5)/BNS),z=Math.max(0,Math.min(1,g*2.2-i/BNS*1.2)),e=1-Math.pow(1-z,3),c=1+1.7*(z<1?Math.sin(z*Math.PI)*.35:0);p[1]+=(1-e)*-9+Math.sin(t*1.1+i*.9+k)*.07*e;p[0]+=(1-e)*(H(i+k*9)-.5)*7;p[2]+=(1-e)*(H(i*3+k)-.5)*7;o.push(m4.trs(p,[(1-e)*4*H(i),i*1.3+(1-e)*5,(1-e)*3*H(i+5)],c*(.45+.55*e)))}}
 for(let i=0;i<22;i++)o.push(m4.trs([-50+100*H(i),-13+27*H(i+30),-14-26*H(i+60)],[t*.05*(H(i)-.3)+i,t*.06+i*2,0]));return o},
wgsl:/*wgsl*/`
const ROSA=vec3f(1.,.13,.34);const OURO=vec3f(1.,.60,.20);
fn cb(k:u32)->vec3f{return array<vec3f,5>(vec3f(1.,.26,.03),vec3f(.44,.34,1.),vec3f(1.,.56,.05),vec3f(.16,.85,.38),vec3f(.10,.46,1.))[min(k,4u)];}
fn est(k:u32)->vec4f{return U.est[min(k,19u)];}
fn semSombra(m:u32)->bool{return (m==4u)||(m==10u)||(m==8u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{var p=w;let m=id&255u;let k=(id>>8u)&255u;if(m==11u){let q=1.-est(k).y;p.y-=q*q*34.;p.x+=q*sin(p.y*2.)*.6;if(q>.98){p=vec4f(0.,-300.,0.,1.);}}return p;}
fn hor()->vec3f{return mix(vec3f(.075,.008,.030),vec3f(.20,.022,.060),U.ex[0].y);}
fn zen()->vec3f{return vec3f(.006,.003,.015);}
fn corSol(p:vec3f)->vec3f{return vec3f(1.75,1.15,1.45)*1.15;}
fn ambiente(n:vec3f,p:vec3f)->vec3f{return mix(hor()*.85+vec3f(.05,.006,.02),zen()*2.+hor()*.45+vec3f(.018,.014,.034),n.y*.5+.5)+hor()*1.1*sat(-n.z*.8+.1);}
const EC=vec3f(.12,.215,-.969);
fn ceu(d:vec3f,rug:f32)->vec3f{let t=U.cam.w;var c=mix(hor(),zen(),pow(sat(d.y*1.35+.10),.55));let e=normalize(EC);let ml=dot(d,e);c+=vec3f(1.,.13,.22)*(pow(sat(ml),5.)*.040+pow(sat(ml),42.)*.20);if(rug>1.){return c;}
 let dd=d.xz*(1.-.3*d.y)+vec2f(d.y*.5,-d.y*.2);let n=fb(dd*.42+vec2f(t*.0015,0.));let n2=fb(dd*1.05+n*.3-vec2f(t*.003,0.));let nu=sm(.40,.78,n*.55+n2*.55);c=mix(c,zen()*1.4+hor()*.20,nu*.75*sm(-.05,.2,d.y));c+=vec3f(1.,.16,.24)*pow(n2,3.)*sm(.75,.45,nu)*.16*sm(.75,.0,d.y)*(1.+3.*pow(sat(ml),8.));
 {let u=vec2f(atan2(d.x,-d.z)*17.,d.y*30.);let g=floor(u);let h=h3(g.x*1.7+g.y*91.3);let f=fract(u)-.5-(h.xy-.5)*.7;c+=vec3f(1.,.75,.82)*step(.86,h.z)*exp(-dot(f,f)*220.)*(1.-nu)*sm(.05,.4,d.y)*.8;}
 // eclipse
 {let x=normalize(cross(e,vec3f(0.,1.,0.)));let y=cross(x,e);let q=vec2f(dot(d,x),dot(d,y));if(ml>0.){let r=length(q);let a=atan2(q.y,q.x);let R=.135;let co=nz(vec2f(a/TAU*3.,t*.008)).r*.6+nz(vec2f(a/TAU*9.,r*1.5-t*.02)).g*.5;let x0=max(r-R,0.);c+=vec3f(1.,.20,.24)*exp(-x0*(15.-9.*co))*.70*step(R*.97,r)+vec3f(1.,.75,.62)*ga(r-R,.0045)*2.4+vec3f(1.,.45,.40)*ga(r-R,.016)*.7;c=mix(c,vec3f(.012,.003,.010),sm(R,R*.985,r));}}
 // tempestade embaixo
 if(d.y<.02){let y0=-24.;let s=(y0-U.cam.y)/min(d.y,-.004);if(s>0.){let p=(U.cam.xyz+d*s).xz;let f=exp(-s*.0052);let a=fb(p*.0062+vec2f(t*.003,0.));let b=fb(p*.021+vec2f(-t*.006,.2));let q=a*.7+b*.3;let g=fb((p+vec2f(-6.,-9.))*.0062+vec2f(t*.003,0.))*.7+b*.3;let li=sat(.45+(q-g)*5.);var cl=mix(zen()*1.5+hor()*.12,hor()*.85+vec3f(.05,.02,.05),li*sm(.25,.8,q));let ce=floor(p*.016);let rr=h1(ce.x*13.1+ce.y*7.7+floor(t*1.3)*3.1);let fl=step(.955,rr)*exp(-fract(t*1.3)*6.)*sm(.5,.05,length(fract(p*.016)-.5));cl+=vec3f(1.,.22,.42)*fl*pow(q,3.)*3.5;c=mix(c,mix(hor()*.8,cl,f),sm(.015,-.04,d.y));}}
 return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);let f=1.-exp(-max(d-16.,0.)*.0058);let b=sm(-7.,-20.,p.y)*.85;return mix(c,ceu(-v,3.),sat(f+b));}
fn runa(q:vec2f,t:f32)->f32{let r=length(q);let a=atan2(q.x,q.y);var g=ga(r-4.15,.035)+ga(r-3.75,.022)+ga(r-2.35,.028);let s=abs(fract(a/TAU*36.+t*.02)-.5);g+=step(.22,s)*ga(r-3.95,.085)*.8;let k=abs(fract(a/TAU*5.)-.5)/5.*TAU*r;g+=ga(k,.028)*sm(2.35,2.4,r)*sm(3.75,3.7,r);let b=abs(fract(a/TAU*3.-t*.012)-.5);g+=ga(abs(r*cos((b-.5)*TAU/3.))-1.14,.026)*step(r,2.35);return g;}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let e=est(k);let co=cb(k);let vivo=(1.-e.x);let at=e.z;let pul=.72+.28*sin(t*3.1);let lz=mix(.16,1.,max(at,0.))*vivo;
 if(m==1u){let g=nz(s.lo.xz*.09+s.lo.y*.06);let g2=grao(s.p.xy*.21+s.p.z*.14,3.2);var c=mix(vec3f(.060,.048,.070),vec3f(.165,.135,.170),g.g*.9);var o=mt(c,relevo(n,g2*.9),.9);let ve=pow(sat(1.-abs(nz(s.lo.xz*.13+vec2f(s.lo.y*.11,s.lo.y*.05)).a-.5)*9.),3.);if(k<5u){o.luz=co*ve*(.10+1.1*at*pul)*vivo*sm(.3,-2.,(s.lo.y-ilha(k).y)/ilha(k).w)+ROSA*ve*e.w*2.;}else{o.luz=ROSA*ve*.10;}o.oc=.5+.5*sat(n.y+.6);return o;}
 if(m==2u){let q=(s.lo.xz-ilha(k).xz)/ilha(k).w;let g=nz(q*.12);let r=length(q);let b=tijolo(vec2f(atan2(q.x,q.y)/TAU*floor(r/.8+1.)*7.,r/.8),vec2f(1.,1.));var o=mt(mix(vec3f(.075,.062,.088),vec3f(.170,.145,.185),g.r*.7+b.z*.3)*mix(.45,1.,b.w),relevo(n,grao(q*.35,2.)),.55);let u=runa(q,t);let rc=nz(q*.055+f32(k)*.2).a;let tr=pow(sat(1.-abs(rc-.5)*14.),2.)*e.x;o.luz=mix(co,vec3f(1.,.75,.35),0.)*u*(.10+1.9*lz*pul)+OURO*u*e.x*.38+ROSA*tr*.5+co*exp(-abs(r-(1.-e.w)*6.)*3.)*e.w*3.;return o;}
 if(m==3u){var u=s.uv;let on=max(at,max(e.x,1.-e.y));var c=textureSampleLevel(ia,sl,u,i32(k),0.).rgb;c=c*c;let l=dot(c,vec3f(.3,.6,.1));
  // silhueta de quem ainda esta preso
  let es=mix(vec3f(.010,.006,.016)+co*pow(l,1.4)*.16,c,on);c=es;
  // derrotado: sem cor, vidro rachado e riscado
  let q=(u-vec2f(.5,.46))*vec2f(1.,1.33);let r=length(q);let a=atan2(q.y,q.x);let w=nz(u*.55+f32(k)*.17);let ra=abs(fract((a+.4*(w.r-.5))/TAU*11.+f32(k)*.3)-.5)/11.*TAU*r;let an=min(abs(r-.13-.05*w.g),abs(r-.33-.09*w.b))+step(.55,fract(a/TAU*7.))*.5;let cr=(ga(ra,.0035)+ga(an,.0038))*sm(0.,.25,e.x);c=mix(c,vec3f(l)*vec3f(.23,.17,.21),e.x*.88);c*=1.-cr*.6;
  let x1=abs(dot(u-vec2f(.5),vec2f(.80,-.60)))+.010*(w.a-.5);let x2=abs(dot(u-vec2f(.5),vec2f(.80,.60)))+.010*(w.r-.5);let gx=sm(.0,.5,e.x);let pre=step(u.y,gx*1.05);let pr2=step(u.y,sat(e.x*2.-1.)*1.05);let ris=max(sm(.045,.028,x1)*pre,sm(.045,.028,x2)*pr2)*sm(.03,.10,u.y)*sm(.97,.90,u.y);let bor=max(ga(x1-.036,.007)*pre,ga(x2-.036,.007)*pr2)*sm(.03,.10,u.y)*sm(.97,.90,u.y);
  var o=mt(vec3f(.02),n,.22);let vi=1.-.55*sm(.25,.62,length((u-.5)*vec2f(1.,.9)));o.luz=c*(.62+.12*at)*vi*(1.-ris*.75)+ROSA*(ris*.55+bor*2.4)*(.8+.2*sin(t*2.))+ROSA*cr*(.35+e.w*3.)+co*pow(1.-min(min(u.x,1.-u.x)*6.,1.),2.)*lz*.9*pul;o.luz+=vec3f(1.,.9,.95)*e.w*e.w*1.6;let bx=ga(fract(u.x*.7+u.y*.35-t*.11)-.5,.035)*.10*on*vivo;o.luz+=vec3f(bx);return o;}
 if(m==4u){let u=s.uv;let w=fb(u*vec2f(.9,.6)+f32(k)*.23);let bd=min(min(u.x,1.-u.x)*2.3,min(u.y*1.7,(1.-u.y)*1.5));let d=bd+(w-.5)*.50;if(d<.19){discard;}var c=textureSampleLevel(ib,sl,u,i32(k),0.).rgb;c=c*c;let l=dot(c,vec3f(.3,.6,.1));let on=max(at,max(e.x*.35,(1.-e.y)*.8));c=mix(vec3f(l)*mix(hor(),co,.18)*.6,c*.30,on);c=mix(c,vec3f(l)*vec3f(.20,.07,.10),e.x*.75);var o=mt(vec3f(0.),n,1.);let br=ga(d-.19,.035);o.luz=c*sm(.19,.36,d)+co*br*(.20+1.5*lz*pul)*vivo+ROSA*br*e.x*.5;o.oc=0.;return o;}
 if(m==5u){let g=nz(s.p.xy*.3+s.p.z*.2);let b=tijolo(vec2f(s.uv.x,s.uv.y+.05),vec2f(.92,.5));var o=mt(mix(vec3f(.085,.070,.095),vec3f(.205,.175,.210),g.r*.6+b.z*.4)*mix(.5,1.,b.w),relevo(n,grao(s.uv*.4,2.2)+b.xy*.25),.72);o.luz=o.cor*co*lz*1.1;return o;}
 if(m==6u){let g=nz(s.p.xy*.42+s.p.z*.3);var o=mt(mix(vec3f(.14,.13,.17),vec3f(.34,.32,.40),g.g),relevo(n,grao(s.uv*.8,1.8)),.38+.25*g.r);o.met=.85;o.cor=mix(o.cor,vec3f(.18,.07,.05),sm(.62,.85,g.b)*.7);o.luz=o.cor*co*lz*.45;if(k>4u){o.luz=vec3f(0.);}return o;}
 if(m==7u){var o=mt(mix(vec3f(.70,.42,.12),vec3f(.92,.66,.28),nz(s.lo.xy*.6).r),relevo(n,grao(s.lo.xy*.6,1.2)),.28);o.met=1.;o.cor*=mix(1.,.30,e.x);o.luz=o.cor*(vec3f(1.,.65,.3)*.16*vivo+co*lz*.25);return o;}
 if(m==8u){let fr=pow(1.-abs(dot(n,v)),2.);let c=mix(ROSA,co,.0);var o=mt(c*.18*mix(1.,.3,e.x),n,.07);let g=nz(s.lo.xy*.35+t*.03).r;o.luz=c*(.25+1.6*fr+.9*g)*(.18+1.5*lz)+vec3f(1.)*pow(sat(dot(n,normalize(v+vec3f(-.4,.7,.2)))),24.)*1.6*(.2+lz);return o;}
 if(m==9u){let g=nz(vec2f(s.uv.x*.6,s.uv.y*.13));let sg=.5+.5*sin(s.uv.y*13.+g.r*5.);var o=mt(mix(vec3f(.30,.24,.20),vec3f(.66,.58,.47),g.r)*(.66+.34*sg),n,.48);o.cor*=mix(.35,1.,sat(s.uv.y*.35))*mix(1.,.55,e.x);o.luz=o.cor*(co*lz*.5*sat(1.4-s.uv.y*.25)+ROSA*.10);return o;}
 if(m==10u){var o=mt(vec3f(.01),n,.5);let l=max(at,e.x*.25);o.luz=mix(co,OURO,.35)*(.05+l*(4.2+1.4*sin(t*11.+s.p.x*9.)))*mix(1.,.5,e.x);return o;}
 if(m==11u){let g=nz(s.p.xy*.6);var o=mt(mix(vec3f(.10,.09,.12),vec3f(.30,.27,.33),g.r),n,.42);o.met=.9;o.luz=ROSA*(.05+.10*pul)*g.g+ROSA*sat((1.-e.y)*3.)*1.6;return o;}
 // lajes da ponte
 let g=nz(s.lo.xz*.4+f32(k));var o=mt(mix(vec3f(.085,.070,.095),vec3f(.215,.180,.220),g.r),relevo(n,grao(s.lo.xz*.5,2.2)),.7);let r=length(s.lo.xz);let on=sat(U.est[5u+min(k,3u)].x);o.luz=mix(ROSA,OURO,.25)*(ga(r-.58,.045)+ga(r-.30,.03)*.7)*on*(1.2+.8*sin(t*2.6-s.p.x*.6))*step(.5,n.y);return o;}
fn ilha(k:u32)->vec4f{return array<vec4f,5>(vec4f(-34.,-5.,7.,1.),vec4f(-17.,.5,-5.,1.),vec4f(0.,-3.,6.,1.),vec4f(17.,3.,-5.,1.),vec4f(36.,8.,5.,1.32))[min(k,4u)];}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();
 if(i<60u){let k=i/12u;let I=ilha(k);let g=TAU*a.x+t*.02;let r=(4.+5.*b.x)*I.w;p.o=I.xyz+vec3f(sin(g)*r,-7.5-5.*a.z,cos(g)*r);p.r=vec2f(4.+3.*b.y,2.2+1.6*b.y);p.a=b.z-.5;p.t=0.;p.c=hor()*.9;p.s=n;p.f=.42;return p;}
 // brasas subindo
 if(i<330u){let L=6.+6.*a.z;let q=fract(t/L+a.x);p.o=vec3f(-48.+96.*b.x+1.5*sin(t*.5+n),-14.+30.*q,-12.+26.*b.y+sin(t*.7+n*2.));let z=.022+.05*b.z*b.z;p.r=vec2f(z,z*(1.+.8*a.y));p.t=1.;p.c=mix(ROSA*2.4,OURO*2.2,step(.6,a.y));p.f=sin(q*PI);return p;}
 // tochas e portal
 if(i<350u){let j=i-330u;let k=j/4u;let I=ilha(k);let e=est(k);let an=array<f32,4>(-.95,-.42,.42,.95)[j%4u];p.o=I.xyz+vec3f(sin(an)*4.15,2.0,cos(an)*4.15)*I.w;p.r=vec2f(1.1*I.w);p.t=2.;p.c=mix(cb(k),OURO,.35);p.f=max(e.z,e.x*.2)*(.62+.10*sin(t*13.+n*3.));return p;}
 if(i<355u){let k=i-350u;let I=ilha(k);let e=est(k);p.o=I.xyz+vec3f(0.,3.6,-1.4)*I.w;p.r=vec2f(8.5*I.w);p.t=2.;p.c=cb(k);p.f=e.z*.13+e.w*1.4;return p;}
 if(i<475u){let j=i-355u;let k=j/24u;let I=ilha(k);let e=est(k);let q=fract(t*(.35+.4*a.x)+a.y);p.o=I.xyz+vec3f((b.x-.5)*7.4,.4+q*7.5,-1.6+(b.y-.3)*2.4)*I.w;p.e=vec3f(sin(t*2.+n)*.25,1.,0.);p.r=vec2f(.022,.06+.22*b.z);p.t=1.;p.c=cb(k)*2.6;p.f=e.z*sin(q*PI)*.8;return p;}
 // time andando na ponte
 if(i<540u){let q=fract(t*(.7+.6*a.x)+a.y);let O=U.ex[1].xyz;p.o=O+vec3f((a.z-.5)*.5,.1+q*(.9+.9*b.x),(b.y-.5)*.5)*vec3f(1.-q*.6,1.,1.-q*.6);p.r=vec2f(.17*(1.-q)+.04);p.t=1.;p.c=mix(vec3f(1.,.9,.8),OURO*1.6,q);p.f=(1.-q)*.6*U.ex[1].w;return p;}
 if(i==540u){p.o=U.ex[1].xyz+vec3f(0.,.5,0.);p.r=vec2f(2.4);p.t=2.;p.c=OURO*1.2;p.f=.6*U.ex[1].w;return p;}
 // derrota do chefe: o portal estoura
 let q=U.ex[2].y;if((q<=0.)||(q>3.)){return p;}let k=u32(U.ex[2].x+.5);let I=ilha(k);let O=I.xyz+vec3f(0.,3.7,-1.3)*I.w;let T=q-.25*a.x;if(T<0.){return p;}
 if(i<760u){let v=vec3f((b.x-.5)*16.,(b.y-.25)*13.,2.+12.*b.z)*(.3+a.y);let kk=(1.-exp(-T*1.5))/1.5;p.o=O+vec3f((a.y-.5)*3.6,(a.z-.5)*4.6,0.)*I.w+v*kk+vec3f(0.,-2.2*T*T,0.);p.e=v*exp(-T*1.5)+vec3f(0.,-4.4*T,0.);p.r=vec2f(.03+.05*a.z,.14+.42*a.z*exp(-T));p.t=1.;p.c=mix(cb(k)*2.6,vec3f(1.,.8,.7)*2.6,step(.6,a.z));p.f=sm(2.6,.4,T);return p;}
 if(i<960u){let v=vec3f((b.x-.5)*11.,(b.y-.15)*9.,3.+8.*b.z)*(.35+.9*a.y);let kk=(1.-exp(-T*1.2))/1.2;p.o=O+vec3f((a.y-.5)*3.6,(a.z-.5)*4.6,.3)*I.w+v*kk+vec3f(0.,-3.6*T*T,0.);let z=.10+.34*b.z*b.z;p.r=vec2f(z*max(abs(cos(T*(4.+6.*a.x)+n)),.12),z*1.3);p.a=n+T*(a.z-.5)*9.;p.t=5.;p.s=n;p.c=mix(cb(k),vec3f(1.),.4);p.f=sm(2.8,1.6,T);return p;}
 if(i==960u){p.o=O;p.r=vec2f(3.+26.*(1.-exp(-q*2.2)));p.t=4.;p.c=cb(k)*1.6;p.f=exp(-q*2.6)*1.3;return p;}
 if(i==961u){p.o=O;p.r=vec2f(15.);p.t=2.;p.c=cb(k)+.3;p.f=exp(-q*4.)*2.;return p;}
 return p;}
fn desenha(s:Q)->vec4f{let r=length(s.u);let f=s.c.a;let c=s.c.rgb;let t=U.cam.w;
 if(s.t.x<.5){let d=distance(s.p,U.cam.xyz);let n=fb(s.u*.20+vec2f(s.t.y*.37,t*.005+s.t.y*.11));let m=sm(1.,.25,r+(.5-n)*.85)*sm(4.,12.,d)*f;let li=sat(.3+n*.9+s.u.y*.3);return vec4f(mix(zen()*1.2,c*1.1,li)*m,m);}
 if(s.t.x<1.5){let k=exp(-r*r*4.5)*sm(1.,.7,r);return vec4f(c*(k+pow(k,6.)*2.)*f,0.);}
 if(s.t.x<2.5){return vec4f(c*pow(sat(1.-r),2.6)*f,0.);}
 if(s.t.x<4.5){return vec4f(c*(ga(r-.93,.03)+ga(r-.86,.10)*.4)*f,0.);}
 let q=s.u;let a=h1(s.t.y);let d=max(max(q.y-.8+q.x*(a-.3),-q.y-.8+q.x*.4),max(q.x*1.3+q.y*(.5-a)-.7,-q.x*1.2+q.y*.35-.7));let m=sm(.03,-.03,d);let u=q*.28+vec2f(h1(s.t.y+3.),h1(s.t.y+7.))*.5+.25;return vec4f((c*.10+c*ga(d+.05,.07)*1.4+pow(nz(u).r,3.)*c*.5)*m*f,m*f);}
`};



function camBoss(i,t,{z=0,venc=0,lib=null,rot=0}={}){const a=Math.floor(i),b=Math.min(4,a+1),q=i-a,s=q*q*(3-2*q),P=v3.m(BPOS[a],BPOS[b],s),e=BESC[a]+(BESC[b]-BESC[a])*s,arc=Math.sin(s*Math.PI);
 const g=.24+rot+Math.sin(t*.2)*.045,d=(16.5+arc*9)*e;let alvo=[P[0],P[1]+3.5*e,P[2]-.6],olho=[P[0]+Math.sin(g)*d,P[1]+4.4*e+arc*3+Math.sin(t*.31)*.15,P[2]+Math.cos(g)*d];
 if(z){const k=z*z*(3-2*z);olho=v3.m(olho,[3+Math.sin(t*.2)*1.4,11,74],k);alvo=v3.m(alvo,[1.5,1.5,0],k)}
 const L=lib??venc;const est=Array.from({length:20},(_,k)=>k<5?[k<venc?1:0,k<=L?0:1,k==L?1:0,0]:k<9?[k-5<venc?1:0,0,0,0]:[0,0,0,0]);
 return{olho,alvo,fov:.72,foco:z>.5?[0,0,0]:P,est,pontes:[0,1,2,3].map(k=>k<venc?1:0),ex:[[i,0,0,0],[...v3.a(BPOS[Math.min(4,L)],[-1.8,.25,3.2]),1],[0,0,0,0]]}}

/* ABERTURAS DE PRÊMIO. Mesmo motor das cenas: o estado vem de fora, então cada toque do jogador decide o ritmo */
const ceuDe=(D,a,b)=>{const w=D.wgsl;return w.slice(w.indexOf(a),w.indexOf(b))};
const PREMIO_FX=/*wgsl*/`
// luz de premio: k 0 nucleo, 1..2 raios girando, 3 anel, resto faiscas. O centro, F forca, C cor, T tempo do ultimo estouro
fn festa(j:u32,t:f32,O:vec3f,F:f32,C:vec3f,T:f32,esc:f32)->P{var p=nada();let n=f32(j);let a=h3(n+9.);let b=h3(n+709.);
 if(j==0u){p.o=O;p.r=vec2f(9.*esc);p.t=2.;p.c=C;p.f=F*.34+exp(-max(T,0.)*3.)*1.3*step(0.,T);return p;}
 if(j<3u){p.o=O+vec3f(0.,0.,-.2*n);p.r=vec2f(17.*esc);p.a=0.;p.t=6.;p.s=n;p.c=C;p.f=F*.34;return p;}
 if(j==3u){if((T<0.)||(T>1.6)){return p;}p.o=O;p.r=vec2f((1.5+15.*(1.-exp(-T*2.6)))*esc);p.t=4.;p.c=C+.25;p.f=exp(-T*2.8)*1.5;return p;}
 if(j<190u){if((T<0.)||(T>2.4)){return p;}let g=TAU*a.y;let v=vec3f(cos(g),sin(g)+.25,(b.z-.2)*1.1)*(3.+15.*b.x*b.x)*esc;let k=(1.-exp(-T*2.))*.5;p.o=O+v*k+vec3f(0.,-1.6*T*T,0.);p.e=v*exp(-T*2.)+vec3f(0.,-3.2*T,0.);p.r=vec2f(.024+.03*b.y,.10+.40*a.z*exp(-T*1.4))*esc;p.t=1.;p.c=mix(C*2.2,vec3f(1.,.86,.62)*2.4,step(.5,a.z));p.f=sm(2.3,.4,T);return p;}
 {let L=3.+3.*a.z;let q=fract(t/L+a.x);let g=TAU*b.x+t*.12;let r=(1.+7.*q*(.4+b.y))*esc;p.o=O+vec3f(cos(g)*r,sin(g)*r*.75+q*2.,(b.z-.3)*5.);let z=(.03+.05*a.y*a.y)*esc;p.r=vec2f(z);p.t=1.;p.c=mix(C*1.6,vec3f(1.,.85,.6)*1.8,step(.5,b.z));p.f=F*sin(q*PI);return p;}}
fn desenhaFesta(s:Q)->vec4f{let r=length(s.u);let f=s.c.a;let c=s.c.rgb;let t=U.cam.w;
 if(s.t.x<1.5){let k=exp(-r*r*4.5)*sm(1.,.7,r);return vec4f(c*(k+pow(k,6.)*2.)*f,0.);}
 if(s.t.x<2.5){return vec4f(c*(pow(sat(1.-r),2.6)+pow(sat(1.-r*2.4),4.)*.8)*f,0.);}
 if(s.t.x<4.5){return vec4f(c*(ga(r-.93,.03)+ga(r-.86,.10)*.4)*f*sm(0.,2.6,s.p.y),0.);}
 if(s.t.x<5.5){let q=s.u;let a=h1(s.t.y);let d=max(max(q.y-.8+q.x*(a-.3),-q.y-.8+q.x*.4),max(q.x*1.3+q.y*(.5-a)-.7,-q.x*1.2+q.y*.35-.7));let m=sm(.03,-.03,d);let u=q*.28+vec2f(h1(s.t.y+3.),h1(s.t.y+7.))*.5+.25;return vec4f((c*.12+c*ga(d+.05,.07)*1.6+pow(nz(u).r,3.)*c*.6)*m*f,m*f);}
 let a=atan2(s.u.y,s.u.x);let g=select(-1.,1.,s.t.y<1.5);let w=nz(vec2f(a/TAU*2.+g*t*.020,.13*s.t.y)).r*.6+nz(vec2f(a/TAU*6.-g*t*.031,.37)).g*.5;return vec4f(c*pow(sat(w*1.25-.18),4.)*2.1*pow(sat(1.-r),1.5)*sm(.02,.16,r)*f,0.);}
`;
/* ---------- TORRE: o portão do topo, preso por 3 selos (chefes do 5, do 10 e do 15) ---------- */
const PSELO=[2.5,5.35,8.1];
const PORTAO={sol:[-.45,.55,.70],raioSombra:14,n:900,nobj:20,
malha(M){const S=Math.sin,noA=(a,r,y)=>[S(a)*r,y,Math.cos(a)*r],W=6.6,H=10.4,r=W/2,b=H-r;
 M.usa(2,0).torno([[0,0],[11,0],[11.3,-.3],[11.3,-.9],[10.4,-1.3],[8.5,-2.6],[6,-5],[3,-8],[.1,-10]],72,{rep:60,def:(p,a)=>p[1]<-1?[p[0]*(1+S(a*7)*.07),p[1]+S(a*11)*.4,p[2]*(1+S(a*5)*.08)]:p});
 M.usa(8,0).torno([[8.6,.02],[8.9,.03]],96,{});M.torno([[7.4,.02],[7.5,.03]],96,{});
 for(let i=0;i<5;i++){M.poe().em([0,i*.24,-1.2]);M.usa(2,0).caixa(W+5-i*.8,.24,7-i*1.15);M.tira()}
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2;if(Math.cos(a)>.55)continue;M.poe().em(noA(a,10.5,0),[0,a,0]);M.usa(2,0).caixa(1.3,1.25,.6,.95);M.tira()}
 M.poe().em([0,1.2,-1.5]);
 // moldura do portao
 M.usa(2,0).moldura(W,H,1.25,1.3,22);M.usa(5,0).moldura(W+.9,H+.45,.16,1.42,22);M.moldura(W-.0,H,.14,1.42,22);
 for(const s of[-1,1]){M.poe().em([s*(r+2.2),0,.2]);M.usa(1,0).torno([[1.25,0],[1.25,11.4]],28,{rep:6,liso:1});M.usa(2,0).torno([[1.55,0],[1.55,.5],[1.3,.7]],28,{rep:9});M.torno([[1.25,11.2],[1.75,11.8],[1.75,12.4],[1.2,12.4]],28,{rep:9});for(let i=0;i<9;i++){const a=i/9*Math.PI*2;M.poe().em(noA(a,1.55,12.4),[0,a,0]);M.caixa(.6,.55,.3,.95);M.tira()}
  M.usa(13,0).torno([[1.35,12.4],[.8,14.2],[.3,16],[.02,17.4]],28,{rep:8,liso:1});M.usa(6,0).em([0,17.2,0]).cristal(.22,.9,.5);M.tira();
  for(const y of[2.2,6]){M.poe().em([s*(r+2.2),y,1.42]);M.usa(3,0).arco(.62,1.9,.05);M.usa(2,0).moldura(.62,1.9,.14,.22);M.tira()}
  M.poe().em([s*(r+.62),.2,1.5]);M.usa(5,0).torno([[.5,0],[.3,.3],[.22,1.6],[.62,2.1],[.56,2.25],[0,2.1]],16,{rep:6});M.usa(8,1).em([0,2.1,0]).cristal(.34,1.15,.4);M.tira()}
 // ameias e diamante no alto do arco
 for(const[x,w,h]of[[0,2.0,2.0],[-2.1,1.1,1.2],[2.1,1.1,1.2]]){M.poe().em([x,H+.75-Math.abs(x)*.28,.35]);M.usa(2,0).caixa(w,h,1.3,1.06);for(const q of[-1,0,1]){M.poe().em([q*w*.4,h,0]);M.caixa(w*.24,.34,1.3);M.tira()}M.usa(3,0);M.poe().em([0,h*.2,.70]);M.arco(w*.28,h*.55,.02);M.tira();M.tira()}
 M.poe().em([0,H-.35,1.55]);M.usa(5,0).cristal(.72,1.9,.5,4);M.usa(6,0).em([0,.12,.12]).cristal(.58,1.65,.5,6);M.tira();
 // o que ha do outro lado
 M.usa(4,0).quad([-r-.1,0,-.6],[r+.1,0,-.6],[r+.1,H+.1,-.6],[-r-.1,H+.1,-.6],[[0,1],[1,1],[1,0],[0,0]]);
 M.tira();
 // folhas do portao: obj 1 (esquerda) e 2 (direita), dobradica na origem
 for(const s of[-1,1]){const N=18,hx=x=>b+Math.sqrt(Math.max(0,r*r-x*x));M.usa(9,0,s<0?1:2);const u=(x,y)=>[(x+r)/W,y/H];for(let i=0;i<N;i++){const f=q=>s*r*(1-q),x0=f(i/N),x1=f((i+1)/N),L=s*r,p=(x,y,z)=>[x-L,y,z],h0=hx(x0),h1_=hx(x1);const q=(a,b,c,d,U)=>M.quad(a,b,c,d,U);q(p(x0,0,.45),p(x1,0,.45),p(x1,h1_,.45),p(x0,h0,.45),[u(x0,0),u(x1,0),u(x1,h1_),u(x0,h0)]);q(p(x1,0,0),p(x0,0,0),p(x0,h0,0),p(x1,h1_,0),[u(x1,0),u(x0,0),u(x0,h0),u(x1,h1_)])}
  M.quad([-s*r,0,.45],[-s*r,0,0],[-s*r,H,0],[-s*r,H,.45],[[.5,0],[.5,0],[.5,1],[.5,1]]);
  M.usa(5,0,s<0?1:2);for(const y of[1.05,3.92,6.72]){M.poe().em([-s*r*.52,y,.45]);M.caixa(r*.92,.34,.16);M.tira();for(let i=0;i<5;i++){M.poe().em([-s*r*(.15+i*.18),y+.17,.61],[Math.PI/2,0,0]);M.torno([[.12,0],[.10,.07],[0,.11]],8);M.tira()}}}
 // selos: obj 3,4,5. correntes de cada um presas na moldura (caem com ele)
 for(let k=0;k<3;k++){M.poe().em([0,0,0],[Math.PI/2,0,0]);M.usa(5,3+k,3+k).torno([[0,.30],[.78,.30],[.86,.24],[1.02,.30],[1.12,.16],[1.12,-.05],[0,-.05]],40,{rep:16});M.usa(10,3+k,3+k).torno([[.42,.32],[.74,.32]],40,{rep:1});M.tira();M.usa(6,3+k,3+k).poe().em([0,-.62,.30]).cristal(.36,1.24,.5,6);M.tira();for(let i=0;i<8;i++){M.poe().em([0,0,.12],[0,0,i/8*Math.PI*2]).em([0,1.08,0]);M.usa(5,3+k,3+k).cristal(.11,i%2?.34:.62,.1,4);M.tira()}
  for(const s of[-1,1]){const n=11;for(let i=0;i<n;i++){M.poe().em([s*(1.15+i*.235),(k-1)*-.02+i*.07*(k==2?-1:k==0?1:.3)*1.2,.12],[i%2?Math.PI/2:0,0,s*(k==2?-.32:k==0?.32:.1)]);M.usa(11,3+k,3+k).tubo(Array.from({length:12},(_,j)=>{const a=j/12*Math.PI*2;return[Math.cos(a)*.20,S(a)*.115,0]}),.048,6,1);M.tira()}}}
 for(let i=0;i<14;i++){const q=.6+M.rnd()*1.2;M.usa(7,1,6+i).pedra(q,[1,1.4,1],.4,1);if(i%3==0){M.poe().em([0,q*.8,0],[.3,0,.2]);M.usa(6,1,6+i).cristal(.18,.9,.4);M.tira()}}},
objs(t,q){const p=q.ex[0][1],o=[],e=p*p*(3-2*p),H=i=>{const s=Math.sin(i*127.1+3)*43758.5;return s-Math.floor(s)};for(const s of[-1,1])o.push(m4.trs([s*3.3,1.2,-1.5],[0,s*-e*1.92,0]));
 for(let k=0;k<3;k++){const z=q.est[k][0],h=q.est[k][1],tr=h*Math.sin(t*70+k)*.10;o.push(m4.trs([tr+(z?z*(k-1)*2:0),1.2+PSELO[k]+tr*.5-z*z*26,-.92+z*3.4],[z*4,z*2*(k-1),(1-z)*Math.sin(t*.7+k)*.05+z*5],1+h*.12))}
 for(let i=0;i<14;i++){const a=H(i)*6.283,r=15+H(i+40)*16;o.push(m4.trs([Math.sin(a)*r,-3+18*H(i+9)+Math.sin(t*.4+i)*.4,-Math.abs(Math.cos(a)*r)-4],[t*.05+i,t*.07+i*2,0]))}return o},
wgsl:PREMIO_FX+ceuDe(TORRE,"fn alt()","fn semSombra")+ceuDe(TORRE,"fn hor()","fn nevoa(").replace("(.4+a);c+=","(.4+a)*.55;c+=").replace("vec3f(1.25,1.45,2.15)","vec3f(.62,.76,1.35)").replace("*(.35+1.15*mu)*li*1.25","*(.20+.75*mu)*li")+/*wgsl*/`
fn semSombra(m:u32)->bool{return (m==4u)||(m==8u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{return w;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-22.,0.)*.007)));}
const AMB=vec3f(1.,.62,.24);const AZC=vec3f(.22,.42,1.);const ROSA=vec3f(1.,.09,.20);const LUZ=vec3f(1.,.80,.52);
fn porta()->f32{return U.ex[0].y;}fn carga()->f32{return U.ex[1].x;}
fn banho(p:vec3f,n:vec3f)->vec3f{let O=vec3f(0.,6.,-1.6);let l=O-p;let d=length(l);let ab=porta();return mix(AZC,LUZ,.75)*(sat(dot(n,l/d)*.7+.3)*ab*sm(-2.6,-.4,p.z)*17./(8.+d*d)+carga()*.25*ga(p.x,2.4)*sat(n.z)*step(p.z,.2));}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let ba=banho(s.p,n);
 if(m==1u){let b=tijolo(vec2f(s.uv.x*1.35,s.p.y),vec2f(1.,.5));let g=nz(vec2f(s.uv.x*.23,s.p.y*.11));var o=mt(mix(vec3f(.15,.155,.24),vec3f(.30,.31,.42),b.z*.7+(g.r-.5)*.6)*mix(.34,1.,b.w),relevo(n,b.xy*.4+grao(vec2f(s.uv.x*.4,s.p.y*.2),2.)*.5),.85);o.luz=o.cor*ba;return o;}
 if(m==2u){let g=nz(s.p.xz*.17+s.p.y*.13);let up=step(.6,n.y);let b=tijolo(select(vec2f(s.uv.x+.13*s.uv.y,s.uv.y+.21),s.p.xz+.3,up>.5),select(vec2f(1.15,1.2),vec2f(1.5,1.5),up>.5));var o=mt(mix(vec3f(.21,.215,.31),vec3f(.40,.41,.52),g.r)*(.75+.35*g.g)*mix(.5,1.,b.w),relevo(n,grao(vec2f(s.p.x+s.p.z,s.p.y+s.p.z)*.34,2.2)*.6+b.xy*.16),mix(.78,.42,up*.8));o.luz=o.cor*ba;o.oc=.75;return o;}
 if(m==3u){let q=s.uv;var o=mt(vec3f(.02),n,.1);o.luz=mix(AZC,LUZ,porta()*.6+.35)*(.75+.2*sin(t*1.3+s.p.y))*mix(.6,1.2,1.-q.y);return o;}
 if(m==4u){ // o outro lado: tunel de estrelas e luz
  let u=(s.uv-vec2f(.5,.52))*vec2f(1.25,2.);let e=(s.p-U.cam.xyz)/max(-(s.p.z-U.cam.z),.1);var c=vec3f(0.);let q=u+e.xy*.35;let r=length(q)+1e-3;let a=atan2(q.y,q.x);let z=.32/r+t*.45;let w=nz(vec2f(a/TAU*3.+z*.07,z*.16)).r;let w2=nz(vec2f(a/TAU*5.-z*.05,z*.31)).g;c+=mix(AZC*.9,vec3f(.75,.45,1.),w)*pow(w*.55+w2*.55,2.2)*2.2*sm(.02,.5,r);c+=LUZ*(exp(-r*3.)*1.1+exp(-r*9.)*2.6);let st=pow(nz(vec2f(a/TAU*22.,z*.9)).b,16.)*sm(.1,.6,r);c+=vec3f(1.)*st*20.;var o=mt(vec3f(0.),n,1.);o.luz=c*(.42+U.ex[1].y*.30);o.oc=0.;return o;}
 if(m==5u){var o=mt(mix(vec3f(.66,.42,.15),vec3f(.90,.66,.30),nz(s.lo.xy*.5+s.lo.z).r),relevo(n,grao(s.uv*.7+s.lo.xy*.1,1.2)),.30);o.met=1.;o.luz=o.cor*(ba+.04);if(k>=3u){o.luz+=o.cor*ROSA*U.est[k-3u].y*1.5;}return o;}
 if(m==6u){let se=(k>=3u);let co=select(AZC,ROSA,se);let fr=pow(1.-abs(dot(n,v)),2.);var o=mt(co*.2,n,.06);let g=nz(s.lo.xy*.3+t*.03).r;var f=1.;if(se){f=1.+U.est[k-3u].y*3.;}o.luz=co*(.4+1.8*fr+g)*(1.1+.35*sin(t*2.6+f32(k)))*f+vec3f(1.)*pow(sat(dot(n,normalize(v+vec3f(-.4,.7,.2)))),24.)*2.;return o;}
 if(m==7u){let g=nz(s.p.xz*.09+s.p.y*.05);var o=mt(mix(vec3f(.10,.10,.17),vec3f(.24,.23,.33),g.g),relevo(n,grao(s.p.xy*.2+s.p.z*.13,3.)*.8),.9);return o;}
 if(m==8u){var o=mt(vec3f(.02),n,.5);if(k==1u){o.luz=mix(AZC,LUZ,.6)*(3.6+1.2*nz(vec2f(t*.8,s.p.x)).r);}else{o.luz=mix(AZC,LUZ,porta())*(.8+.5*sin(atan2(s.p.x,s.p.z)*6.-t*2.))*(.7+carga()*2.+porta()*2.);}return o;}
 if(m==10u){var o=mt(vec3f(.03,.01,.015),n,.4);let r=length(s.p.xy-vec2f(0.,s.p.y));o.luz=ROSA*(.35+.3*sin(t*3.+f32(k)))*(1.+U.est[k-3u].y*4.);return o;}
 if(m==11u){var o=mt(mix(vec3f(.12,.12,.16),vec3f(.36,.35,.42),nz(s.lo.xy*.6).r),n,.40);o.met=.9;o.luz=ROSA*(.03+U.est[k-3u].y*.6);return o;}
 if(m==13u){let q=vec2f(s.uv.x*2.4,s.uv.y*2.2);let b=tijolo(q,vec2f(1.));let f=fract(q.y);var o=mt(mix(vec3f(.045,.065,.18),vec3f(.09,.13,.31),b.z)*(.55+.6*f)*mix(.4,1.,b.w),relevo(n,vec2f(b.x*.5,-.35)),.55);return o;}
 // folha do portao: aço azul com relevo dourado
 let u=s.uv;let q=vec2f((u.x-.5)*6.6,u.y*10.4);let ax=abs(q.x);var d=9.;for(var i=0;i<3;i++){let c=vec2f(0.,array<f32,3>(2.5,5.35,8.1)[i]);let r=length(q-c);d=min(d,min(abs(r-1.32)-.035,abs(r-1.55)-.018));let a=atan2(q.x,q.y-c.y);d=min(d,max(abs(fract(a/TAU*16.+.5)-.5)*r*.39-.028,abs(r-1.43)-.10));}
 let bt=10.4-3.3;let ar=select(3.3-ax,3.3-length(vec2f(ax,q.y-bt)),q.y>bt);d=min(d,min(abs(ar-.28)-.05,abs(ar-.46)-.018));d=min(d,max(abs(ax-.16)-.035,-1.));let di=abs(fract((q.x+q.y)*.55)-.5);let dj=abs(fract((q.x-q.y)*.55)-.5);let gr=max(sm(.05,.02,di),sm(.05,.02,dj))*step(.55,ar);
 let g=nz(q*.12);let ou=sm(.012,-.012,d);let b=1.-ou;var cor=mix(vec3f(.050,.062,.135),vec3f(.115,.135,.25),g.r*.8+gr*.35)*(.75+.5*g.g);cor=mix(cor,vec3f(.88,.62,.26),ou);let e=.02;var o=mt(cor,relevo(n,grao(q*.2,2.)*b*.7),mix(.48,.26,ou));o.met=mix(.75,1.,ou);
 let fr=exp(-ax*(3.4-1.8*carga()));let pu=.75+.25*sin(t*5.);let vz=pow(sat(1.-abs(nz(q*.05+.2).a-.5)*10.),3.);o.luz=o.cor*ba+mix(AZC,LUZ,.7)*(fr*carga()*1.7*pu+vz*carga()*carga()*1.5*exp(-ax*.7)+ou*carga()*.45*pu)*(1.-porta());return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;
 if(i<400u){return festa(i,t,O,U.ex[1].y,mix(AZC,LUZ,.62),U.ex[3].w,1.);}
 if(i<460u){let g=TAU*a.x+t*.008;let r=17.+18.*b.x;p.o=vec3f(sin(g)*r,-7.+4.*a.z,cos(g)*r-6.);p.r=vec2f(7.+5.*b.y,3.4+2.*b.y);p.a=b.z-.5;p.t=0.;p.c=hor();p.s=n;p.f=.45;return p;}
 if(i<640u){let L=5.+5.*a.z;let q=fract(t/L+a.x);p.o=vec3f((b.x-.5)*22.,-1.+13.*q,(b.y-.4)*12.);p.r=vec2f(.02+.035*b.z*b.z);p.t=1.;p.c=mix(AZC*1.8+.3,LUZ*1.8,step(.55,a.y));p.f=sin(q*PI);return p;}
 if(i<642u){p.o=vec3f(select(-3.92,3.92,i==641u),4.1,.1);p.r=vec2f(2.6);p.t=2.;p.c=mix(AZC,LUZ,.6);p.f=.65+.05*sin(t*12.+n);return p;}
 // selo quebrando: ex[2] = selo, tempo
 let q=U.ex[2].y;if((q<=0.)||(q>2.6)){return p;}let y=array<f32,3>(2.5,5.35,8.1)[u32(U.ex[2].x+.5)]+1.2;let T=q-.05*a.x;if(T<0.){return p;}let C=vec3f(0.,y,-.4);
 if(i<760u){let g=TAU*a.y;let v=vec3f(cos(g),sin(g)+.2,.3+1.1*b.z)*(2.+11.*b.x);let k=(1.-exp(-T*1.8))/1.8;p.o=C+v*k+vec3f(0.,-2.4*T*T,0.);p.e=v*exp(-T*1.8)+vec3f(0.,-4.8*T,0.);p.r=vec2f(.03+.03*b.y,.12+.35*a.z*exp(-T));p.t=1.;p.c=mix(ROSA*2.6,LUZ*2.6,step(.5,a.z));p.f=sm(2.2,.4,T);return p;}
 if(i<880u){let g=TAU*a.y;let v=vec3f(cos(g),sin(g)+.4,.5+1.2*b.z)*(2.+6.*b.x);let k=(1.-exp(-T*1.3))/1.3;p.o=C+v*k+vec3f(0.,-3.6*T*T,0.);let z=.07+.26*b.y*b.y;p.r=vec2f(z*max(abs(cos(T*(4.+6.*a.x)+n)),.12),z*1.3);p.a=n+T*(a.z-.5)*9.;p.t=5.;p.s=n;p.c=mix(ROSA,vec3f(1.),.3);p.f=sm(2.5,1.4,T);return p;}
 if(i==880u){p.o=C;p.r=vec2f(1.+9.*(1.-exp(-q*3.)));p.t=4.;p.c=ROSA*1.6;p.f=exp(-q*3.4)*1.4;return p;}
 if(i==881u){p.o=C;p.r=vec2f(7.);p.t=2.;p.c=ROSA+.3;p.f=exp(-q*5.)*2.;return p;}
 return p;}
fn desenha(s:Q)->vec4f{if(s.t.x>.5){return desenhaFesta(s);}let r=length(s.u);let d=distance(s.p,U.cam.xyz);let n=fb(s.u*.20+vec2f(s.t.y*.37,U.cam.w*.004+s.t.y*.11));let m=sm(1.,.25,r+(.5-n)*.85)*sm(4.,12.,d)*s.c.a;return vec4f(mix(zen(),s.c.rgb*1.2,sat(.35+n*.9+s.u.y*.25))*m,m);}
`};
/* ---------- BOSS RUSH: a máscara recebe as 5 gemas dos chefes, acorda e explode ---------- */
const MASY=5.2,ENC=[[-1.75,7.55,.75],[-.92,8.05,1.15],[0,8.45,1.5],[.92,8.05,1.15],[1.75,7.55,.75]];
const MASCARA={sol:[-.40,.60,.70],raioSombra:14,n:900,nobj:16,
malha(M){const S=Math.sin,noA=(a,r,y)=>[S(a)*r,y,Math.cos(a)*r];
 M.usa(2,0).torno([[0,0],[8.6,0],[8.9,-.3],[8.8,-1],[7.4,-1.8],[5.5,-3.8],[3,-7],[.1,-10]],64,{rep:60,def:(p,a)=>p[1]<-.8?[p[0]*(1+S(a*7)*.09),p[1]+S(a*11)*.4,p[2]*(1+S(a*5)*.09)]:p});
 M.usa(5,0).torno([[3.4,0],[3.4,.4],[3.0,.4],[3.0,.8],[2.5,.8],[2.2,1.0],[0,1.0]],8,{rep:16});
 for(let i=0;i<18;i++){const a=M.rnd()*6.28;if(Math.cos(a)>.4)continue;M.poe().em(noA(a,8.2,-.1),[M.rnd(),M.rnd()*6,0]);M.usa(1,0).pedra(.5+M.rnd()*1.0,[1,1.6,1],.35,1);M.tira()}
 for(const s of[-1,1])for(let i=0;i<7;i++){M.poe().em([s*(5.2+M.rnd()*2),0,-3+M.rnd()*3],[M.rnd()*.4-.2,0,-s*M.rnd()*.5]);M.usa(8,0).cristal(.25+M.rnd()*.3,1.4+M.rnd()*2.4,.3,5);M.tira()}
 for(const a of[-1.15,-.62,.62,1.15]){M.poe().em(noA(a,7.2,0));M.usa(6,0).torno([[.4,0],[.2,.4],[.16,1.9],[.55,2.35],[.5,2.5],[0,2.4]],10,{rep:5});M.usa(10,0).em([0,2.4,0]).cristal(.28,.95,.4);M.tira()}
 // correntes que seguram a mascara (obj 0, somem na explosao)
 for(const[x,y,z]of[[-8,12.5,-5],[8,12.5,-5],[-6.6,.3,-1],[6.6,.3,-1]]){const A=[Math.sign(x)*2.1,y>5?6.9:4.0,-.3],n=22;for(let i=0;i<n;i++){const q=i/(n-1),p=v3.m(A,[x,y,z],q);p[1]-=S(q*Math.PI)*.7;const d=v3.s([x,y,z],A),yaw=-Math.atan2(d[2],d[0]),pit=Math.atan2(d[1],Math.hypot(d[0],d[2]));M.poe().em(p,[0,yaw,0]).em([0,0,0],[0,0,pit]).em([0,0,0],[i%2?Math.PI/2:0,0,0]);M.usa(11,0).tubo(Array.from({length:12},(_,j)=>{const a=j/12*Math.PI*2;return[Math.cos(a)*.27,S(a)*.155,0]}),.065,6,1);M.tira()}}
 // a mascara: facetas (cada uma vira caco)
 const V={A:[0,2.45,1.0],B:[1.55,2.15,.45],C:[2.15,.95,-.15],D:[1.65,-.75,.0],E:[.85,-2.05,.35],F:[0,-2.95,.85],G:[0,1.05,1.45],H:[0,-.45,2.0],I:[.36,1.02,1.28],J:[1.62,1.55,.62],K:[.52,.42,1.15],L:[1.55,.72,.52],N:[0,-.95,1.5],m:[1.0,-.25,1.12],O:[.88,-1.12,.95],P:[0,-1.72,1.2]};
 const Ts=["AIB","IJB","BJC","JLC","AGI","GHK","GKI","KHm","KmL","LmD","LDC","mOD","DOE","HNm","mNO","OPE","PFE"];const poe=(T,mat,sub)=>{for(const s of[-1,1]){const P=T.map(p=>[p[0]*s,p[1],p[2]]);const go=(a,b,c,n)=>{if(n==0){const u=[M.rnd(),M.rnd()];M.tri(a,b,c,u,u,u);return}const ab=v3.m(a,b,.5),bc=v3.m(b,c,.5),ca=v3.m(c,a,.5),j=p=>p;go(a,j(ab),j(ca),n-1);go(j(ab),b,j(bc),n-1);go(j(ca),j(bc),c,n-1);go(j(ab),j(bc),j(ca),n-1)};go(P[0],P[1],P[2],sub)}};
 M.poe().em([0,MASY,0]);M.usa(3,1,1);for(const T of Ts)poe([...T].map(c=>V[c]),3,1);
 for(const e of["ABC","ACD","ADE","AEF"])poe([...e].map(c=>[V[c][0]*.96,V[c][1]*.97,V[c][2]*-.25-.75]),3,1);
 for(const[a,b]of["AB","BC","CD","DE","EF"].map(x=>[V[x[0]],V[x[1]]])){const k=p=>[p[0]*.96,p[1]*.97,p[2]*-.25-.75];poe([a,b,k(b)],3,0);poe([a,k(b),k(a)],3,0)}
 M.usa(4,1,1);{const r=p=>[p[0],p[1],p[2]-.10];poe([r(V.I),r(V.J),r(V.L)],4,0);poe([r(V.I),r(V.L),r(V.K)],4,0)}M.usa(4,2,1);{const r=p=>[p[0]*.98,p[1],p[2]-.14];poe([r(V.N),r(V.O),r(V.P)],4,0)}
 M.usa(9,1,1);for(const s of[-1,1]){for(const[x,y,z,h,u]of[[.22,-1.0,1.42,.55,-1],[.55,-1.05,1.20,.36,-1],[.34,-1.66,1.12,.42,1]]){M.poe().em([s*x,y,z],[u<0?Math.PI:0,0,0]);M.torno([[.10,0],[.06,h*.5],[.005,h]],7);M.tira()}
  const P=[];for(let j=0;j<=20;j++){const q=j/20;P.push([s*(1.55+2.35*S(q*2.25)),1.55+q*q*5.0+.5*q,-.1+1.5*q*q])}M.tubo(P,q=>.52*Math.pow(1-q,.75)+.02,14);const P2=[];for(let j=0;j<=12;j++){const q=j/12;P2.push([s*(1.75+1.5*S(q*1.9)),-.55-q*q*.9+.2*q,.1+1.7*q])}M.tubo(P2,q=>.26*(1-q)+.02,9)}
 // coroa com 5 encaixes
 M.usa(7,1,1);const cr=i=>{const q=i/8*2-1;return[q*2.0,2.0-Math.abs(q)*.42+(i%2?1.0:0)+(i==4?.5:0),1.25-q*q*1.15]};for(let i=0;i<8;i++){const a=cr(i),b=cr(i+1),A=[a[0]*.94,1.85-Math.abs(a[0]/2)*.55,a[2]-.02],B=[b[0]*.94,1.85-Math.abs(b[0]/2)*.55,b[2]-.02];M.quad(A,B,b,a);const k=p=>[p[0]*.94,p[1],p[2]-.2];M.quad(k(B),k(A),k(a),k(b));M.quad(a,b,k(b),k(a))}
 ENC.forEach(p=>{M.poe().em([p[0],p[1]-MASY-.02,p[2]-.02],[Math.PI/2,p[0]*0,0]);M.torno([[.40,-.1],[.44,.08],[.34,.14],[.30,.02],[0,0]],14,{rep:4});M.tira()});
 M.tira();
 // gemas: obj 2..6
 for(let k=0;k<5;k++)M.usa(8,2+k,2+k).cristal(.34,.95,.5,6);
 for(let i=0;i<8;i++)M.usa(1,1,7+i).pedra(.7+M.rnd()*1.3,[1,1.4,1],.4,1)},
objs(t,q){const c=q.ex[1][0],x=q.ex[0][1],H=i=>{const s=Math.sin(i*91.7+3)*43758.5;return s-Math.floor(s)},tr=c*c*.10+q.ex[0][3]*.18,o=[];const mv=[Math.sin(t*83)*tr,Math.sin(t*1.2)*.12*(1-c)+Math.cos(t*71)*tr,0];o.push(m4.trs(mv,[Math.sin(t*61)*tr*.12-.05+.05*c,Math.sin(t*.5)*.10*(1-c),0]));
 for(let k=0;k<5;k++){const e=q.est[k][0],a=t*.55+k/5*Math.PI*2,A=[Math.sin(a)*5.0,4.8+Math.sin(t*1.3+k*2)*.6+Math.cos(a)*.6,Math.cos(a)*2.6+1.2],B=v3.a(ENC[k],mv),p=v3.m(A,B,e);p[2]+=Math.sin(e*Math.PI)*3.2;p[1]+=Math.sin(e*Math.PI)*1.0;p[1]-=.47*(1-e*.32);o.push(m4.trs(x>0?[p[0],p[1]-300*(x>0?1:0),p[2]]:p,[e*0,t*(1.2+(1-e)*1.4)*(1-e),(1-e)*.25*Math.sin(t+k)],1-.32*e))}
 for(let i=0;i<8;i++)o.push(m4.trs([-26+52*H(i),-4+18*H(i+30),-12-12*H(i+60)],[t*.05+i,t*.06+i*2,0]));return o},
wgsl:PREMIO_FX+"const ROSA=vec3f(1.,.13,.34);const OURO=vec3f(1.,.60,.20);\n"+ceuDe(BOSSM,"fn cb(","fn est(")+ceuDe(BOSSM,"fn hor()","fn nevoa(").replace("vec3f(.075,.008,.030)","vec3f(.040,.004,.018)").replace("vec3f(1.75,1.15,1.45)*1.15","vec3f(1.4,.95,1.2)")+/*wgsl*/`
fn boom()->f32{return U.ex[0].z;}fn carga()->f32{return U.ex[1].x;}
fn semSombra(m:u32)->bool{return (m==10u)||(m==4u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{let m=id&255u;let k=(id>>8u)&255u;var p=w;let T=boom();if(T>0.){let C=vec3f(0.,5.2,-.3);if((m==3u)||(m==4u)||(m==7u)||((m==9u)&&(k==1u))){let q=(p.xyz-C);let e=(1.-exp(-T*1.5))/1.5;let s=vec3f(h1(uv.x*91.+3.),h1(uv.y*83.+7.),h1((uv.x+uv.y)*57.))-.5;let tw=1.+T*.0;let sh=max(1.-T*.42,0.);p=vec4f(C+q*sh+normalize(q+vec3f(0.,.3,.8)+s*1.2)*e*(9.+16.*abs(s.x))+vec3f(0.,-2.6*T*T,0.),1.);if(T>2.3){p=vec4f(0.,-300.,0.,1.);}}if(m==11u){p.y-=T*T*16.;}}return p;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-20.,0.)*.007)));}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let ca=carga();let fe=U.ex[1].y;let O=vec3f(0.,5.4,.6);let l=O-s.p;let d=length(l);let ba=(ROSA*ca*.9+mix(ROSA,OURO,.75)*fe*3.4)*sat(dot(n,l/d)*.7+.3)*22./(6.+d*d);let pu=.7+.3*sin(t*(3.+6.*ca));
 if(m==1u){let g=nz(s.p.xz*.09+s.p.y*.06);var o=mt(mix(vec3f(.055,.045,.065),vec3f(.16,.13,.17),g.g),relevo(n,grao(s.p.xy*.21+s.p.z*.14,3.2)*.9),.9);let ve=pow(sat(1.-abs(nz(s.p.xz*.13+s.p.y*.08).a-.5)*9.),3.);o.luz=ROSA*ve*(.1+ca)+o.cor*ba;return o;}
 if(m==2u){let q=s.p.xz;let r=length(q);let g=nz(q*.12);let up=step(.6,n.y);let b=tijolo(vec2f(atan2(q.x,q.y)/TAU*floor(r/.95+1.)*6.,r/.95),vec2f(1.));var o=mt(mix(vec3f(.065,.055,.080),vec3f(.165,.140,.180),g.r*.7+b.z*.3)*mix(1.,mix(.45,1.,b.w),up),relevo(n,grao(q*.35+s.p.y*.2,2.)),mix(.85,.45,up));let a=atan2(q.x,q.y);var u=ga(r-7.6,.05)+ga(r-7.0,.03)+ga(r-4.2,.04)+step(.22,abs(fract(a/TAU*48.+t*.03)-.5))*ga(r-7.3,.12)*.8;let se=u32(floor(fract(a/TAU+.6)*5.));let on=U.est[se].x;o.luz=(mix(ROSA*.25,cb(se)*1.7,on)*u*(.5+ca*1.3)*pu+vec3f(1.,.4,.5)*exp(-abs(r-(U.ex[2].y)*14.)*1.5)*exp(-U.ex[2].y*3.)*step(.001,U.ex[2].y))*up+o.cor*ba;return o;}
 if(m==3u){let g=nz(s.uv*.7);let q=s.lo-vec3f(0.,5.2,0.);var o=mt(mix(vec3f(.115,.060,.085),vec3f(.265,.150,.195),s.uv.x)*(.8+.4*nz(q.xy*.35).r),relevo(n,grao(q.xy*.45,1.6)*.8),.42);o.met=.55;let w=nz(q.xy*.085+.31);let ve=pow(sat(1.-abs(w.a-.5)*(13.-6.*ca)),3.);let w2=pow(sat(1.-abs(nz(q.xy*.21+.7).a-.5)*12.),3.);let co=mix(ROSA,OURO,ca*ca*.75);o.luz=co*(ve*(.06+3.2*ca*ca)+w2*2.4*ca*ca*ca)*pu+o.cor*ROSA*.10+co*step(.001,boom())*exp(-boom()*2.)*2.5+vec3f(1.,.5,.4)*U.ex[0].w*.35;return o;}
 if(m==4u){var o=mt(vec3f(.01),n,.3);let on=.10+ca*1.0;o.luz=select(mix(OURO,vec3f(1.,.85,.5),ca)*(on*5.*pu+U.ex[0].w*5.),ROSA*(.05+1.6*ca*ca),k==2u);return o;}
 if(m==5u){let b=tijolo(vec2f(s.uv.x,s.uv.y),vec2f(1.,.6));var o=mt(mix(vec3f(.08,.066,.09),vec3f(.20,.17,.21),nz(s.p.xy*.3).r),relevo(n,grao(s.uv*.4,2.2)+b.xy*.2),.7);o.luz=o.cor*ba;return o;}
 if(m==6u){var o=mt(mix(vec3f(.14,.13,.17),vec3f(.34,.32,.40),nz(s.p.xy*.42).g),n,.4);o.met=.85;return o;}
 if(m==7u){var o=mt(mix(vec3f(.70,.42,.12),vec3f(.95,.68,.28),nz(s.lo.xy*.6).r),relevo(n,grao(s.lo.xy*.6,1.2)),.26);o.met=1.;o.luz=o.cor*(ROSA*ca*.4+OURO*.05);return o;}
 if(m==8u){let ge=(k>=2u);let co=select(ROSA,cb(k-2u),ge);let fr=pow(1.-abs(dot(n,v)),2.);var o=mt(co*.2,n,.06);let g=nz(s.lo.xy*.35+t*.03).r;var f=.45+ca*.9;if(ge){f=1.25+U.est[k-2u].y*4.;}o.luz=co*(.35+1.7*fr+g)*f+vec3f(1.)*pow(sat(dot(n,normalize(v+vec3f(-.4,.7,.2)))),24.)*1.8;return o;}
 if(m==9u){let g=nz(vec2f(s.uv.x*.6,s.uv.y*.13));let sg=.5+.5*sin(s.uv.y*11.+g.r*5.);var o=mt(mix(vec3f(.28,.22,.19),vec3f(.68,.60,.49),g.r)*(.66+.34*sg),n,.46);o.cor*=mix(.35,1.,sat(s.uv.y*.35));o.luz=o.cor*ROSA*ca*.7*sat(1.6-s.uv.y*.22);return o;}
 if(m==10u){var o=mt(vec3f(.01),n,.5);o.luz=mix(ROSA,OURO,.45)*(3.2+1.4*sin(t*11.+s.p.x*9.)+ca*3.);return o;}
 var o=mt(mix(vec3f(.10,.09,.12),vec3f(.32,.29,.35),nz(s.p.xy*.6).r),n,.42);o.met=.9;o.luz=ROSA*(.03+ca*.5*nz(s.p.xy*.4).g);return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;
 if(i<400u){return festa(i,t,O,U.ex[1].y,mix(ROSA,OURO,.62),U.ex[3].w,1.);}
 if(i<560u){let L=6.+6.*a.z;let q=fract(t/L+a.x);p.o=vec3f(-15.+30.*b.x+sin(t*.5+n),-3.+16.*q,-9.+16.*b.y);let z=.022+.05*b.z*b.z;p.r=vec2f(z,z*(1.+.8*a.y));p.t=1.;p.c=mix(ROSA*2.4,OURO*2.2,step(.6,a.y));p.f=sin(q*PI);return p;}
 if(i<564u){let an=array<f32,4>(-1.15,-.62,.62,1.15)[i-560u];p.o=vec3f(sin(an)*7.2,3.,cos(an)*7.2);p.r=vec2f(1.9);p.t=2.;p.c=mix(ROSA,OURO,.5);p.f=.6+.1*sin(t*13.+n*3.);return p;}
 if(i<569u){let k=i-564u;let P0=U.est[5u+k].xyz;p.o=P0;p.r=vec2f(1.35+U.est[k].y*2.5);p.t=2.;p.c=cb(k);p.f=select(0.,.75+U.est[k].y*1.5,boom()<=0.);return p;}
 // energia sugada para a mascara
 if(i<680u){let q=fract(t*(.5+.6*a.x)+a.y);let g=TAU*b.x;let r=(1.-q)*(5.+4.*b.y)+.6;p.o=vec3f(cos(g+q*1.6)*r,5.3+sin(g+q*1.6)*r*.8,.9+2.*(1.-q)*(b.z-.3));p.e=vec3f(cos(g+q*1.6),sin(g+q*1.6)*.8,0.);p.r=vec2f(.025,.10+.35*(1.-q));p.t=1.;p.c=mix(ROSA*2.2,OURO*2.2,step(.5,a.z));p.f=carga()*carga()*sin(q*PI)*select(0.,1.,boom()<=0.);return p;}
 // impacto de cada gema: ex[2] = gema, tempo
 let q=U.ex[2].y;if((q>0.)&&(q<1.6)&&(i<790u)){let k=u32(U.ex[2].x+.5);let C=array<vec3f,5>(vec3f(-1.75,7.55,1.),vec3f(-.92,8.05,1.4),vec3f(0.,8.45,1.75),vec3f(.92,8.05,1.4),vec3f(1.75,7.55,1.))[min(k,4u)];if(i==789u){p.o=C;p.r=vec2f(.5+8.*(1.-exp(-q*3.4)));p.t=4.;p.c=cb(k)*1.7;p.f=exp(-q*4.)*1.5;return p;}let g=TAU*a.y;let v=vec3f(cos(g),sin(g)+.2,.2+b.z)*(2.+10.*b.x);let kk=(1.-exp(-q*2.6))/2.6;p.o=C+v*kk+vec3f(0.,-2.2*q*q,0.);p.e=v*exp(-q*2.6)+vec3f(0.,-4.4*q,0.);p.r=vec2f(.028,.08+.32*a.z*exp(-q*2.));p.t=1.;p.c=mix(cb(k)*2.8,vec3f(1.,.9,.8)*2.6,step(.6,a.z));p.f=sm(1.5,.2,q);return p;}
 return p;}
fn desenha(s:Q)->vec4f{return desenhaFesta(s);}
`};

function qPortao(t,{selos=0,porta=0,carga=null,festa=0,est=null,burst=[0,0],pT=-1,ap=0}={}){const c=carga??selos/3*.55,e=ap;
 return{olho:[Math.sin(t*.21)*.9*(1-e),3.6+e*2.4,20.5-e*8.5-selos*.9],alvo:[0,6.2+e*.2,-1.5],fov:.80,expo:.55,foco:[0,4,0],est:est||[0,1,2].map(k=>[k<selos?1:0,0,0,0]),ex:[[1,porta,0,0],[c,festa,0,0],[...burst,0,0],[0,6.3,-.6,pT]]}}
function qMascara(t,{gemas=0,carga=null,boom=0,festa=0,est=null,burst=[0,0],pT=-1,tremor=0,ap=0}={}){const q={olho:[Math.sin(t*.23)*1.1*(1-ap),4.4+ap*.8,17.6-ap*3.6],alvo:[0,5.1,0],fov:.80,foco:[0,4,0],est:est||[0,1,2,3,4].map(k=>[k<gemas?1:0,0,0,0]),ex:[[0,boom>0?1:0,boom,tremor],[carga??gemas/5*.6,festa,0,0],[...burst,0,0],[0,5.6,.4,pT]]};
 const o=MASCARA.objs(t,q);for(let k=0;k<5;k++)q.est[5+k]=[o[1+k][12],o[1+k][13]+.45,o[1+k][14],0];return q}

/* ===== peças que as cinco cenas usam ===== */
const COMUM3=/*wgsl*/`
fn estrela(d:vec3f,k:f32)->f32{let u=vec2f(atan2(d.x,d.z)*k*2.,d.y*k*3.4);let c=floor(u);let h=h3(c.x*1.7+c.y*91.3);let f=fract(u)-.5-(h.xy-.5)*.7;return step(.80,h.z)*exp(-dot(f,f)*(260.-180.*h.x))*(.4+1.6*pow(h.y,5.))*(.7+.3*sin(U.cam.w*(1.+3.*h.x)+h.y*40.));}
fn fbd(d:vec3f,k:f32,o:vec2f)->f32{return fb((d.xz*(1.-.3*d.y)+vec2f(d.y*.5,-d.y*.25))*k+o);}
fn rocha(s:S,n:vec3f,a:vec3f,b:vec3f)->Mt{let g=nz(s.p.xz*.11+s.p.y*.07);var o=mt(mix(a,b,g.g),relevo(n,grao(s.p.xy*.21+s.p.z*.14,3.)*.8),.9);o.oc=.6+.4*sat(n.y+.4);return o;}
fn laje(s:S,n:vec3f,a:vec3f,b:vec3f,t:vec2f)->Mt{let up=step(.6,n.y);let k=tijolo(select(vec2f(s.uv.x+.13*s.uv.y,s.uv.y+.21),s.p.xz+.3,up>.5),t);let g=nz(s.p.xz*.17+s.p.y*.13);var o=mt(mix(a,b,g.r*.6+k.z*.4)*(.8+.3*g.g)*mix(.5,1.,k.w),relevo(n,grao(vec2f(s.p.x+s.p.z,s.p.y+s.p.z)*.34,2.2)*.6+k.xy*.18),mix(.8,.5,up));return o;}
fn ouro(s:S,n:vec3f)->Mt{var o=mt(mix(vec3f(.68,.42,.13),vec3f(.95,.70,.30),nz(s.lo.xy*.5+s.lo.z*.3).r),relevo(n,grao(s.lo.xy*.5+s.lo.z*.2,1.1)),.28);o.met=1.;return o;}
fn aco(s:S,n:vec3f,c:vec3f)->Mt{let g=nz(s.lo.xy*.42+s.lo.z*.3);var o=mt(c*(.6+.7*g.g),relevo(n,grao(s.lo.xy*.6+s.lo.z*.2,1.4)),.30+.22*g.r);o.met=.92;return o;}
fn gema(s:S,n:vec3f,v:vec3f,c:vec3f,f:f32)->Mt{let fr=pow(1.-abs(dot(n,v)),2.);var o=mt(c*.2,n,.06);let g=nz(s.lo.xy*.3+U.cam.w*.03).r;o.luz=c*(.35+1.7*fr+g)*f+vec3f(1.)*pow(sat(dot(n,normalize(v+vec3f(-.4,.7,.2)))),24.)*1.8*min(f,1.);return o;}
fn nuvem(s:Q,a:vec3f)->vec4f{let r=length(s.u);let d=distance(s.p,U.cam.xyz);let n=fb(s.u*.20+vec2f(s.t.y*.37,U.cam.w*.005+s.t.y*.11));let m=sm(1.,.25,r+(.5-n)*.85)*sm(4.,12.,d)*s.c.a;return vec4f(mix(a,s.c.rgb*1.2,sat(.35+n*.9+s.u.y*.25))*m,m);}
fn labareda(s:Q)->vec4f{let u=s.u;let t=U.cam.w;let k=s.t.y;let h=u.y*.5+.5;let n=nz(vec2f(u.x*.22+k*.37,u.y*.22-t*.42+k)).r*.6+nz(vec2f(u.x*.55+k*.71,u.y*.5-t*.75)).g*.5;let x=u.x+(n-.55)*1.1*h;let d=abs(x)/mix(.72,.16,h)+h*.95+(.55-n)*1.7;let m=sm(1.12,.30,d)*sm(0.,.10,h);return vec4f((s.c.rgb*m*1.1+vec3f(1.,.52,.10)*pow(m,2.2)*1.3+vec3f(1.,.85,.5)*pow(m,6.)*1.5)*s.c.a,m*s.c.a*.35);}
fn estilha(s:Q)->vec4f{return desenhaFesta(s);}
fn faisca(n:f32,q:f32,O:vec3f,F:f32,C1:vec3f,C2:vec3f)->P{var p=nada();let a=h3(n+3.);let b=h3(n+901.);let T=q-.1*a.x;if((T<=0.)||(T>2.4)){return p;}let g=TAU*a.y;let v=vec3f(cos(g),sin(g)*.8+.5,(b.z-.35)*1.4)*(1.5+F*b.x);let k=(1.-exp(-T*1.8))/1.8;p.o=O+v*k+vec3f(0.,-2.2*T*T,0.);p.e=v*exp(-T*1.8)+vec3f(0.,-4.4*T,0.);p.r=vec2f(.026+.03*b.y,.10+.34*a.z*exp(-T));p.t=1.;p.c=mix(C1,C2,step(.5,a.z))*2.5;p.f=sm(2.3,.4,T);return p;}
fn anel(q:f32,O:vec3f,R:f32,C:vec3f)->P{var p=nada();if((q<=0.)||(q>1.6)){return p;}p.o=O;p.r=vec2f(.5+R*(1.-exp(-q*2.8)));p.t=4.;p.c=C*1.6;p.f=exp(-q*3.2)*1.4;return p;}
`;
const poN=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r],ruidoJS=i=>{const s=Math.sin(i*127.1+3)*43758.5;return s-Math.floor(s)};
/* caco: triangulo dividido, com semente propria no uv, para a peça poder explodir */
const cacos=(M,a,b,c,n)=>{if(!n){const u=[M.rnd(),M.rnd()];M.tri(a,b,c,u,u,u);return}const ab=v3.m(a,b,.5),bc=v3.m(b,c,.5),ca=v3.m(c,a,.5);cacos(M,a,ab,ca,n-1);cacos(M,ab,b,bc,n-1);cacos(M,ca,bc,c,n-1);cacos(M,ab,bc,ca,n-1)};
/* quebra de verdade: triângulos irregulares, cada um com o próprio centro guardado no uv; aparecem só depois do estouro */
const estilha=(M,a,b,c,n)=>{if(n){const L=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),l=[L(a,b),L(b,c),L(c,a)],k=l.indexOf(Math.max(...l));if(k==1)[a,b,c]=[b,c,a];if(k==2)[a,b,c]=[c,a,b];const m=v3.m(a,b,.32+M.rnd()*.36);estilha(M,a,m,c,n-1);estilha(M,m,b,c,n-1);return}
 const o=[0,1,2].map(i=>Math.max(0,Math.min(255,Math.round(((a[i]+b[i]+c[i])/3+16)*8)))),u=[o[0]+256*o[1],o[2]+256*Math.floor(M.rnd()*256)];M.tri(a,b,c,u,u,u)};
const ESTIL=/*wgsl*/`
fn cenE(u:vec2f)->vec3f{let a=round(u.x);let b=round(u.y);let y=floor(a/256.);return vec3f(a-y*256.,y,b-floor(b/256.)*256.)/8.-16.;}
fn rnE(u:vec2f)->vec3f{return h3(floor(round(u.y)/256.)*1.37+fract(round(u.x)*.0137)*91.);}
fn giE(p:vec3f,k:vec3f,a:f32)->vec3f{return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
fn eixE(z:vec3f)->vec3f{return normalize(z-.5+vec3f(.01));}
fn angE(z:vec3f)->f32{return U.ex[0].z*(3.+9.*z.x)*(z.y-.5)*2.;}
fn voaE(p:vec3f,C:vec3f,O:vec3f,u:vec2f)->vec4f{let T=U.ex[0].z;if((T<=0.)||(T>2.6)){return vec4f(0.,-300.,0.,1.);}let z=rnE(u);let e=(1.-exp(-T*1.7))/1.7;let d=normalize(C-O+(z-.5)*2.6+vec3f(0.,.25,.5));return vec4f(C+giE(p-C,eixE(z),angE(z))*(.45+.65*z.y*z.y)*max(1.-T*.30,0.)+d*e*(5.+17.*z.z*z.z)+vec3f(0.,-3.4*T*T,0.),1.);}
fn norE(s:S,v:vec3f)->vec3f{let z=rnE(s.uv);let n=normalize(giE(normalize(s.n),eixE(z),angE(z)));return select(n,-n,dot(n,v)<0.);}
fn briE(s:S,g:vec3f,v:vec3f)->f32{let re=reflect(-v,g);return pow(sat(dot(re,normalize(vec3f(-.45,.62,.64)))),24.)*3.+pow(sat(dot(re,normalize(vec3f(.7,.3,.4)))),40.)*2.;}
`;
const VOA=(C,m)=>/*wgsl*/`{let T=U.ex[0].z;if((T>0.)&&(${m})){let C=${C};let q=p.xyz-C;let e=(1.-exp(-T*1.5))/1.5;let z=vec3f(h1(uv.x*91.+3.),h1(uv.y*83.+7.),h1((uv.x+uv.y)*57.))-.5;p=vec4f(C+q*max(1.-T*.42,0.)+normalize(q+vec3f(0.,.3,.8)+z*1.2)*e*(8.+15.*abs(z.x))+vec3f(0.,-2.6*T*T,0.),1.);if(T>2.3){p=vec4f(0.,-300.,0.,1.);}}}`;

/* ===== SOBREVIVÊNCIA: a espada na fogueira. cada bot vencido vira uma espada cravada em volta; a horda espera no escuro ===== */
const SNE=60,espN=k=>{const a=k*2.39996+.5,r=6.4+Math.sqrt(k)*1.75;return[Math.sin(a)*r,0,Math.cos(a)*r,a]};
const chaoS=(x,z)=>{const r=Math.hypot(x,z);return 2.4*Math.exp(-r*r/60)-.9+(Math.sin(x*.31)*Math.cos(z*.27)*.5+Math.sin(x*.11+z*.17)*.6)*Math.min(1,r/14)+Math.max(0,r-30)*.10};
const SOBRE={sol:[-.55,.50,.62],raioSombra:17,n:820,nobj:4,
malha(M){const S=Math.sin;
 const N=74,R=62;M.usa(1);for(let i=0;i<N;i++)for(let j=0;j<N;j++){const P=(a,b)=>{const u=a/N*2-1,v=b/N*2-1,x=Math.sign(u)*Math.pow(Math.abs(u),1.7)*R,z=Math.sign(v)*Math.pow(Math.abs(v),1.7)*R;return[x,chaoS(x,z),z]};const a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j);const nn=p=>{const e=.4;return v3.n([chaoS(p[0]-e,p[2])-chaoS(p[0]+e,p[2]),2*e,chaoS(p[0],p[2]-e)-chaoS(p[0],p[2]+e)])};for(const p of[a,b,c,a,c,d])M.v(p,nn(p),[p[0],p[2]])}
 const Y=chaoS(0,0);
 // espada: lamina para baixo. e = escala, tp = desenho
 const espada=(k,L,w,ob,mt,tp)=>{const h=[0,L*.10,L*.90,L],z=w*.16;M.usa(mt,k,ob);const A=[[0,-L*.12,0]];const a=[-w/2,L*.02,0],b=[w/2,L*.02,0],c=[w/2*(tp==1?.8:1.1),L,0],d=[-w/2*(tp==1?.8:1.1),L,0],f=[0,L*.02,z],g=[0,L,z],F=[0,L*.02,-z],G_=[0,L,-z],p=[0,-L*.16,0];
  M.quad(a,f,g,d);M.quad(f,b,c,g);M.quad(b,F,G_,c);M.quad(F,a,d,G_);M.tri(p,f,a);M.tri(p,b,f);M.tri(p,F,b);M.tri(p,a,F);
  M.usa(3,k,ob);M.poe().em([0,L,0]);if(tp==1)M.caixa(w*4.2,w*.34,w*.5,.92);else if(tp==2){for(const s of[-1,1]){const P=[];for(let j=0;j<=6;j++){const q=j/6;P.push([s*w*(.2+1.9*q),w*.15-S(q*1.6)*w*.5,0])}M.tubo(P,q=>w*.24*(1-q*.6),6)}}else M.caixa(w*3.2,w*.42,w*.62,1.08);
  M.usa(4,k,ob);M.em([0,w*.3,0]).torno([[w*.17,0],[w*.21,L*.10],[w*.15,L*.20]],7,{rep:3});M.usa(3,k,ob);M.em([0,L*.20,0]).torno([[0,0],[w*.32,w*.12],[w*.32,w*.4],[0,w*.55]],7);M.tira()};
 M.poe().em([0,Y+.4,0],[.04,.35,-.05]);espada(0,8.4,1.25,1,2,2);M.usa(6,0,1).em([0,8.75,.24]).cristal(.40,1.0,.5,6);M.tira();
 for(let i=0;i<22;i++){const a=i/22*6.283+M.rnd()*.2,r=2.5+M.rnd()*.8;M.poe().em(poN(a,r,chaoS(S(a)*r,Math.cos(a)*r)-.1),[M.rnd()*2,a,0]);M.usa(5).pedra(.34+M.rnd()*.4,[1,.9,1],.35,1);M.tira()}
 for(let i=0;i<13;i++){const a=i/13*6.283;M.poe().em(poN(a,1.9,Y-.1),[0,a,0]).em([0,0,0],[-.95,0,0]);M.usa(7).torno([[.20,0],[.17,2.3],[0,2.32]],7,{rep:3});M.tira()}
 for(let k=0;k<SNE;k++){const[x,,z,a]=espN(k),L=1.7+M.rnd()*1.0;M.poe().em([x,chaoS(x,z)+.02,z],[(M.rnd()-.5)*.4,M.rnd()*6.28,(M.rnd()-.5)*.4]);espada(k+1,L,.26+M.rnd()*.12,0,2,(M.rnd()*3)|0);M.tira()}
 // paliçada
 for(let i=0;i<64;i++){const a=i/64*6.283,r=22+M.rnd()*.8;if(i%16<2)continue;const x=S(a)*r,z=Math.cos(a)*r;M.poe().em([x,chaoS(x,z)-.4,z],[0,a,0]).em([0,0,0],[.35+M.rnd()*.2,0,(M.rnd()-.5)*.2]);M.usa(7).torno([[.22,0],[.20,2.6+M.rnd()],[.01,3.6+M.rnd()*.6]],6,{rep:3});M.tira()}
 // horda: vultos com olhos
 for(let i=0;i<130;i++){const a=i/130*6.283+M.rnd()*.05,r=30+M.rnd()*15,x=S(a)*r,z=Math.cos(a)*r,h=1.7+M.rnd()*1.3+(i%17==0?2.4:0);M.poe().em([x,chaoS(x,z)-.2,z],[0,a+Math.PI,0],h);M.usa(8,i%8).torno([[.42,0],[.36,.5],[.40,.78],[.20,.92]],7);M.em([0,.9,.03]).pedra(.20,[1,1.2,1],.15,0);if(i%3==0)M.em([0,-.1,0]).poe().em([.38,-.7,.1],[0,0,-.12]).caixa(.05,1.7,.05,.5).tira();M.usa(9,i%8);for(const s of[-1,1]){M.poe().em([s*.075,-.0,.19]);M.caixa(.05,.022,.02);M.tira()}M.tira()}
 for(let i=0;i<24;i++){const a=M.rnd()*6.283,r=11+M.rnd()*16,x=S(a)*r,z=Math.cos(a)*r;M.poe().em([x,chaoS(x,z)-.2,z],[M.rnd(),M.rnd()*6,0]);M.usa(5).pedra(.4+M.rnd()*1.3,[1,.9,1],.35,1);M.tira()}
 // estandarte do recorde: obj 2
 M.usa(7,0,2).torno([[.07,0],[.06,4.4],[0,4.45]],7);M.usa(10,0,2);for(let j=0;j<8;j++){const y=j=>4.3-j*.30,x=[.05,1.35];M.quad([x[0],y(j+1),0],[x[1],y(j+1),0],[x[1],y(j),0],[x[0],y(j),0],[[0,(j+1)/8],[1,(j+1)/8],[1,j/8],[0,j/8]])}},
objs(t,q){const s=q.puxa||0,r=q.rec??0,[x,,z]=espN(Math.min(SNE-1,Math.max(0,r)));return[m4.trs([Math.sin(t*61)*(q.trem||0)*.10,s*4.6,0],[0,s*2.4,Math.sin(t*53)*(q.trem||0)*.02]),m4.trs([x+1.1,chaoS(x,z)-.2,z+.4],[0,.5,.03])]},
wgsl:PREMIO_FX+COMUM3+/*wgsl*/`
const BR=vec3f(1.,.24,.04);const VER=vec3f(1.,.07,.05);const CUR=vec3f(.25,1.,.42);
fn n_()->f32{return U.ex[0].x;}fn fogo()->f32{return U.ex[0].y;}
fn semSombra(m:u32)->bool{return (m==9u)||(m==1u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{var p=w;let m=id&255u;let k=(id>>8u)&255u;if(((m==2u)||(m==3u)||(m==4u))&&(k>0u)&&((id>>16u)==0u)){let i=f32(k-1u);if(i>=n_()+.5){p=vec4f(0.,-300.,0.,1.);}if(abs(i-U.ex[2].x)<.5){let q=U.ex[2].y-.35;if(U.ex[2].y>0.){p.y+=pow(max(-q/.35,0.),1.4)*26.;}}}
 if((m==8u)||(m==9u)){let d=normalize(vec3f(p.x,0.,p.z)+1e-4);let k2=f32(k);p=vec4f(p.xyz-d*(U.ex[0].w*9.+.5*sin(U.cam.w*.7+k2*1.7))+vec3f(0.,.10*sin(U.cam.w*1.9+k2*2.3),0.),1.);}
 if(m==10u){p.z+=sin(U.cam.w*3.+uv.x*4.+uv.y*2.)*.16*uv.x;p.y-=uv.x*.1;}return p;}
fn hor()->vec3f{return mix(vec3f(.115,.024,.012),vec3f(.20,.018,.014),U.ex[0].w);}
fn zen()->vec3f{return vec3f(.008,.005,.010);}
fn corSol(p:vec3f)->vec3f{return vec3f(.52,.44,.62);}
fn ambiente(n:vec3f,p:vec3f)->vec3f{return mix(hor()*.5,zen()*2.+hor()*.5+vec3f(.010,.010,.018),n.y*.5+.5)+hor()*1.4*sat(-n.z*.6-n.x*.2);}
fn ceu(d:vec3f,rug:f32)->vec3f{let t=U.cam.w;var c=mix(hor()*1.25,zen(),pow(sat(d.y*1.7+.06),.55));if(rug>1.){return c;}let n=fbd(d,.45,vec2f(t*.003,0.));let m=fbd(d,1.1,vec2f(-t*.006,n*.3));let f=sm(.38,.75,n*.55+m*.55);c=mix(c,zen()*1.3+hor()*.30,f*.85*sm(-.02,.25,d.y));c+=BR*pow(m,3.)*sm(.8,.4,f)*.22*sm(.55,.0,d.y);c+=vec3f(1.,.8,.7)*estrela(d,27.)*(1.-f)*sm(.2,.6,d.y)*.7;
 let dh=normalize(d.xz+1e-5);let r=.03+(fb(dh*.5+.2)-.4)*.30;c=mix(c,hor()*.55+zen(),sm(r+.006,r-.004,d.y));for(var i=0;i<5;i++){let a=f32(i)*1.31+.4;let e=vec2f(sin(a),cos(a));let x=dot(dh,vec2f(e.y,-e.x));let on=step(0.,dot(dh,e));let w=nz(vec2f(x*2.+f32(i),d.y*1.1-t*.02)).r;c=mix(c,zen()*1.6+hor()*.20,on*ga(x+(w-.5)*.16*d.y*4.+d.y*.25,.035+d.y*.16)*sm(.0,.08,d.y)*sm(.75,.2,d.y)*.8);c+=BR*on*exp(-abs(x)*22.)*exp(-abs(d.y-r)*34.)*.35;}return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-22.,0.)*.017)));}
fn luzF(p:vec3f,n:vec3f)->vec3f{let O=vec3f(0.,3.6,0.);let l=O-p;let d=length(l);let ti=.86+.14*sin(U.cam.w*11.)*nz(vec2f(U.cam.w*.4,.3)).r;return BR*vec3f(1.,1.25,1.4)*(sat(dot(n,l/d)*.8+.2)*fogo()*ti*(170.+260.*U.ex[1].x)/(12.+d*d));}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let L=luzF(s.p,n);
 if(m==1u){let g=nz(s.p.xz*.05);let r=length(s.p.xz);var o=mt(mix(vec3f(.026,.020,.020),vec3f(.085,.064,.058),g.g*.7+g.b*.3),relevo(n,grao(s.p.xz*.22,3.4)+grao(s.p.xz*.06,2.)),.95);let ve=pow(sat(1.-abs(nz(s.p.xz*.045+.3).a-.5)*11.),3.);o.luz=o.cor*L+BR*ve*sm(16.,3.,r)*(.5+1.6*fogo())*(.6+.4*sin(t*1.6+r));let q=U.ex[2].y-.35;if(q>0.){let c=U.ex[2].zw;let dr=distance(s.p.xz,c);o.luz+=BR*ga(dr-q*7.,.5)*exp(-q*3.)*3.;}let cu=U.ex[1].z;if(cu>0.){o.luz+=CUR*ga(r-cu*20.,1.1)*sm(1.,.5,cu)*1.6;}return o;}
 if(m==2u){let big=k==0u;var o=aco(s,n,vec3f(.52,.50,.53));o.cor*=mix(.55,1.,sat(s.p.y*.3+.4));let g=nz(s.lo.xy*.3+s.lo.z);o.cor=mix(o.cor,vec3f(.16,.055,.035),sm(.55,.8,g.b)*select(.75,.1,big));o.luz=o.cor*L*1.5;if(big){let h=s.lo.y;let q=pow(sat(1.-(h-1.5)/(5.+3.*U.ex[1].x)),1.3);o.luz+=mix(BR,vec3f(1.,.6,.25),q)*q*(1.4+2.8*U.ex[1].x+U.ex[1].y)*fogo();let ru=ga(abs(s.lo.x),.05)*step(.35,fract(h*1.4))*sm(1.,3.,h);o.luz+=BR*ru*(.5+3.*U.ex[1].x);}else{let q=U.ex[2].y-.35;if(abs(f32(k-1u)-U.ex[2].x)<.5&&(q>0.)){o.luz+=vec3f(1.,.55,.25)*exp(-q*2.4)*3.;}}return o;}
 if(m==3u){var o=ouro(s,n);if(k>0u){o=aco(s,n,vec3f(.36,.30,.24));}o.luz=o.cor*L*1.5;return o;}
 if(m==4u){var o=mt(vec3f(.10,.045,.030)*(.6+.6*step(.5,fract(s.uv.y*6.))),n,.8);o.luz=o.cor*L;return o;}
 if(m==5u){var o=rocha(s,n,vec3f(.045,.038,.040),vec3f(.15,.125,.120));o.luz=o.cor*L;return o;}
 if(m==6u){return gema(s,n,v,VER,.8+U.ex[1].x*1.6+.2*sin(t*2.5));}
 if(m==7u){let g=nz(vec2f(s.uv.x*.9,s.uv.y*.12));var o=mt(mix(vec3f(.050,.032,.024),vec3f(.17,.105,.070),g.r),relevo(n,grao(vec2f(s.uv.x*.8,s.uv.y*.12),2.)),.92);o.luz=o.cor*L;if(length(s.p.xz)<3.){o.luz+=BR*pow(g.a,3.)*fogo()*2.6;}return o;}
 if(m==8u){var o=mt(vec3f(.016,.013,.016),n,.95);o.luz=o.cor*L*.5;return o;}
 if(m==9u){var o=mt(vec3f(0.),n,1.);let b=step(.06,fract(t*.21+f32(k)*.37));o.luz=VER*(2.6+U.ex[0].w*3.)*b;return o;}
 let q=s.uv;var o=mt(mix(vec3f(.34,.02,.02),vec3f(.50,.05,.03),nz(q*.4).r),n,.95);let c=(q-vec2f(.5,.5))*vec2f(1.,1.8);let e=max(abs(c.x)*1.5+abs(c.y)-.42,-(abs(c.x)*1.5+abs(c.y)-.26));o.cor=mix(o.cor,vec3f(.95,.62,.22),sm(.02,-.01,e));o.luz=o.cor*(L+.06);return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;let F=fogo();
 if(i<320u){return festa(i,t,O,U.ex[1].y,mix(BR,vec3f(1.,.7,.35),.55),U.ex[3].w,1.);}
 if(i<350u){let g=TAU*a.x;let r=.3+1.9*b.x;let z=(1.6+2.0*(1.-b.x))*(1.+.7*U.ex[1].x)*(.35+.65*F);p.o=vec3f(sin(g)*r,1.2+z*.72,cos(g)*r);p.r=vec2f(z*.62,z);p.e=vec3f(0.,1.,0.);p.t=7.;p.s=n*1.37;p.c=BR;p.f=.62*F;return p;}
 if(i==350u){p.o=vec3f(0.,3.2,0.);p.r=vec2f(11.);p.t=2.;p.c=BR;p.f=(.42+.5*U.ex[1].x)*F;return p;}
 if(i<560u){let L=3.+4.*a.z;let q=fract(t/L+a.x);let g=TAU*b.x+q*2.;let r=.6+2.6*q*(.4+b.y);p.o=vec3f(sin(g)*r+q*q*4.,1.4+q*(8.+9.*b.z),cos(g)*r);let z=.025+.045*b.z*b.z;p.r=vec2f(z,z*1.6);p.t=1.;p.c=vec3f(1.,.42,.12)*2.4;p.f=sin(q*PI)*F;return p;}
 if(i<600u){let g=TAU*a.x+t*.01;let r=18.+16.*b.x;p.o=vec3f(sin(g)*r,1.+2.*a.z,cos(g)*r);p.r=vec2f(6.+4.*b.y,1.8+1.2*b.y);p.t=0.;p.c=hor()*.8;p.s=n;p.f=.42;return p;}
 let q=U.ex[2].y-.35;let C=vec3f(U.ex[2].z,U.ex[1].w+.5,U.ex[2].w);if(i==600u){return anel(q,C,7.,BR);}if(i<740u){return faisca(n,q,C,9.,BR,vec3f(1.,.7,.4));}return p;}
fn desenha(s:Q)->vec4f{if(s.t.x<.5){return nuvem(s,zen()*1.5);}if(s.t.x>6.5){return labareda(s);}return desenhaFesta(s);}
`};

/* ===== MUTADOR DA SEMANA: o frasco com a regra viva dentro ===== */
const MFC=[0,5.6,0],MFR=3.15;
const MUTA={sol:[-.45,.62,.64],raioSombra:15,n:700,nobj:2,tamA:[256,256],
malha(M){const S=Math.sin;
 M.usa(1).torno([[0,0],[12.5,0],[12.8,-.3],[12.8,-1.1],[11.5,-1.5],[8,-4],[4,-7],[.1,-9]],72,{rep:72});M.usa(2).torno([[12.0,.03],[12.2,.03]],96);M.torno([[5.6,.03],[5.72,.03]],96);
 // base da maquina
 M.usa(3).torno([[4.1,0],[4.1,.5],[3.5,.7],[3.3,1.3],[2.3,1.6],[2.1,2.0]],10,{rep:20});M.usa(4).torno([[2.3,1.95],[2.75,2.1],[2.85,2.45],[2.6,2.55],[2.2,2.3]],36,{rep:18});for(let i=0;i<5;i++){const a=i/5*6.283+.3;M.usa(4).tubo(Array.from({length:9},(_,j)=>{const q=j/8;return poN(a,2.55+S(q*3.1)*1.05,2.3+q*3.5)}),q=>.16*(1-q*.35),8);M.poe().em(poN(a,2.62,5.8));M.usa(5,i%2).cristal(.16,.5,.5);M.tira()}
 // frasco: bojo e gargalo em cacos
 const pt=(i,j,N,K)=>{const a=i/N*6.283,b=j/K*Math.PI*.93+.0,r=MFR*S(Math.PI-b),y=MFC[1]-Math.cos(b)*MFR;return[S(a)*r,y,Math.cos(a)*r]};const N=26,K=13;
 // cada caco guarda o proprio centro no uv (angulo, altura) para girar e cair sozinho
 const tri=(a,b,c,w)=>{const m=v3.e(v3.a(v3.a(a,b),c),1/3),u=[Math.round(Math.atan2(m[0],m[2])/6.2832*2048)/2048,Math.round(m[1]*512)/512];for(const p of[a,b,c])M.v(p,w(p),u)};
 const JX=Array.from({length:N*(K+1)},(_,k)=>k<N||k>=N*K?[0,0]:[(M.rnd()-.5)*.62,(M.rnd()-.5)*.62]),pj=(i,j)=>{const q=JX[(i%N)+j*N];return pt(i+q[0],j+q[1],N,K)};
 M.usa(6);for(let i=0;i<N;i++)for(let j=0;j<K;j++){const w=p=>v3.n(v3.s(p,MFC)),a=pj(i,j),b=pj(i+1,j),c=pj(i+1,j+1),d=pj(i,j+1),o=pt(i+.3+M.rnd()*.4,j+.3+M.rnd()*.4,N,K);tri(a,b,o,w);tri(b,c,o,w);tri(c,d,o,w);tri(d,a,o,w)}
 M.usa(7);const g=[[.68,8.6],[.66,10.4],[1.0,10.55],[1.0,10.85],[.72,10.9]];for(let i=0;i<20;i++)for(let j=0;j<4;j++){const a=i/20*6.283,b=(i+1)/20*6.283,P=(q,x)=>poN(x,g[q][0],g[q][1]),w=p=>v3.n([p[0],0,p[2]]);tri(P(j,a),P(j,b),P(j+1,b),w);tri(P(j,a),P(j+1,b),P(j+1,a),w)}
 // sete capsulas: uma por regra (etapa = indice)
 for(let k=0;k<7;k++){const a=Math.PI+(k-3)*.50,r=9.2,h=k==3?0:0;M.poe().em(poN(a,r,0),[0,a+Math.PI,0]);M.usa(3,k).torno([[1.25,0],[1.25,.5],[1.0,.7],[.95,1.0]],8,{rep:12});M.usa(8,k).torno([[.92,1.0],[.92,4.4]],28,{rep:1,liso:1});M.usa(4,k).torno([[.94,1.0],[1.08,1.05],[1.08,1.25],[.93,1.3]],28,{rep:14});M.torno([[.93,4.2],[1.08,4.25],[1.08,4.5],[.7,4.9],[.3,5.0],[0,5.0]],28,{rep:14});M.usa(5,k%2).em([0,5.0,0]).cristal(.18,.5,.4);M.tira();
  const A=poN(a,r-.9,.35),B=poN(a+(k-3)*-.02,3.7,.35),P=[];for(let j=0;j<=12;j++){const q=j/12;P.push([A[0]+(B[0]-A[0])*q,.35+S(q*Math.PI)*.35,A[2]+(B[2]-A[2])*q])}M.usa(9,k).tubo(P,.17,8);M.usa(4,k).tubo([P[3],P[4]],.24,8);M.tubo([P[8],P[9]],.24,8)}
 // estantes do fundo: tubos de ensaio
 for(let i=0;i<30;i++){const a=Math.PI+(i-14.5)*.105,r=15+(i%2)*1.2,h=3+M.rnd()*7;M.poe().em(poN(a,r,-2));M.usa(3).caixa(1.0,h,.9,.96);M.em([0,h,0]);M.usa(10,i%8).torno([[.30,0],[.30,1.6+M.rnd()*1.4]],10,{liso:1});M.usa(4).torno([[.34,0],[.42,.05],[.42,.18],[.31,.2]],10);M.tira()}
 // tres reagentes do premio: obj 1
 for(let k=0;k<3;k++){M.poe().em([(k-1)*2.4,0,0]);M.usa(10,8+k,1).torno([[0,0],[.34,.12],[.42,.5],[.42,1.7]],14,{liso:1});M.usa(4,0,1).torno([[.44,1.65],[.54,1.7],[.54,1.9],[.40,1.95]],14);M.tira()}
 for(const s of[-1,1]){M.poe().em([s*8.4,0,5.2]);M.usa(3).torno([[.5,0],[.32,.3],[.28,2.2],[.6,2.5],[.55,2.65],[0,2.6]],8,{rep:6});M.usa(5,s<0?0:1).em([0,2.6,0]).cristal(.32,1.1,.4);M.tira()}},
objs(t,q){return[m4.trs([0,(q.rea??-30)+Math.sin(t*1.3)*.1,6.2],[0,0,0])]},
wgsl:PREMIO_FX+COMUM3+/*wgsl*/`
const VD=vec3f(.12,1.,.30);const RX=vec3f(.55,.16,1.);
fn semSombra(m:u32)->bool{return (m==6u)||(m==7u)||(m==2u)||(m==10u);}
fn cenC(u:vec2f,m:u32)->vec3f{let y=u.y-5.6;let r=select(.8,sqrt(max(9.92-y*y,0.)),m==6u);return vec3f(sin(u.x*TAU)*r,u.y,cos(u.x*TAU)*r);}
fn rnC(w:vec2f)->vec3f{let u=vec2f(round(w.x*2048.)/2048.,round(w.y*512.)/512.);return vec3f(h1(u.x*911.+u.y*37.),h1(u.y*833.+u.x*71.),h1(u.x*577.-u.y*291.));}
fn gira3(p:vec3f,k:vec3f,a:f32)->vec3f{return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
fn vidroC(s:S,v:vec3f,m:u32)->Mt{let T=U.ex[0].z;let z=rnC(s.uv);let w=T*(3.+9.*z.x)*(z.y-.5)*2.;let n=normalize(gira3(normalize(cenC(s.uv,m)-vec3f(0.,5.6,0.)+.001),normalize(z-.5+vec3f(.01)),w));let g=select(n,-n,dot(n,v)<0.);let co=mix(VD,RX,sat(z.z*1.4-.2));
 let bo=sm(.08,.42,distance(s.lo,cenC(s.uv,m)));let fr=pow(1.-sat(dot(g,v)),2.);let re=reflect(-v,g);var o=mt(vec3f(.004),g,.05);
 o.luz=ceu(-v,0.)*.75+co*(.03+.16*fr)+(co*.6+vec3f(.25,.30,.30))*bo*(.25+.8*fr)+vec3f(.9,1.,1.)*(pow(sat(dot(re,normalize(vec3f(-.45,.62,.64)))),24.)*3.+pow(sat(dot(re,normalize(vec3f(.7,.3,.4)))),40.)*2.)+co*exp(-T*3.)*1.2;return o;}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{var p=w;let m=id&255u;if((U.ex[0].z>0.)&&((m==6u)||(m==7u))){let T=U.ex[0].z;let C=cenC(uv,m);let z=rnC(uv);let e=(1.-exp(-T*1.7))/1.7;let dr=normalize(C-vec3f(0.,5.2,-.8)+(z-.5)*3.2);
 p=vec4f(C+gira3(p.xyz-C,normalize(z-.5+vec3f(.01)),T*(3.+9.*z.x)*(z.y-.5)*2.)*(.35+.75*z.y*z.y)*max(1.-T*.30,0.)+dr*e*(5.+17.*z.z*z.z)+vec3f(0.,-3.4*T*T,0.),1.);if(T>2.6){p=vec4f(0.,-300.,0.,1.);}}if((m==10u)&&((id>>16u)==1u)){let k=f32(((id>>8u)&255u)-8u);if(k<U.ex[0].w){p.y-=80.;}}return p;}
fn hor()->vec3f{return mix(vec3f(.012,.050,.030),vec3f(.040,.014,.075),.5+.5*sin(U.cam.w*.15))*1.1;}
fn zen()->vec3f{return vec3f(.004,.007,.012);}
fn corSol(p:vec3f)->vec3f{return vec3f(.72,.88,.92)*.9;}
fn ambiente(n:vec3f,p:vec3f)->vec3f{return mix(hor()*.8,zen()*2.+hor()*.7+vec3f(.012,.016,.020),n.y*.5+.5)+mix(VD,RX,sat(p.x*.06+.5))*.05*sat(abs(n.x));}
fn ceu(d:vec3f,rug:f32)->vec3f{let t=U.cam.w;var c=mix(hor(),zen(),pow(sat(abs(d.y)*1.4),.6));if(rug>1.){return c+mix(VD,RX,sat(d.x*.7+.5))*.03;}let n=fbd(d,.6,vec2f(t*.006,0.));let m=fbd(d,1.4,vec2f(n*.5,-t*.008));let x=sat(d.x*.9+.5+(n-.5));c+=mix(VD*.55,RX*.8,x)*pow(m*.6+n*.5,3.2)*.75*sm(.95,.1,abs(d.y));
 let u=vec2f(atan2(d.x,-d.z)*9.,d.y*13.);let q=vec2f(u.x+.5*(floor(u.y)-2.*floor(floor(u.y)*.5)),u.y);let f=abs(fract(q)-.5);let e=max(f.x*.87+f.y*.5,f.y);c+=mix(VD,RX,x)*sm(.47,.5,e)*.05*sm(.7,.1,abs(d.y))*pow(nz(floor(q)*.13+t*.01).r,2.);return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-22.,0.)*.028)+sm(-1.,-9.,p.y)*.8));}
fn luzF(p:vec3f,n:vec3f)->vec3f{let O=vec3f(0.,5.6,0.);let l=O-p;let d=length(l);let c=mix(VD,RX,sat(n.x*.6+.5));return c*(sat(dot(n,l/d)*.75+.25)*(26.+60.*U.ex[1].x+40.*U.ex[1].y)/(8.+d*d));}
fn icone(q:vec2f,k:i32)->vec4f{let u=q*.5+.5;if((min(u.x,u.y)<0.)||(max(u.x,u.y)>1.)){return vec4f(0.);}let c=textureSampleLevel(ia,sl,vec2f(u.x,1.-u.y),k,0.).rgb;return vec4f(c*c,sm(1.,.80,max(abs(q.x),abs(q.y))));}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let L=luzF(s.p,n);let ca=U.ex[1].x;let at=i32(U.ex[0].x+.5);
 if(m==1u){let r=length(s.p.xz);var o=laje(s,n,vec3f(.050,.060,.072),vec3f(.115,.135,.155),vec2f(1.6,1.6));let a=atan2(s.p.x,s.p.z);let h=abs(fract(a/TAU*24.)-.5);o.luz=o.cor*L*1.3+mix(VD,RX,sat(s.p.x*.12+.5))*(ga(r-11.,.05)+ga(r-10.6,.03)+step(.42,h)*ga(r-10.8,.10))*.55*step(.6,n.y);return o;}
 if(m==2u){var o=mt(vec3f(.02),n,.5);o.luz=mix(VD,RX,sat(s.p.x*.14+.5))*(1.1+.5*sin(t*2.+atan2(s.p.x,s.p.z)*4.)+ca*2.);return o;}
 if(m==3u){var o=aco(s,n,vec3f(.16,.18,.21));o.luz=o.cor*L*1.6;return o;}
 if(m==4u){var o=aco(s,n,vec3f(.62,.44,.24));o.luz=o.cor*L*1.4;return o;}
 if(m==5u){return gema(s,n,v,select(VD,RX,k%2u==1u),.8+ca*1.4);}
 if(m==6u){ // vidro: liquido em volume, o simbolo da regra no meio
  if(U.ex[0].z>0.){return vidroC(s,v,m);}
  let C=vec3f(0.,5.6,0.);let rd=-v;let oc=U.cam.xyz-C;let b=dot(oc,rd);let h2=max(b*b-dot(oc,oc)+3.15*3.15,0.);let t0=-b-sqrt(h2);let t1=-b+sqrt(h2);var ac=vec3f(0.);var al=0.;let gi=t*(.35+1.4*ca);let nv0=6.55+.5*ca;
  for(var i=0;i<9;i++){let q=U.cam.xyz+rd*mix(t0,t1,(f32(i)+.5)/9.)-C;let y=q.y+5.6;let on=sm(nv0+.12*sin(q.x*3.+t*3.)+.05*sin(q.z*5.-t*4.),nv0-.16,y);let a=gi+q.y*.55;let r=gir(q.xz,a);let w=nz(r*.10+q.y*.05).r*.6+nz(r*.23+vec2f(q.y*.12,-t*.05)).g*.5;let mi=sm(-.5,.5,r.x*.55+(w-.5)*3.);let de=on*(.05+.42*pow(w,2.));let co=mix(VD,RX,mi)*(.5+1.7*pow(w,3.)*2.)*(1.+1.5*ca);ac+=co*de*(1.-al);al+=de*(1.-al)*.8;}
  // bolhas
  let dc=normalize(U.cam.xyz-C);let tx=normalize(cross(vec3f(0.,1.,0.),dc));let ty=cross(dc,tx);let tp=dot(C-U.cam.xyz,dc)/dot(rd,dc);let hp=U.cam.xyz+rd*tp-C;let q2=vec2f(dot(hp,tx),dot(hp,ty));for(var i=0;i<9;i++){let z=h3(f32(i)*3.7);let f=fract(t*(.12+.2*z.x)*(1.+2.*ca)+z.y);let ce=vec2f((z.z-.5)*4.+.2*sin(t*2.+f32(i)),-2.8+f*3.7);let rr=.08+.17*z.x;ac+=vec3f(.7,1.,.9)*(ga(length(q2-ce)-rr,.025)*.5)*sin(f*PI);}
  let ic=icone(q2/1.28+vec2f(0.,.06*sin(t*1.4)),at);let pu=U.ex[2].z;ac=mix(ac,ic.rgb*1.5+ac*.10,ic.a*.92*(1.-pu));ac+=mix(VD,RX,.5+.5*sin(t))*ga(max(abs(q2.x),abs(q2.y))-1.34,.06)*.9*(1.-pu)*step(abs(abs(q2.x)-abs(q2.y)),2.);
  let fr=pow(1.-sat(dot(n,v)),3.);let li=sm(0.05,0.,abs(s.p.y-nv0))*.0;var o=mt(vec3f(.012,.018,.018),n,.05);let ra=nz(vec2f(atan2(s.p.x,s.p.z)*.35,s.p.y*.12)+.3);let cr=pow(sat(1.-abs(ra.a-.5)*26.),2.)*U.ex[2].w;o.luz=ac+mix(VD,RX,sat(s.p.x*.2+.5))*fr*1.1+vec3f(.9,1.,1.)*cr*2.2+vec3f(.9,1.,1.)*sm(.985,.998,dot(n,normalize(v+vec3f(-.75,.65,.1))))*.55;return o;}
 if(m==7u){var o=mt(vec3f(.03,.045,.045),n,.05);let fr=pow(1.-sat(abs(dot(n,v))),2.);o.luz=mix(VD,RX,sat(s.p.x*.6+.5))*(fr*.8+.10+ca*.6);if(U.ex[0].z>0.){return vidroC(s,v,m);}return o;}
 if(m==8u){let on=f32(i32(k)==at);let e=dot(s.n,v);let u=vec2f(dot(s.n,normalize(cross(vec3f(0.,1.,0.),v)))*1.0,(s.p.y-2.75)*.95);let ic=icone(u*1.25,i32(k));let co=select(VD,RX,k%2u==1u);let w=nz(vec2f(s.uv.x*2.+t*.02,s.p.y*.12-t*.05));var o=mt(vec3f(.015,.022,.022),n,.07);let fr=pow(1.-sat(e),2.5);o.luz=co*(.06+.34*pow(w.r,3.)+fr*.35)*(.45+1.5*on)+ic.rgb*ic.a*(.22+1.0*on)*step(0.,e);return o;}
 if(m==9u){let on=f32(i32(k)==at);let co=select(VD,RX,k%2u==1u);var o=aco(s,n,vec3f(.14,.16,.18));o.luz=o.cor*L+co*on*pow(.5+.5*sin(s.uv.y*2.2-t*5.),4.)*1.6*sm(.4,.6,sat(n.y));return o;}
 let co=select(select(VD,RX,k%2u==1u),vec3f(1.,.45,.10),k==9u);let y=fract(s.uv.y*.5);var o=mt(vec3f(.02,.03,.03),n,.08);let w=nz(vec2f(s.uv.x*1.5,s.p.y*.2-t*.04)).r;let gr=select(.30,1.3,k>=8u);o.luz=co*(.25+w*.9+pow(1.-abs(dot(n,v)),2.))*gr;return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;let ca=U.ex[1].x;
 if(i<320u){return festa(i,t,O,U.ex[1].y,mix(VD,RX,.35)+.12,U.ex[3].w,1.);}
 if(i<380u){let g=TAU*a.x+t*.01;let r=8.+12.*b.x;p.o=vec3f(sin(g)*r,-1.2+1.2*a.z,cos(g)*r);p.r=vec2f(4.5+3.*b.y,1.3+b.y);p.t=0.;p.c=mix(VD,RX,step(.5,a.y))*.13+hor();p.s=n;p.f=.40;return p;}
 if(i<560u){let L=4.+4.*a.z;let q=fract(t/L+a.x);let g=TAU*b.x+q;let r=1.+10.*b.y;p.o=vec3f(sin(g)*r,.2+q*10.,cos(g)*r);p.r=vec2f(.022+.045*b.z*b.z);p.t=1.;p.c=mix(VD,RX,step(.5,a.y))*2.;p.f=sin(q*PI)*.9;return p;}
 if(i<620u){let q=fract(t*(.35+.3*a.x)*(1.+ca)+a.y);p.o=vec3f((a.z-.5)*(.8+q*1.6),10.9+q*(2.+3.*ca),(b.x-.5)*(.8+q*1.6));p.r=vec2f(.5+.8*q);p.a=n;p.t=0.;p.s=n;p.c=mix(VD,RX,step(.5,b.y))*.55;p.f=(1.-q)*sin(q*PI)*(.35+.8*ca)*step(U.ex[0].z,.001);return p;}
 let q=U.ex[2].y;let C=vec3f(0.,8.4,1.6);if(i==620u){return anel(q,C,6.,mix(VD,RX,.5));}return faisca(n,q,C,7.,VD,RX);}
fn desenha(s:Q)->vec4f{if(s.t.x<.5){return nuvem(s,zen());}return desenhaFesta(s);}
`};

/* ===== DESAFIO DO DIA: o calendário do sol. cada dia da sequência acende uma pedra e o amanhecer avança ===== */
const DCY=6.6;
const DIA3={sol:[-.40,.50,.77],raioSombra:16,n:640,nobj:15,
malha(M){const S=Math.sin,C_=Math.cos;
 // dunas
 const duna=(x,z)=>{const r=Math.hypot(x,z);return -.6+(S(x*.16+z*.05+S(z*.11)*1.3)*.9+S(x*.07-z*.13)*1.1)*Math.min(1,Math.max(0,(r-9)/12))};const N=66,R=70;M.usa(1);for(let i=0;i<N;i++)for(let j=0;j<N;j++){const P=(a,b)=>{const u=a/N*2-1,v=b/N*2-1,x=Math.sign(u)*Math.pow(Math.abs(u),1.6)*R,z=Math.sign(v)*Math.pow(Math.abs(v),1.6)*R;return[x,duna(x,z),z]},nn=p=>{const e=.5;return v3.n([duna(p[0]-e,p[2])-duna(p[0]+e,p[2]),2*e,duna(p[0],p[2]-e)-duna(p[0],p[2]+e)])},a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j);for(const p of[a,b,c,a,c,d])M.v(p,nn(p),[p[0],p[2]])}
 for(let i=0;i<5;i++){M.poe().em([0,-.7+i*.32,-.4-i*.18]);M.usa(2).caixa(15-i*1.7,.32,8.4-i*1.35);M.tira()}
 for(let i=0;i<12;i++){M.poe().em([(M.rnd()-.5)*26,-.6,-3+M.rnd()*9],[M.rnd()*.3,M.rnd()*6,M.rnd()*.4]);M.usa(2).caixa(.8+M.rnd(),.6+M.rnd()*.7,.8+M.rnd());M.tira()}
 for(const s of[-1,1]){for(const[x,z,h]of[[8.6,-.6,8.6],[12.2,-4,6.2]]){M.poe().em([s*x,-.5,z]);M.usa(2).caixa(2.0,.7,2.0);M.em([0,.7,0]);M.usa(3).caixa(1.35,h,1.35,.72);M.usa(4).em([0,h,0]).cristal(.70,1.3,.0,4);M.em([0,1.25,0]);M.usa(5).cristal(.20,.62,.5);M.tira()}
  M.poe().em([s*5.9,.35,3.0]);M.usa(4).torno([[.55,0],[.3,.35],[.24,1.4],[.66,1.8],[.6,1.95],[0,1.85]],12,{rep:6});M.usa(6).em([0,1.85,0]).cristal(.34,1.1,.4);M.tira()}
 // corpo do calendario
 M.poe().em([0,DCY,-1.6],[Math.PI/2,0,0]);M.usa(3).torno([[0,-.8],[6.5,-.8],[6.75,-.6],[6.75,.05],[6.5,.2],[0,.2]],72,{rep:60});M.usa(4).torno([[6.5,.2],[6.62,.34],[6.5,.44],[6.36,.34],[6.3,.2]],96,{rep:60});M.torno([[4.72,.2],[4.66,.40],[4.5,.44],[4.36,.40],[4.3,.2]],96,{rep:50});M.tira();
 M.poe().em([0,DCY,-1.35]);
 for(let i=0;i<30;i++){const a=i/30*6.283,G=[2,6,13,29].includes(i);M.poe().em([0,0,0],[0,0,-a]).em([0,5.4,0]);M.usa(7,i,1).em([0,-.40,0]).caixa(.92,.86,.34,.94);if(G){M.usa(4,i,1);M.em([0,.86,0]).cristal(.18,.52,.2,4);M.usa(8,i,1).em([0,-.62,.20]).cristal(.20,.46,.5)}M.tira()}
 // raios do sol
 for(let i=0;i<24;i++){const a=i/24*6.283,l=i%2?.55:1.0;M.poe().em([0,0,0],[0,0,-a]).em([0,3.12,.20]);M.usa(4,0,2);M.cristal(i%2?.13:.22,l,.12,4);M.tira()}
 M.tira();M.poe().em([0,DCY,-1.35],[Math.PI/2,0,0]);M.usa(4).torno([[3.1,.0],[3.2,.22],[3.05,.36],[2.86,.30],[2.8,.0]],72,{rep:40});M.usa(9).torno([[0,.06],[2.85,.06]],40,{rep:1});M.tira();
 // petalas: obj 3..14, dobradica na borda
 for(let i=0;i<12;i++){const w=Math.PI/12,P=(a,r,z)=>[S(a)*r,C_(a)*r-2.8,z];M.usa(10,i,3+i);const k=4;for(let j=0;j<k;j++)for(let e=0;e<3;e++){const a0=-w+2*w*e/3,a1=-w+2*w*(e+1)/3,r0=2.8*(1-j/k),r1=2.8*(1-(j+1)/k),z=r=>.12+.95*Math.sqrt(Math.max(0,1-(r/2.9)**2));const U=(a,r)=>[a/w*.5+.5,r/2.8];M.quad(P(a0,r0,z(r0)),P(a1,r0,z(r0)),P(a1,r1,z(r1)),P(a0,r1,z(r1)),[U(a0,r0),U(a1,r0),U(a1,r1),U(a0,r1)]);M.quad(P(a1,r0,z(r0)-.1),P(a0,r0,z(r0)-.1),P(a0,r1,z(r1)-.1),P(a1,r1,z(r1)-.1),[U(a1,r0),U(a0,r0),U(a0,r1),U(a1,r1)])}}},
objs(t,q){const o=[],C=[0,DCY,-1.35],gi=q.gira||0;o.push(m4.mul(m4.trs(C),m4.mul(m4.trs([0,0,0],[0,0,gi]),m4.trs([-C[0],-C[1],-C[2]]))));o.push(m4.mul(m4.trs(C),m4.mul(m4.trs([0,0,0],[0,0,-t*.05-gi]),m4.trs([-C[0],-C[1],-C[2]]))));const p=q.petala||0;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;o.push(m4.mul(m4.trs(C,[0,0,-a-(q.trem||0)*Math.sin(t*50+i)*.02]),m4.trs([0,2.8,.0],[p*-2.05,0,0])))}return o},
wgsl:PREMIO_FX+COMUM3+/*wgsl*/`
const SO=vec3f(1.,.58,.14);const LA=vec3f(1.,.26,.05);
fn dia()->f32{return U.ex[0].y;}
fn semSombra(m:u32)->bool{return (m==9u)||(m==1u)||(m==6u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{return w;}
fn hor()->vec3f{return mix(vec3f(.060,.030,.070),vec3f(.42,.155,.045),dia());}
fn zen()->vec3f{return mix(vec3f(.007,.009,.034),vec3f(.022,.040,.120),dia());}
fn corSol(p:vec3f)->vec3f{return mix(vec3f(.42,.50,.95),vec3f(1.65,1.02,.60),dia())*.95;}
fn ambiente(n:vec3f,p:vec3f)->vec3f{return mix(hor()*.42,zen()*2.2+hor()*.35+vec3f(.010),n.y*.5+.5)+hor()*.7*sat(-n.z);}
fn ceu(d:vec3f,rug:f32)->vec3f{let t=U.cam.w;var c=mix(hor()*1.15,zen(),pow(sat(d.y*1.35+.03),.5));let e=normalize(vec3f(.0,.06+.16*dia(),-1.));let ml=dot(d,e);c+=mix(vec3f(.30,.12,.16),SO,dia())*(pow(sat(ml),5.)*.18+pow(sat(ml),40.)*.35*dia());if(rug>1.){return c;}c+=vec3f(.9,.92,1.1)*(estrela(d,26.)+estrela(d.zyx,40.)*.6)*sm(.02,.4,d.y)*mix(1.5,.12,dia());let n=fbd(vec3f(d.x,d.y*2.4,d.z),.5,vec2f(t*.002,0.));let m=fbd(vec3f(d.x,d.y*3.,d.z),1.2,vec2f(t*.004,n*.2));let f=sm(.45,.8,n*.55+m*.5)*sm(.02,.16,d.y)*sm(.7,.25,d.y);c=mix(c,mix(hor()*1.4+SO*.10*dia(),zen()*1.6+hor()*.3,sat(d.y*2.4)),f*.65);
 let dh=normalize(d.xz+1e-5);for(var i=0;i<2;i++){let z=f32(i);let r=.050-.03*z+(fb(dh*(.35+.2*z)+z*.4)-.42)*(.13-.04*z);c=mix(c,mix(hor()*.55+zen(),hor()*.95,sat((r-d.y)*9.)),sm(r+.003,r-.003,d.y));}return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-24.,0.)*.014)));}
fn luzF(p:vec3f,n:vec3f)->vec3f{let O=vec3f(0.,6.6,1.4);let l=O-p;let d=length(l);return mix(SO,vec3f(1.,.8,.5),.3)*(sat(dot(n,l/d)*.75+.25)*(6.+20.*dia()+50.*U.ex[1].x+60.*U.ex[1].y)/(9.+d*d));}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let L=luzF(s.p,n);let ca=U.ex[1].x;
 if(m==1u){let g=nz(s.p.xz*.03);let ri=sin(dot(s.p.xz,vec2f(2.1,.7))+nz(s.p.xz*.05).r*9.);var o=mt(mix(vec3f(.22,.135,.080),vec3f(.40,.265,.160),g.g),relevo(n,vec2f(ri*.10,0.)+grao(s.p.xz*.3,1.5)),.95);o.luz=o.cor*L;return o;}
 if(m==2u){var o=laje(s,n,vec3f(.150,.112,.085),vec3f(.320,.245,.185),vec2f(1.5,.8));o.luz=o.cor*L;return o;}
 if(m==3u){let g=nz(s.p.xy*.12+s.p.z*.1);var o=mt(mix(vec3f(.115,.088,.075),vec3f(.265,.205,.160),g.r)*(.8+.35*g.g),relevo(n,grao(s.p.xy*.3+s.p.z*.2,2.6)),.8);let q=s.p.xy-vec2f(0.,6.6);let r=length(q);let a=atan2(q.x,q.y);if((s.p.z>-1.7)&&(n.z>.5)&&(r<6.6)){let gl=step(.30,abs(fract(a/TAU*60.)-.5))*ga(r-6.12,.05)+ga(r-4.85,.03)+ga(r-3.75,.32)*step(.32,abs(fract(a/TAU*36.+floor((r-3.4)/.23)*.5)-.5))*step(.10,abs(fract((r-3.4)/.23)-.5));o.luz+=SO*gl*(.22+.5*dia()+ca);o.cor*=1.-.45*sat(gl);}o.luz+=o.cor*L;return o;}
 if(m==4u){var o=ouro(s,n);o.luz=o.cor*(L*1.3+SO*(.05+ca*.4));return o;}
 if(m==5u){return gema(s,n,v,SO,.8+ca+dia()*.5);}
 if(m==6u){var o=mt(vec3f(.02),n,.5);o.luz=mix(LA,SO,.6)*(3.4+1.3*sin(t*11.+s.p.x*9.)*nz(vec2f(t*.6,s.p.x)).r);return o;}
 if(m==7u){let i=f32(k);let on=sm(i,i+1.,U.ex[0].x);let hj=ga(i-floor(U.ex[0].x+.001),.3);let g=nz(s.lo.xy*.4+i*.2);var o=mt(mix(vec3f(.12,.095,.085),vec3f(.27,.21,.17),g.r),relevo(n,grao(s.lo.xy*.5,2.4)),.75);let q=s.uv-vec2f(.46,.43);let r=length(q);let a=atan2(q.y,q.x);var d=abs(r-.13)-.028;d=min(d,max(abs(fract(a/TAU*8.)-.5)*r*.78-.022,abs(r-.26)-.055));let gl=sm(.015,-.01,d)*step(.5,n.z);let h=step(abs(i-U.ex[2].x),.5)*exp(-max(U.ex[2].y,0.)*2.)*step(.001,U.ex[2].y);o.luz=SO*gl*(.05+2.3*on+.8*hj*(.6+.4*sin(t*3.)))+o.cor*(L+SO*on*.7)+vec3f(1.,.8,.5)*h*2.5;o.cor=mix(o.cor,vec3f(.75,.46,.16),on*.55);return o;}
 if(m==8u){let on=sat(U.ex[0].x-f32(k));return gema(s,n,v,mix(LA,SO,on),.35+1.8*on);}
 if(m==9u){let q=s.p.xy-vec2f(0.,6.6);let r=length(q)/2.85;let a=atan2(q.x,q.y);let w=nz(vec2f(a/TAU*3.+t*.03,r*.4-t*.12)).r;var o=mt(vec3f(0.),n,1.);o.luz=(SO*(1.4+2.2*w)+vec3f(1.,.85,.6)*2.6*exp(-r*2.4))*(.8+.6*U.ex[1].y);o.oc=0.;return o;}
 var o=ouro(s,n);let q=s.uv;let bo=max(ga(q.x,.05),ga(1.-q.x,.05));let d=abs(abs(q.x-.5)*1.4-(.5-abs(q.y-.55))*.62);let fr=bo*(ca*1.8+.10);let wa=nz(q*vec2f(.6,.4)+f32(k)*.1);o.cor*=.75+.45*wa.g;o.luz=o.cor*(L+SO*(.10+dia()*.20))+SO*(fr+ga(d,.035)*(.25+ca*1.5)+pow(sat(1.-abs(wa.a-.5)*12.),3.)*ca*1.6);return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;
 if(i<320u){return festa(i,t,O,U.ex[1].y,mix(SO,vec3f(1.,.85,.6),.4),U.ex[3].w,1.);}
 if(i<460u){let L=6.+6.*a.z;let q=fract(t/L+a.x);p.o=vec3f(-20.+40.*q+3.*b.z,.2+8.*b.y*b.y+sin(t+n),-6.+16.*a.y);p.r=vec2f(.02+.035*b.z*b.z);p.t=1.;p.c=mix(vec3f(.5,.6,1.2),SO*1.9,dia());p.f=sin(q*PI)*.8;return p;}
 if(i<462u){p.o=vec3f(select(-5.9,5.9,i==461u),2.7,3.);p.r=vec2f(2.1);p.t=2.;p.c=mix(LA,SO,.5);p.f=.6+.08*sin(t*12.+n);return p;}
 if(i==462u){p.o=vec3f(0.,6.6,-.2);p.r=vec2f(10.);p.t=2.;p.c=SO;p.f=.10+.12*dia()+.5*U.ex[1].x;return p;}
 if(i<466u){p.o=vec3f(0.,6.6,-2.6);p.r=vec2f(17.);p.t=6.;p.s=n-462.;p.c=SO;p.f=.10+.20*dia()+.3*U.ex[1].x;return p;}
 let q=U.ex[2].y;let C=vec3f(U.ex[2].zw,-.7);if(i==466u){return anel(q,C,6.,SO);}return faisca(n,q,C,7.,SO,vec3f(1.,.8,.5));}
fn desenha(s:Q)->vec4f{return desenhaFesta(s);}
`};

/* ===== SORTEIO TOTAL: oito dados, cada um cai com o rosto de um personagem ===== */
const DAX=i=>{const s=i<4?-1:1,j=i%4;return[s*[5.2,2.3,5.0,7.6][j],1.02,[-2.4,1.5,1.9,1.1][j]]};
const dadoM=(M,h,b,mt,et,ob)=>{M.usa(mt,et,ob);const F=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,0,-1],[0,1,0],[1,0,0]],[[0,0,1],[0,1,0],[-1,0,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[1,0,0],[0,0,1],[0,-1,0]]],K=7,f=u=>u;
 F.forEach(([x,y,z],i)=>{const p=(a,c)=>{const q=[x[0]*a+y[0]*c+z[0],x[1]*a+y[1]*c+z[1],x[2]*a+y[2]*c+z[2]].map(v=>v*h),k=q.map(v=>Math.max(-h+b,Math.min(h-b,v))),d=v3.n(v3.s(q,k));return[v3.a(k,v3.e(d,b)),d]};const g=[-1,-.86,-.72,-.3,.3,.72,.86,1];for(let a=0;a<K;a++)for(let c=0;c<K;c++){const v=(m,n)=>{const[P,N]=p(g[a+m],g[c+n]);M.v(P,N,[(g[a+m]*.5+.5+i*2),(g[c+n]*.5+.5)])};v(0,0);v(1,0);v(1,1);v(0,0);v(1,1);v(0,1)}})};
const SORTE={sol:[-.40,.78,.50],raioSombra:14,n:700,nobj:15,tamA:[256,256],
malha(M){const S=Math.sin;
 M.usa(1).torno([[0,0],[10.6,0],[10.9,.12],[11.2,.12],[11.4,-.1],[11.4,-.9],[10.4,-1.3],[7,-3.6],[3,-6.5],[.1,-8]],80,{rep:70});M.usa(2).torno([[10.7,.10],[10.75,.26],[11.05,.30],[11.3,.22],[11.35,.05]],96,{rep:60});
 for(let i=0;i<24;i++){const a=i/24*6.283;M.poe().em(poN(a,11.0,.25),[0,a,0]);M.usa(3,i%2).cristal(.16,.42,.5);M.tira()}
 for(let i=0;i<8;i++){const p=DAX(i);M.usa(4,i);M.poe().em([p[0],.02,p[2]]);const e=1.22;for(const[x,z,w,d]of[[0,-e,2*e,.09],[0,e,2*e,.09],[-e,0,.09,2*e],[e,0,.09,2*e]]){M.poe().em([x,0,z]);M.caixa(w,.05,d);M.tira()}M.tira()}
 // os dois lados: arcos de luz ao fundo
 for(const s of[-1,1]){for(let j=0;j<3;j++){M.poe().em([s*(5.0+j*2.4),-.2,-5.4-j*1.5+ (j*j)*.2],[0,s*-.35,0]);M.usa(5).moldura(3.6+j*1.2,8.2+j*2.2,.5,.6,16);M.usa(6,s<0?0:1).em([0,.0,.62]).moldura(3.9+j*1.2,8.35+j*2.2,.10,.06,16);M.tira()}}
 for(let i=0;i<8;i++)dadoM(M,.98,.20,7,i,1+i);
 // dado de ouro do premio: obj 9, em cacos na hora de abrir
 M.poe();dadoM(M,1.9,.34,8,0,9);M.usa(12,0,9);for(const[p,q,r]of[[0,1,2],[1,2,0],[2,0,1]])for(const e of[-1.86,1.86]){const f=(x,y)=>{const o=[0,0,0];o[p]=x;o[q]=y;o[r]=e;return o},A=f(-1.8,-1.8),B=f(1.8,-1.8),C=f(1.8,1.8),D=f(-1.8,1.8);estilha(M,A,B,C,6);estilha(M,A,C,D,6)}M.tira();
 // dados gigantes do fundo: obj 10 e 11; fichas 12..14
 dadoM(M,2.7,.5,9,0,10);dadoM(M,2.2,.42,9,1,11);
 for(let i=0;i<3;i++){M.usa(2,0,12+i).torno([[0,.12],[.7,.12],[.8,.05],[.8,-.05],[.7,-.12],[0,-.12]],22,{rep:22});M.usa(3,i%2,12+i).torno([[.3,.14],[.5,.14]],22)}},
objs(t,q){const o=[],D=q.dados||[];for(let i=0;i<8;i++){const d=D[i]||{e:0,k:0},F=DAX(i),e=d.e,s=i<4?-1:1,A=[s*(2.6+(i%4)*1.7),6.0+Math.sin(t*1.4+i)*.35+(i%2)*1.1,1.4-(i%3)*1.5];
  if(e<=0){o.push(m4.trs(A,[t*(.7+i*.05)+i,t*.9+i*2,i]));continue}const x=Math.min(1,e),h=x<.42?1-(x/.42)**2:x<.68?.34*(1-((x-.55)/.13)**2):x<.88?.12*(1-((x-.78)/.10)**2):0,m=1-Math.pow(1-x,2.2),p=[A[0]+(F[0]-A[0])*m,F[1]+Math.max(0,h)*(A[1]-F[1])*(x<.42?1:.8),A[2]+(F[2]-A[2])*m],g=Math.pow(1-x,1.6);o.push(m4.trs(p,[-.0+g*(11+i*1.3)*(i%2?1:-1),-F[0]*.050+g*9,g*(7-i)]))}
 const g=q.ouro??-20,gi=q.giroOuro??0;o.push(m4.trs([0,g+Math.sin(t*1.5)*.12*(g>0?1:0),1.2],[.45+gi*.7,.7+t*.5+gi*5,(q.trem||0)*Math.sin(t*60)*.06]));
 o.push(m4.trs([-10.5,8.6+Math.sin(t*.6)*.6,-13],[t*.16+.4,t*.21,.3]),m4.trs([10.8,10.2+Math.sin(t*.7+2)*.6,-13],[t*.19,-t*.17+1,.6]));for(let i=0;i<3;i++)o.push(m4.trs([[-8,4.6,-7],[7.4,6.2,-8],[1,12.5,-10]][i],[t*.5+i,t*.4+i*2,1]));return o},
wgsl:PREMIO_FX+COMUM3+ESTIL+/*wgsl*/`
const AZ=vec3f(.10,.52,1.);const LJ=vec3f(1.,.42,.08);
fn semSombra(m:u32)->bool{return (m==4u)||(m==6u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{var p=w;let m=id&255u;if((m==8u)&&(U.ex[0].z>0.)){return vec4f(0.,-300.,0.,1.);}if(m==12u){return voaE(p.xyz,(OB[id>>16u]*vec4f(cenE(uv),1.)).xyz,vec3f(0.,5.,1.2),uv);}return p;}
fn hor()->vec3f{return vec3f(.018,.042,.105);}fn zen()->vec3f{return vec3f(.004,.006,.022);}
fn corSol(p:vec3f)->vec3f{return vec3f(1.05,1.08,1.25)*1.05;}
fn lado(x:f32)->vec3f{return mix(AZ,LJ,sm(-1.,1.,x));}
fn ambiente(n:vec3f,p:vec3f)->vec3f{return mix(hor()*.8,zen()*2.+hor()*.8+vec3f(.016,.018,.026),n.y*.5+.5)+lado(p.x*.3)*.05*(1.+n.x*sign(p.x));}
fn ceu(d:vec3f,rug:f32)->vec3f{let t=U.cam.w;var c=mix(hor(),zen(),pow(sat(abs(d.y)*1.3),.6));let l=mix(AZ,LJ,sm(-.35,.35,d.x));c+=l*.045*exp(-abs(d.y-.12)*3.);if(rug>1.){return c;}let n=fbd(d,.55,vec2f(t*.003,0.));let m=fbd(d,1.4,vec2f(-t*.005,n*.4));c+=l*pow(n*.5+m*.55,3.4)*.55*sm(1.,.0,abs(d.y));c+=vec3f(.85,.93,1.15)*(estrela(d,27.)+estrela(d.zyx,42.)*.7)*1.3;let a=atan2(d.x,-d.z);c+=l*pow(sat(cos(a*9.+t*.2)*.5+.5),40.)*.20*sm(.9,.1,d.y)*sm(-.6,.05,d.y);return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-26.,0.)*.012)+sm(-1.,-8.,p.y)*.8));}
fn pinos(q:vec2f,f:f32)->f32{let n=f+1.;var d=9.;let a=.27;if((n==1.)||(n==3.)||(n==5.)){d=min(d,length(q));}if(n>1.){d=min(d,min(length(q-vec2f(a,a)),length(q+vec2f(a,a))));}if(n>3.){d=min(d,min(length(q-vec2f(a,-a)),length(q+vec2f(a,-a))));}if(n==6.){d=min(d,min(length(q-vec2f(a,0.)),length(q+vec2f(a,0.))));}return d-.085;}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let fe=U.ex[1].y;let O=vec3f(0.,5.,2.);let l=O-s.p;let d=length(l);let ba=mix(vec3f(1.,.75,.35),lado(s.p.x),.35)*(sat(dot(n,l/d)*.7+.3)*(U.ex[1].x*34.+fe*50.)/(8.+d*d));
 if(m==1u){let q=s.p.xz;let r=length(q);let up=step(.6,n.y);let a=atan2(q.x,q.y);let g=nz(q*.10);var o=mt(mix(vec3f(.020,.030,.062),vec3f(.045,.062,.115),g.r)*(.8+.4*g.g),relevo(n,grao(q*.3+s.p.y*.2,1.4)),mix(.8,.30,up));let c=lado(q.x*1.6);let gr=abs(fract(q/1.4)-.5);var u=sm(.485,.5,max(gr.x,gr.y))*.10*sm(10.,3.,r);u+=ga(r-9.6,.05)+ga(r-9.2,.025)+step(.25,abs(fract(a/TAU*60.+t*.03*sign(q.x))-.5))*ga(r-9.4,.09)*.7;u+=ga(q.x,.05)*step(r,9.2)*step(1.9,r)+ga(r-1.9,.05)+ga(r-1.6,.02);let di=abs(q.x)*.9+abs(q.y);u+=ga(di-1.15,.05);o.luz=(c*u*1.15+vec3f(1.,.7,.3)*ga(r-(U.ex[2].y)*11.,.5)*exp(-U.ex[2].y*3.)*step(.001,U.ex[2].y)*2.)*up+o.cor*ba*2.;return o;}
 if(m==2u){var o=ouro(s,n);o.luz=o.cor*ba;return o;}
 if(m==3u){return gema(s,n,v,select(AZ,LJ,k%2u==1u),.9);}
 if(m==4u){var o=mt(vec3f(.02),n,.5);let on=U.est[k].y;o.luz=select(AZ,LJ,k>=4u)*(.5+1.8*on+.25*sin(t*3.+f32(k)));return o;}
 if(m==5u){var o=aco(s,n,vec3f(.13,.16,.23));o.luz=o.cor*(ba+lado(s.p.x)*.10);return o;}
 if(m==6u){var o=mt(vec3f(.02),n,.5);o.luz=select(AZ,LJ,k==1u)*(1.0+.6*sin(t*2.2-s.p.y*.8))*1.2;return o;}
 // dados
 let f=floor(s.uv.x*.5);let q=vec2f(s.uv.x-f*2.,s.uv.y)-.5;let og=(m==9u);let lar=select(k>=4u,k==1u,og);let co=select(AZ,LJ,lar);
 if(m==12u){let g=norE(s,v);let T=U.ex[0].z;var o=mt(vec3f(.95,.68,.28),g,.24);o.met=1.;let bo=sm(.10,.50,distance(s.lo,cenE(s.uv)));o.luz=vec3f(1.,.68,.28)*(.10+.30*pow(1.-sat(dot(g,v)),2.)+.35*sat(g.y*.5+.5)+bo*.25+exp(-T*3.)*1.6)+vec3f(1.,.90,.66)*briE(s,g,v);return o;}
 if(m==8u){var o=ouro(s,n);let p=pinos(q,f);let e=sm(.02,-.01,p);let bo=max(abs(q.x),abs(q.y));let gl=ga(bo-.425,.012);let ca=U.ex[1].x;let ra=pow(sat(1.-abs(nz(q*.22+f*.21).a-.5)*15.),3.);o.luz=o.cor*(vec3f(1.,.7,.3)*.18+ba*.3)+vec3f(1.,.72,.32)*(gl*(.5+2.*ca)+ra*ca*ca*3.2)+mix(AZ,LJ,step(.5,fract(f*.5)))*e*(1.6+2.*ca);if(U.ex[0].z>0.){o.luz+=vec3f(1.,.75,.4)*exp(-U.ex[0].z*2.)*2.;}return o;}
 let cl=select(vec3f(.030,.105,.215),vec3f(.215,.085,.025),lar);var o=mt(cl*(.85+.3*nz(q*.3+f*.2).r),n,.22);let bo=max(abs(q.x),abs(q.y));o.luz=co*(ga(bo-.43,.012)*1.3+.02);let p=pinos(q,f);let e=sm(.012,-.012,p);o.cor=mix(o.cor,vec3f(.92,.94,1.),e);o.luz+=vec3f(.35,.37,.42)*e;
 if(!og&&((f==0.)||(f==4.))){let E=U.est[k];let ap=E.y;let u=q/.80+.5;if((min(u.x,u.y)>0.)&&(max(u.x,u.y)<1.)&&(ap>0.)){var c=textureSampleLevel(ia,sl,vec2f(u.x,1.-u.y),i32(E.x+.5),0.).rgb;c=c*c;let r=max(abs(u.x-.5),abs(u.y-.5));let z=ap*sm(.5,.485,r);o.cor=mix(o.cor,vec3f(.02),z);o.luz=mix(o.luz,c*.85+co*ga(r-.47,.02)*1.6,z);}o.luz+=vec3f(1.,.9,.8)*E.z*1.2;}
 return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;
 if(i<320u){return festa(i,t,O,U.ex[1].y,vec3f(1.,.62,.24),U.ex[3].w,1.);}
 if(i<480u){let L=6.+6.*a.z;let q=fract(t/L+a.x);let x=(b.x-.5)*30.;p.o=vec3f(x+sin(t*.5+n),-3.+16.*q,-9.+15.*b.y);p.r=vec2f(.02+.045*b.z*b.z);p.t=1.;p.c=lado(x*.4)*2.2+.15;p.f=sin(q*PI);return p;}
 if(i<488u){let k=i-480u;let E=U.est[8u+k];p.o=E.xyz;p.r=vec2f(3.0);p.t=2.;p.c=select(AZ,LJ,k>=4u);p.f=.22+E.w*.9;return p;}
 // batida de cada dado na mesa
 if(i<640u){let j=(i-488u);let k=j/19u;let q=U.est[k].w;let D=U.est[8u+k];if(q<=0.){return p;}let C=vec3f(D.x,.1,D.z);if(j%19u==0u){p.o=C+vec3f(0.,.9,0.);p.r=vec2f(.4+3.*(1.-exp(-q*4.)));p.t=4.;p.c=select(AZ,LJ,k>=4u)*1.4;p.f=exp(-q*4.5)*1.1;return p;}return faisca(n,q,C,5.,select(AZ,LJ,k>=4u),vec3f(1.));}
 let q=U.ex[2].y;let C=vec3f(0.,5.,1.2);if(i==640u){return anel(q,C,7.,vec3f(1.,.6,.25));}return faisca(n,q,C,9.,vec3f(1.,.6,.2),vec3f(1.,.85,.6));}
fn desenha(s:Q)->vec4f{return desenhaFesta(s);}
`};

/* ===== MODO ESPELHO: o seu time de um lado, o mesmo time do outro ===== */
const ECY=7.0,ERX=4.5,ERY=5.7,ECX=i=>[(i-1.5)*2.35,1.75,4.9-Math.abs(i-1.5)*.55];
const ESPE={sol:[-.45,.62,.64],raioSombra:15,n:620,nobj:6,tamA:[384,512],
malha(M){const S=Math.sin,C_=Math.cos,el=(a,k=1,z=0)=>[S(a)*ERX*k,ECY+C_(a)*ERY*k,z];
 M.usa(1).torno([[0,0],[90,0]],64);
 for(let i=0;i<4;i++)M.usa(2).torno([[6.6-i*.9,i*.22],[6.6-i*.9,(i+1)*.22],[5.6-i*.9,(i+1)*.22]],56,{rep:50});
 const an=(k,z,n=88)=>Array.from({length:n},(_,i)=>el(i/n*6.2832,k,z));M.usa(3).tubo(an(1.06,-.05),.40,12,1);M.usa(4).tubo(an(1.0,.28),.09,7,1);M.tubo(an(1.115,.22),.08,7,1);
 // penas de aço nos dois lados
 for(const s of[-1,1])for(let c=0;c<2;c++)for(let i=0;i<11;i++){const q=i/10,a=s*(Math.PI*.93-q*Math.PI*.62),b=el(a,1.09,-.15-c*.22),L=(2.6+1.9*S(q*2.6+.4))*(c?.72:1.),d=v3.n([s*(.55+.45*q),.35+.75*q,0]),nx=[-d[1]*s,d[0]*s,0],P=[];for(let j=0;j<=9;j++){const u=j/9;P.push([b[0]+d[0]*L*u+nx[0]*-u*u*1.1,b[1]+d[1]*L*u+nx[1]*-u*u*1.1,b[2]-u*.55])}M.usa(5,i%2);for(let j=0;j<9;j++){const w=u=>.36*Math.pow(S(Math.PI*Math.min(1,u*.86+.14)),.7)*(1-u*.35),u0=j/9,u1=(j+1)/9,e=(k,u,g)=>{const t=v3.n(v3.s(P[Math.min(9,k+1)],P[Math.max(0,k-1)])),m=[-t[1],t[0],0];return[P[k][0]+m[0]*w(u)*g,P[k][1]+m[1]*w(u)*g,P[k][2]+(g?0:.09)]};for(const g of[-1,1])M.quad(e(j,u0,0),e(j,u0,g),e(j+1,u1,g),e(j+1,u1,0),[[0,u0],[1,u0],[1,u1],[0,u1]])}}
 // gema do alto, cabo em T e gemas dos lados
 M.poe().em([0,ECY+ERY*1.06,.12],[Math.PI/2,0,0]);M.usa(4).torno([[0,-.2],[.95,-.1],[1.0,.12],[.8,.24],[0,.24]],24,{});M.tira();M.poe().em([0,ECY+ERY*1.06,.42]);M.usa(6).em([0,-.75,.12]).cristal(.68,1.75,.5,8);M.tira();for(const s of[-1,1]){M.poe().em([s*ERX*1.06,ECY,.28]);M.usa(4).em([0,-.72,0]).cristal(.44,1.44,.5,4);M.usa(6).em([0,.12,.13]).cristal(.32,1.2,.5,6);M.tira()}
 M.poe().em([0,0,-.05]);M.usa(4).torno([[1.5,.88],[1.1,1.0],[.5,1.15],[.42,1.6]],12,{rep:8});M.em([0,1.05,0]).caixa(2.3,.42,.62,.9);M.tira();
 // o vidro, em cacos
 M.usa(7);const N=22,A=8;for(let j=0;j<A;j++)for(let i=0;i<N;i++){const r0=j/A,r1=(j+1)/A,a=i/N*6.2832,b=(i+1)/N*6.2832,u=[M.rnd(),M.rnd()],k=[el(a,r0,.12),el(b,r0,.12),el(b,r1,.12),el(a,r1,.12)],w=[M.rnd(),M.rnd()];for(const p of[k[0],k[1],k[2]])M.v(p,[0,0,1],u);for(const p of[k[0],k[2],k[3]])M.v(p,[0,0,1],w)}
 M.usa(13);for(let i=0;i<14;i++)estilha(M,el(i/14*6.2832,.01,.12),el(i/14*6.2832,1,.12),el((i+1)/14*6.2832,1,.12),6);
 M.usa(8);M.quad([-ERX,ECY-ERY,-.35],[ERX,ECY-ERY,-.35],[ERX,ECY+ERY,-.35],[-ERX,ECY+ERY,-.35]);
 // cartas do time: obj 1..4 (frente virada para a camera)
 for(let i=0;i<4;i++){M.usa(9,i,1+i);M.quad([-.98,-1.3,.05],[.98,-1.3,.05],[.98,1.3,.05],[-.98,1.3,.05],[[0,1],[1,1],[1,0],[0,0]]);M.usa(10,i,1+i);M.poe().em([0,-1.36,-.05]);M.caixa(2.08,.08,.16);M.em([0,2.64,0]).caixa(2.08,.08,.16);M.tira();for(const s of[-1,1]){M.poe().em([s*1.02,-1.36,-.05]);M.caixa(.08,2.72,.16);M.tira()}M.usa(11,i,1+i).quad([.98,-1.3,-.03],[-.98,-1.3,-.03],[-.98,1.3,-.03],[.98,1.3,-.03])}
 for(let i=0;i<16;i++){const s=i%2?1:-1,z=-3-((i>>1)*3.4),x=s*(9+(i>>1)*.9);M.poe().em([x,-.1,z]);M.usa(2).caixa(1.4,.6,1.4);M.usa(12).em([0,.6,0]).cristal(.62,6.5+(i%3)*1.4,.15,6);M.tira()}},
objs(t,q){const o=[];for(let i=0;i<4;i++){const p=ECX(i),g=(q.vira||[])[i]||0;o.push(m4.trs([p[0],p[1]+Math.sin(t*1.2+i*.9)*.09,p[2]],[-.05,-(i-1.5)*.10+g*Math.PI*2,0],1-.10*Math.sin(Math.min(1,g)*Math.PI)))}return o},
wgsl:PREMIO_FX+COMUM3+ESTIL+/*wgsl*/`
const CI=vec3f(.12,.80,1.);const PR=vec3f(.62,.80,1.);const VE=vec3f(1.,.10,.22);
fn semSombra(m:u32)->bool{return (m==1u)||(m==7u)||(m==8u);}
fn desloca(w:vec4f,id:u32,uv:vec2f)->vec4f{var p=w;let m=id&255u;if((m==7u)&&(U.ex[0].z>0.)){return vec4f(0.,-300.,0.,1.);}if(m==13u){return voaE(p.xyz,cenE(uv),vec3f(0.,7.,0.),uv);}return p;}
fn hor()->vec3f{return vec3f(.010,.060,.085);}fn zen()->vec3f{return vec3f(.003,.006,.016);}
fn corSol(p:vec3f)->vec3f{return vec3f(.78,1.0,1.25)*1.05;}
fn ambiente(n:vec3f,p:vec3f)->vec3f{return mix(hor()*.7,zen()*2.+hor()*.7+vec3f(.010,.014,.020),n.y*.5+.5)+CI*.05*sat(-n.z*.7+.2);}
fn ceu(d:vec3f,rug:f32)->vec3f{let t=U.cam.w;let y=abs(d.y);var c=mix(hor()*1.3,zen(),pow(sat(y*1.6),.5));c+=CI*.10*exp(-y*9.);if(rug>1.){return c;}let e=vec3f(d.x,y,d.z);let n=fbd(e,.5,vec2f(t*.003,0.));let m=fbd(e,1.3,vec2f(n*.5,-t*.004));c+=mix(CI*.6,vec3f(.35,.30,1.),n)*pow(n*.5+m*.55,3.4)*.42*sm(1.,.05,y);c+=vec3f(.85,.95,1.1)*(estrela(e,26.)+estrela(e.zyx,41.)*.7)*sm(.02,.2,y)*1.4;return c;}
fn nevoa(c:vec3f,p:vec3f,v:vec3f)->vec3f{let d=distance(p,U.cam.xyz);return mix(c,ceu(-v,3.),sat(1.-exp(-max(d-24.,0.)*.016)));}
fn oval(p:vec2f)->f32{return length((p-vec2f(0.,7.))/vec2f(4.5,5.7));}
fn carta(i:u32,q:vec2f,esp:f32)->vec4f{var u=q/vec2f(1.96,2.6)+.5;if((min(u.x,u.y)<0.)||(max(u.x,u.y)>1.)){return vec4f(0.);}if(esp>.5){u.x=1.-u.x;}let c=textureSampleLevel(ia,sl,vec2f(u.x,1.-u.y),i32(U.est[i].x+.5),0.).rgb;return vec4f(c*c,1.);}
// o outro lado do vidro: as cartas do bot, a agua e o ceu de la
fn outro(o:vec3f,d:vec3f)->vec3f{let t=U.cam.w;var c=ceu(d,0.)*1.5;let fb_=fbd(vec3f(d.x,abs(d.y),d.z),.9,vec2f(t*.01,.4));c+=CI*pow(fb_,3.)*.35;if(d.y<0.){let s=(.9-o.y)/d.y;let p=o+d*s;c=mix(ceu(vec3f(d.x,-d.y,d.z),0.)*.8,c,.35)+CI*.05*exp(-length(p.xz)*.1);}var z=1e3;
 for(var i=0u;i<4u;i++){let x=(f32(i)-1.5)*2.12;let pz=-2.2+abs(f32(i)-1.5)*.5;let s=(pz-o.z)/min(d.z,-.01);let p=o+d*s;let q=(p.xy-vec2f(x,6.9+.10*sin(t*1.2+f32(i)*.9)))/1.02;let k=carta(i,q,1.);let g=max(abs(q.x)/1.0,abs(q.y)/1.32);if(k.a>.5){let l=dot(k.rgb,vec3f(.3,.6,.1));var m=mix(vec3f(l)*vec3f(.35,.85,1.05),k.rgb*vec3f(.45,.8,1.),.45)*.62;m+=VE*l*.35*sm(.4,1.3,length(q));let ab=U.est[i].y;c=mix(c,m,ab);}c+=CI*ga(g-1.02,.045)*step(g,1.2)*.9*U.est[i].y;}
 return c;}
fn luzF(p:vec3f,n:vec3f)->vec3f{let O=vec3f(0.,7.,1.);let l=O-p;let d=length(l);return mix(CI,PR,.5)*(sat(dot(n,l/d)*.7+.3)*(14.+40.*U.ex[1].x+60.*U.ex[1].y)/(9.+d*d))*step(-.6,p.z+n.z);}
fn mater(s:S,n:vec3f,v:vec3f,m:u32,k:u32)->Mt{let t=U.cam.w;let L=luzF(s.p,n);let ca=U.ex[1].x;
 if(m==1u){ // agua parada
  let w=(grao(s.p.xz*.05+vec2f(t*.004,t*.006),5.)+grao(s.p.xz*.13-vec2f(t*.008,0.),3.))*.045;let nn=normalize(vec3f(w.x,1.,w.y));let r=reflect(-v,nn);var o=mt(vec3f(.004,.010,.014),nn,.9);var c=ceu(r,0.);
  // reflexo do espelho e das cartas na agua
  if(r.z<0.){let z=(0.12-s.p.z)/r.z;let q=s.p+r*z;let e=oval(q.xy);let on=step(U.ex[0].z,.001);c=mix(c,(CI*.35+outro(q,r)*.8)*on+vec3f(1.,.95,.9)*U.ex[1].y,sm(1.,.98,e)*step(0.,z));c+=PR*ga(e-1.06,.05)*.45*step(0.,z);for(var i=0u;i<4u;i++){let x=(f32(i)-1.5)*2.35;let pz=4.9-abs(f32(i)-1.5)*.55;let y=(pz-s.p.z)/r.z;if(y>0.){let q2=s.p+r*y-vec3f(x,1.75,pz);let ck=carta(i,q2.xy,0.);c=mix(c,ck.rgb*.7,ck.a*U.est[i].y);}}}
  let fr=.25+.75*pow(1.-sat(dot(nn,v)),3.);o.luz=c*fr;let rr=length(s.p.xz);o.luz+=CI*(ga(rr-(U.ex[2].y)*14.,.5)*exp(-U.ex[2].y*2.4)*step(.001,U.ex[2].y)*1.4);o.oc=.3;return o;}
 if(m==2u){var o=laje(s,n,vec3f(.050,.066,.080),vec3f(.130,.160,.185),vec2f(1.4,1.));o.rug=.4;o.luz=o.cor*L*1.5;return o;}
 if(m==3u){var o=aco(s,n,vec3f(.40,.45,.52));o.luz=o.cor*L*.8;return o;}
 if(m==4u){var o=ouro(s,n);o.luz=o.cor*(L*.7+.03);return o;}
 if(m==5u){var o=aco(s,n,vec3f(.50,.56,.64));let b=.6+.4*sin(s.uv.x*60.+s.uv.y*14.);o.cor*=.55+.5*b*(1.-s.uv.x*.4);o.rug=.34;o.luz=o.cor*L*.5+CI*ga(s.uv.x-1.,.10)*(.10+.6*ca);return o;}
 if(m==6u){return gema(s,n,v,CI,.9+ca*1.4+.15*sin(t*2.));}
 if(m==13u){let g=norE(s,v);let T=U.ex[0].z;var o=mt(vec3f(.01),g,.05);let bo=sm(.10,.55,distance(s.lo,cenE(s.uv)));o.luz=ceu(reflect(-v,g),0.)*1.3+mix(CI,PR,rnE(s.uv).z)*(.05+.25*pow(1.-sat(dot(g,v)),2.)+bo*.45+.5*exp(-T*3.))+vec3f(.9,1.,1.)*briE(s,g,v);return o;}
 if(m==7u){var o=mt(vec3f(.01),n,.05);let T=U.ex[0].z;if(T>0.){o.luz=ceu(reflect(-v,n),0.)*1.5+mix(CI,PR,s.uv.x)*(.35+2.*exp(-T*2.));o.met=.6;o.cor=vec3f(.5,.7,.8);return o;}
  let e=oval(s.p.xy);let on=sm(.0,1.,U.ex[0].y);let on2=nz(s.p.xy*.05+vec2f(t*.01,-t*.013));let rd=normalize(-v+vec3f((on2.r-.5)*.05,(on2.g-.5)*.05,0.));var c=outro(s.p,rd);
  // rachaduras a partir do centro
  let q=s.p.xy-vec2f(.4,6.6);let r=length(q);let a=atan2(q.y,q.x);let w=nz(q*.07+.4);let ra=abs(fract((a+.5*(w.r-.5))/TAU*13.)-.5)/13.*TAU*r;let an=min(abs(r-1.1-.5*w.g),min(abs(r-2.4-.8*w.b),abs(r-4.-.9*w.r)))+step(.6,fract(a/TAU*8.+floor(r)*.37))*.6;let al=U.ex[0].x;let cr=(ga(ra,.022)+ga(an,.024))*sm(al*7.,al*7.-1.2,r)*step(.01,al);c*=1.-.35*sat(cr);
  o.luz=c+CI*pow(sat(e),14.)*(.5+ca*1.2)+vec3f(.9,1.,1.)*cr*(1.1+2.5*ca)+CI*ca*ca*.9*exp(-r*.3)+vec3f(1.)*ga(fract((s.p.x+s.p.y*.5)*.045-t*.045)-.5,.012)*.16*step(e,1.);let bo=pow(1.-sat(dot(n,v)),3.);o.luz+=CI*bo*.4;o.oc=.2;return o;}
 if(m==8u){let e=oval(s.p.xy);if(e>1.){discard;}var o=mt(vec3f(0.),n,1.);let w=nz(vec2f(atan2(s.p.x,s.p.y-7.)/TAU*3.+t*.03,e*.5-t*.12)).r;let an=atan2(s.p.x,s.p.y-7.)/TAU;let r1=nz(vec2f(an*4.+t*.02,.12/(e+.12)+t*.10)).r;let r2=nz(vec2f(an*9.-t*.03,.3)).g;o.luz=mix(CI*.22,PR*.55,w)*(.12+.9*pow(r1,3.)*2.)+mix(CI,PR,r2)*pow(r2,4.)*1.6*sm(1.,.1,e)+vec3f(.8,1.,1.)*exp(-e*6.)*1.1;o.oc=0.;return o;}
 if(m==9u){let c=carta(k,(vec2f(s.uv.x,1.-s.uv.y)-.5)*vec2f(1.96,2.6),0.);var o=mt(vec3f(.02),n,.3);let ab=U.est[k].y;let u=s.uv;o.luz=mix(PR*.05,c.rgb*.88,ab)+PR*(1.-sm(0.,.03,min(min(u.x,1.-u.x),min(u.y,1.-u.y))))*.3+vec3f(1.)*U.est[k].z;return o;}
 if(m==10u){var o=ouro(s,n);if(k>0u){o=aco(s,n,vec3f(.55,.62,.70));}o.luz=o.cor*(L*.6+.05)+CI*.05;return o;}
 if(m==11u){var o=mt(vec3f(.03,.06,.08),n,.4);let q=abs(s.uv-.5);o.luz=CI*(ga(max(q.x,q.y)-.42,.015)+ga(q.x+q.y-.28,.02))*.8;return o;}
 var o=gema(s,n,v,mix(CI,vec3f(.3,.35,.9),.35),.10+.10*sin(t+s.p.x));o.cor=vec3f(.03,.07,.10);return o;}
fn par(i:u32,t:f32)->P{let n=f32(i);let a=h3(n);let b=h3(n+500.);var p=nada();let O=U.ex[3].xyz;
 if(i<320u){return festa(i,t,O,U.ex[1].y,mix(CI,PR,.65)+.1,U.ex[3].w,1.);}
 if(i<470u){let L=7.+6.*a.z;let q=fract(t/L+a.x);p.o=vec3f((b.x-.5)*30.,.1+11.*q,-10.+17.*b.y);p.r=vec2f(.018+.04*b.z*b.z);p.t=1.;p.c=mix(CI*1.8,PR*2.,step(.5,a.y));p.f=sin(q*PI)*.9;return p;}
 if(i<500u){let g=TAU*a.x+t*.006;let r=12.+16.*b.x;p.o=vec3f(sin(g)*r,.5+.6*a.z,cos(g)*r-4.);p.r=vec2f(6.+4.*b.y,.8+.5*b.y);p.t=0.;p.c=hor()*2.2;p.s=n;p.f=.35;return p;}
 let q=U.ex[2].y;let C=vec3f(U.ex[2].zw,.8);if(i==500u){return anel(q,C,6.,CI);}return faisca(n,q,C,7.,CI,vec3f(1.));}
fn desenha(s:Q)->vec4f{if(s.t.x<.5){return nuvem(s,zen()*1.5);}return desenhaFesta(s);}
`};





const zero20=()=>Array.from({length:20},()=>[0,0,0,0]);
function qSobre(t,{n=8,rec=23,fogo=1,horda=0,carga=0,festa=0,boom=[-9,0],cura=0,puxa=0,trem=0,pT=-1,rot=0,z=0,ap=0}={}){const a=.35+rot+Math.sin(t*.13)*.05,d=21.5+z*16-ap*3,y=chaoS(0,0),b=espN(Math.max(0,boom[0]));
 return{olho:[Math.sin(a)*d,5.6+z*11+ap*.8+Math.sin(t*.3)*.1,Math.cos(a)*d],alvo:[0,5.6+ap*.4,0],fov:.76,foco:[0,2,0],est:zero20(),rec,puxa,trem,ex:[[n,fogo,0,horda],[carga,festa,cura,chaoS(b[0],b[2])],[boom[0],boom[1],b[0],b[2]],[0,6.4,0,pT]]}}
function qMuta(t,{regra=6,carga=0,festa=0,boom=0,some=0,racha=0,burst=0,reag=0,rea=-30,pT=-1,rot=0,z=0,ap=0}={}){const a=Math.sin(t*.17)*.10+rot,d=19.5+z*9-ap*2.6;return{olho:[Math.sin(a)*d,6.4+z*5,Math.cos(a)*d],alvo:[0,5.5,0],fov:.76,foco:[0,4,0],est:zero20(),rea,ex:[[regra,0,boom,reag],[carga,festa,0,0],[0,burst,some,racha],[0,5.8,.8,pT]]}}
function qDia(t,{n=6,dia=.35,carga=0,festa=0,petala=0,gira=0,burst=[-9,0],trem=0,pT=-1,rot=0,z=0,ap=0}={}){const a=.16+Math.sin(t*.15)*.06+rot,d=19.5+z*13-ap*3.2,k=burst[0]/30*Math.PI*2-gira;return{olho:[Math.sin(a)*d,4.6+z*2+ap*1.4,Math.cos(a)*d],alvo:[0,5.9+ap*.5,-1.4],fov:.78,foco:[0,4,0],est:zero20(),gira,petala,trem,ex:[[n,dia,0,0],[carga,festa,0,0],[burst[0],burst[1],Math.sin(k)*5.4,DCY+Math.cos(k)*5.4],[0,DCY,0,pT]]}}
function qSorte(t,{dados=[],carga=0,festa=0,boom=0,ouro=-20,giroOuro=0,burst=0,trem=0,pT=-1,rot=0,z=0,ap=0}={}){const a=Math.sin(t*.16)*.05+rot,d=19+z*6-ap*2;const q={olho:[Math.sin(a)*d,10.5+z*5-ap*3.5,Math.cos(a)*d],alvo:[0,2.7+ap*2.0,-.4],fov:.76,foco:[0,2,0],est:zero20(),dados,ouro,giroOuro,trem,ex:[[0,0,boom,0],[carga,festa,0,0],[0,burst,0,0],[0,5,1.2,pT]]},o=SORTE.objs(t,q);for(let i=0;i<8;i++){const x=dados[i]||{e:0,k:0,ap:0,br:0,q:0};q.est[i]=[x.k,x.ap||0,x.br||0,x.q||0];q.est[8+i]=[o[i][12],o[i][13],o[i][14],x.br||0]}return q}
function qEspe(t,{time=[0,1,2,3],ap4=[1,1,1,1],br=[0,0,0,0],vira=[0,0,0,0],racha=0,carga=0,festa=0,boom=0,burst=[0,.0,6.6],pT=-1,rot=0,z=0,ap=0}={}){const a=Math.sin(t*.15)*.10+rot,d=19.5+z*8-ap*2.6,q={olho:[Math.sin(a)*d,4.4+z*2+ap*1.4,Math.cos(a)*d],alvo:[0,5.7+ap*.8,0],fov:.80,foco:[0,4,0],est:zero20(),vira,ex:[[racha,1,boom,0],[carga,festa,0,0],[0,...burst],[0,ECY,.6,pT]]};for(let i=0;i<4;i++)q.est[i]=[time[i],ap4[i],br[i],0];return q}


/* ===== interface dos lobbies: dados reais (api A, vinda do jogo) ===== */
let A=null,root=null,modo="",E=null,vez=0,ses=0,T0=performance.now(),Q=null,ocup=false,H=null,D=null,ult=0,oc=0,rodando=0,IMGS=null;
const $=s=>root.querySelector(s),dorme=ms=>new Promise(r=>setTimeout(r,ms)),lerp=(a,b,k)=>a+(b-a)*k,suave=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},agora=()=>(performance.now()-T0)/1000;
const vivo=()=>!!root&&root.isConnected,leve=()=>A.leve(),IM=k=>A.img(k),esc=t=>A.esc(t);
const DEFS={torre:()=>TORRE,boss:()=>BOSSM,portao:()=>PORTAO,mascara:()=>MASCARA,sobre:()=>SOBRE,mut:()=>MUTA,dia:()=>DIA3,sorteio:()=>SORTE,espelho:()=>ESPE};
const MODOS=["torre","sobre","boss","mut","dia","sorteio","espelho"],NIV=n=>"nível <b>"+n+"</b>";
/* ---- motor: uma cena por vez; sem WebGPU, a mesma tela com a cena em imagem parada ---- */
async function imagens(n){if(n==="sorteio"){SORTE.imgA=M5.sorteio.N.map(k=>IM(k+"_f"));return}if(n==="espelho"){ESPE.imgA=M5.espelho.K.map(k=>IM(k+"_s")||IM(k+"_f"));return}
 if(n!=="boss"&&n!=="mut")return;if(!IMGS)IMGS=fetch(A.midia.img).then(r=>{if(!r.ok)throw Error("imagens");return r.json()}).catch(e=>{IMGS=null;throw e});const j=await IMGS;BOSSM.imgA=j.bossA;BOSSM.imgB=j.bossB;MUTA.imgA=j.mut}
async function abreCena(n){const eu=++vez,velho=E,old=[...$("#p3-cena").children];E=null;
 if(A.ultra()&&!A.ruim[n]){const c=document.createElement("canvas");$("#p3-cena").append(c);
  try{await imagens(n);const d=await A.dev();if(eu!==vez||!vivo()){c.remove();return}const e=await cena3D(d,c,DEFS[n](),x=>{A.ruim[n]=1;if(E===e&&vivo())parada(n)});if(eu!==vez||!vivo()){e.dispose();c.remove();return}E=e;await e.quadro(agora(),Q(0)).catch(()=>{});c.classList.add("on")}
  catch(x){try{console.warn("ultra lobby",n,x)}catch(_){}A.ruim[n]=1;c.remove();if(eu===vez&&vivo())parada(n)}}else parada(n);
 setTimeout(()=>{if(velho)velho.dispose();old.forEach(o=>o.remove())},520)}
function parada(n){const v=E;E=null;const i=new Image;i.alt="";i.src=A.midia.par[n];$("#p3-cena").append(i);const f=()=>{i.classList.add("on");if(v)setTimeout(()=>v.dispose(),600)};i.onload=f;if(v)i.onerror=()=>v.dispose()}
function laco(a){if(!vivo()||A.fora()){rodando=0;return fecha()}requestAnimationFrame(laco);const dt=ult?Math.min(.05,(a-ult)/1000):0;if(ult&&E)E.ritmo(a-ult);ult=a;anima(dt);if(!Q)return;const q=Q(dt);if(E&&oc<3&&!document.querySelector("#surc:not(.cer)")){oc++;const e=E,f=()=>oc--;try{e.quadro(agora(),q).then(f,f)}catch(x){oc--}}marca()}
function fecha(){ses++;vez++;AN.length=0;toque=null;const e=E;E=null;Q=null;oc=0;if(e)try{e.dispose()}catch(x){}if(root)root.remove();root=null;modo=""}
const AN=[];/* números animados: anda(ms, k=>...) */
function anda(ms,f,cv=suave){return new Promise(r=>AN.push({t:0,ms:leve()?1:ms,f,cv,r}))}
function anima(dt){for(let i=AN.length-1;i>=0;i--){const x=AN[i];if(!x)continue;x.t+=dt*1000;const k=Math.min(1,x.t/x.ms);x.f(x.cv(k),k);if(k>=1){AN.splice(i,1);x.r()}}}
let bal=0;const treme=f=>bal=Math.max(bal,f);const abalo=q=>{if(bal>.002){const t=agora();q.olho=[q.olho[0]+Math.sin(t*83)*bal*.22,q.olho[1]+Math.cos(t*71)*bal*.22,q.olho[2]];bal*=.90}return q};
const retrato=()=>innerWidth/innerHeight<.95;const desl=()=>retrato()?[-.03,.26]:innerWidth<1100?[.24,0]:[.20,0];
function marca(){const m=$("#p3-time3d");if(m.hidden)return;if(!E||!S.pos){m.style.opacity=0;return}const p=E.tela(S.pos);if(!p){m.style.opacity=0;return}const x=Math.max(76,Math.min(innerWidth-76,p[0]*innerWidth)),y=p[1]*innerHeight,k=Math.max(.55,Math.min(1,22/p[2]));m.style.opacity=S.longe>.5?0:1;m.style.transform=`translate(${x}px,${y}px) translate(-50%,-190%) scale(${k})`}
async function faixa(a,b,cl="",ms=1100){if(!vivo())return;const f=$("#p3-faixa");f.className=cl;f.children[0].textContent=a;f.children[1].textContent=b;f.style.opacity=1;if(leve()){await dorme(ms);f.style.opacity=0;return}f.children[1].animate([{transform:"scale(2.8)",opacity:0},{transform:"scale(.95)",opacity:1,offset:.65},{transform:"scale(1)",opacity:1}],{duration:360,easing:"cubic-bezier(.5,0,.2,1)"});f.children[0].animate([{transform:"translateX(-120px)",opacity:0},{transform:"none",opacity:1}],{duration:300,delay:140,fill:"backwards"});await dorme(ms);if(!vivo())return;await f.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-30px)"}],{duration:260,fill:"none"}).finished.catch(()=>{});f.style.opacity=0}
const mostra=on=>{if(!vivo())return;$("#p3-painel").classList.toggle("p3oculto",!on);for(const i of["#p3-alt","#p3-rota"])$(i).style.opacity=on?1:.25};
function clarao(f,ms=420){if(leve()||!vivo())return;$("#p3-corte").animate([{opacity:Math.min(1,f)},{opacity:0}],{duration:ms,easing:"ease-out"})}
/* ---- pedaços do painel ---- */
const face=(k,hp)=>k&&k!=="none"&&IM(k+"_f")?"<i"+(hp===0?" class='p3x'":"")+" title='"+esc(A.nome(k))+"'><img src='"+IM(k+"_f")+"' alt='"+esc(A.nome(k))+"'>"+(hp>0?"<u>"+hp+"</u>":"")+"</i>":"<i class='p3v'>?</i>";
/* time com líder; com a corrida andando, quem caiu fica apagado e o HP de cada um aparece */
const faces=(L,c)=>"<span class='p3time'>"+(L||[]).map((k,i)=>face(k,c&&i?(c.vivos&&!c.vivos.includes(k)?0:c.car&&c.car.hp&&c.car.hp[k]!=null?c.car.hp[k]:undefined):undefined)).join("")+"</span>";
const regra=(i,t)=>"<li><img src='"+(IM(i)||"")+"' alt=''>"+t+"</li>",bt=(a,t,c="p3fan")=>"<button class='"+c+"' data-a='"+a+"'>"+t+"</button>";
const acoes=()=>(D?D.bt:[]).map(([t,f,c],i)=>t==="Ranking"?"":bt("b"+i,t,c?"p3lam":"p3fan")).join("");
function rodape(){if(!D)return"";const r=D.bt.findIndex(b=>b[0]==="Ranking");return"<p class='p3rec'>"+D.rec+"</p><div class='p3link'>"+bt("como","Como funciona","")+(r>=0?bt("b"+r,"Ranking",""):"")+"</div>"}
function pinta(tarja,h1,nome,sub,meio,bot){$("#p3-painel").innerHTML="<span class='p3tarja'>"+tarja+"</span><h1 class='p3t"+(nome?" nome":"")+"'>"+h1+"</h1><p class='p3sub'>"+sub+"</p>"+meio+"<div class='p3acoes'>"+bot+"</div>"+rodape()}
function painel(){if(!vivo())return;if(!A.conta()||!H){const x=A.aviso();$("#p3-painel").innerHTML="<span class='p3tarja'>Modo PvE</span><h1 class='p3t nome'>"+A.nomes[modo]+"</h1><p class='p3sub'>"+x+"</p>";$("#p3-alt").hidden=$("#p3-rota").hidden=true;return}
 $("#p3-alt").hidden=modo!=="torre";$("#p3-rota").hidden=modo!=="boss";modo==="torre"?painelTorre():modo==="boss"?painelBoss():M5[modo].painel()}
function como(){const c=A.como(modo),X=(H&&H.xp)||{},i=$("#p3-info");i.firstChild.innerHTML="<h2 class='p3t'>"+A.nomes[modo]+"</h2><ul>"+c.regras.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul><h3>Recompensas</h3><p>"+(D?D.pr:"")+"<br>"+c.maestria+"</p><h3>Limite de EXP</h3><p>Hoje "+A.num(X.hoje||0)+" / "+A.num(X.teto_dia||0)+" · na semana "+A.num(X.semana||0)+" / "+A.num(X.teto_semana||0)+"</p><div class='p3acoes'>"+bt("fechainfo","Fechar")+"</div>";i.classList.add("on");i.querySelector("button").focus({preventScroll:true})}
/* ================= TORRE ================= */
const S={n:0,vence:0,ver:0,alvo:0,longe:0,longeA:0,verm:0,rot:0,rotA:0,bur:[0,0,1,0],hit:Array(15).fill(0),lit:Array(15).fill(0),pos:null,cam:1};
const NIVEL=n=>n<5?"Médio":n<10?"Difícil":"Extremo",MODCH={5:[["ui_hpm","+50 de HP e 1 modificador cada"],["ui_pers","3 personagens"]],10:[["ui_hpm","+100 de HP e 1 modificador cada"],["ui_pers","3 personagens"]],15:[["ui_hpm","+150 de HP e 2 modificadores cada"],["ui_pers","3 personagens"]]};
const nTorre=()=>H&&H.torre.corrida?H.torre.corrida.n:0;
function qTorre(dt){S.ver+=(S.alvo-S.ver)*Math.min(1,dt*(S.cam?3.2:5));S.longe+=(S.longeA-S.longe)*Math.min(1,dt*2.4);S.rot+=(S.rotA-S.rot)*Math.min(1,dt*5);const pr=S.alvo<15&&TBOSS(Math.round(S.alvo))&&Math.round(S.alvo)>=S.n&&S.longeA<.5?1:0;S.verm+=(pr-S.verm)*Math.min(1,dt*1.8);if(S.bur[1]>0){S.bur[1]+=dt;if(S.bur[1]>2.8)S.bur[1]=0}for(let k=0;k<15;k++)S.hit[k]=Math.max(0,S.hit[k]-dt*1.1);
 const q=camTorre(S.ver,agora(),{z:S.longe,vence:S.vence,verm:S.verm*(1-S.longe),rot:S.rot});q.est=q.est.map((_,k)=>k<15?[S.lit[k],TBOSS(k)?1:0,k==S.n&&S.vence>=S.n-.05?1:0,S.hit[k]]:[0,0,0,0]);q.ex[2]=S.bur;q.ex[0][3]=S.n>=15?1:0;S.pos=torreMarca(S.vence).map((v,i)=>i==1?v+.7:v);const d=desl();q.desl=[d[0]*(1-S.longe*.35),d[1]];return abalo(q)}
const reservas=c=>(c.elenco||c.time).filter(k=>!c.time.includes(k));
function painelTorre(){const T=H.torre,c=T.corrida,v=Math.round(S.alvo),a=v+1,ch=TBOSS(v),feito=v<S.n,cur=v===S.n;
 pinta(ch?"Chefe da Torre":"Torre de Ânima",(ch?"Chefe":"Andar")+" "+a,0,"de 15 · "+(feito?"andar vencido":"adversário no "+NIV(NIVEL(v))+(a===5||a===10?" · vencer dá +50 de HP máximo e 1 vaga na equipe":a===14?" · vencer abre 1 vaga na equipe":"")),
  (cur&&c?"<p class='p3lbl'>Seu time</p><div class='p3times' style='margin-top:8px'>"+faces(c.time)+"</div>"+(c.falhas==null?"":"<p class='p3reg'>"+(reservas(c).length?"Reservas: <b>"+reservas(c).map(k=>esc(A.nome(k))).join(", ")+"</b> · ":"")+"Derrotas: <b>"+c.falhas+" de "+c.falhas_max+"</b>"+(c.hpj?" · Bônus: <b>+"+c.hpj+" de HP máximo</b>":"")+"</p>"+(c.vagas?"<p class='p3reg'><b>"+(c.vagas===1?"1 vaga aberta":c.vagas+" vagas abertas")+" na equipe</b></p>":"")):"")+(ch&&!feito?"<ul class='p3regras'>"+MODCH[a].map(m=>regra(...m)).join("")+"</ul>":""),cur?acoes():bt("volta",c?"Voltar ao meu andar":"Voltar"));
 const al=$("#p3-alt");al.style.setProperty("--p",(S.n/14.6*100)+"%");if(!al.children.length)for(let k=0;k<15;k++){const b=document.createElement("button");b.textContent=k+1;b.setAttribute("aria-label",(TBOSS(k)?"Chefe do andar ":"Andar ")+(k+1));b.onclick=()=>{if(!ocup)vai(k)};al.append(b)}[...al.children].forEach((b,k)=>b.className=(TBOSS(k)?"c ":"")+(k<S.n?"v ":"")+(k===v?"a":""))}
function vai(k){S.longeA=0;S.alvo=Math.max(0,Math.min(14,k));S.rotA=0;painel()}
function poeTorre(n){n=Math.max(0,Math.min(14,n));S.n=n;S.vence=n;S.alvo=n;S.lit=S.lit.map((_,k)=>k<n?1:0)}
async function venceTorre(p){const k=Math.max(0,p.rodada-1),ch=TBOSS(k),v=vivoEm();S.hit[k]=1;S.bur=[k*TFH,.001,1,ch?1:0];treme(ch?1.6:.8);clarao(ch?.5:.28);anda(700,x=>S.lit[k]=x);await faixa(ch?"Chefe derrotado":"Vitória","Andar "+(k+1),"",ch?1500:950);if(!v())return;
 if(k===14){S.n=15;S.cam=0;S.longeA=.12;S.alvo=16.2;await dorme(1500);S.cam=1;return}
 S.n=k+1;S.cam=0;const v0=S.ver;await anda(2500,x=>{S.vence=k+x;S.alvo=lerp(v0,k+1,suave(x*1.08))});S.vence=k+1;S.cam=1;S.alvo=k+1;treme(.25);if(v()&&TBOSS(k+1)){treme(1.2);await faixa("Perigo","Chefe "+(k+2),"per",1300)}}
/* derrota: o andar fica salvo e a vista não desce; na última, a Torre volta ao andar 1 */
async function perdeTorre(p){const v=vivoEm(),de=S.n,c=p.corrida||{};treme(1.4);S.verm=1;await faixa("O time caiu","Andar "+(de+1),"per",1100);if(!v())return;
 if(!c.fim)return faixa("Andar "+(de+1)+" salvo",c.falhas==null?"Tente de novo":"Derrota "+c.falhas+" de "+c.falhas_max,"",1200);
 S.cam=0;await anda(900+de*330,x=>{S.vence=lerp(de,0,x);S.alvo=S.vence;for(let i=0;i<de;i++)S.lit[i]=S.vence>i+.5?1:0});S.cam=1;poeTorre(0);if(v())await faixa("De volta ao chão","Andar 1","",900)}
/* ================= BOSS RUSH ================= */
const B={n:0,foco:0,alvo:0,longe:1,longeA:1,rot:0,rotA:0,venc:[0,0,0,0,0],trava:[0,1,1,1,1],at:[1,0,0,0,0],hit:[0,0,0,0,0],pontes:[0,0,0,0],bur:[0,0,1,0],pos:null,seg:0};
const BICO=["ui_dmg","ui_bar","ui_ki","ui_arm","ui_hpr"],bMarca=x=>{const i=Math.floor(x),q=x-i,at=k=>v3.a(BPOS[k],[-1.9,.25,3.3]);if(q<.001)return at(Math.min(4,i));if(q<.2)return v3.m(at(i),bossPt(i,0),q/.2);if(q>.8)return v3.m(bossPt(i,1),at(i+1),(q-.8)/.2);const p=bossPt(i,(q-.2)/.6);return[p[0],p[1]+.2,p[2]]};
function qBoss(dt){B.foco+=(B.alvo-B.foco)*Math.min(1,dt*(B.livre?9:2.6));B.longe+=(B.longeA-B.longe)*Math.min(1,dt*1.9);B.rot+=(B.rotA-B.rot)*Math.min(1,dt*5);if(B.bur[1]>0){B.bur[1]+=dt;if(B.bur[1]>3.2)B.bur[1]=0}for(let k=0;k<5;k++)B.hit[k]=Math.max(0,B.hit[k]-dt*1.3);const q=camBoss(B.foco,agora(),{z:B.longe,rot:B.rot});q.est=Array.from({length:20},(_,k)=>k<5?[B.venc[k],B.trava[k],B.at[k],B.hit[k]]:k<9?[B.pontes[k-5],0,0,0]:[0,0,0,0]);q.pontes=B.pontes;if(retrato()&&B.longe>0)q.olho=v3.a(q.alvo,v3.e(v3.s(q.olho,q.alvo),1+B.longe*.75));B.pos=bMarca(B.seg);q.ex=[[B.foco,B.fu||0,0,0],[...B.pos,1],B.bur,[0,0,0,0]];B.pos=[B.pos[0],B.pos[1]+.9,B.pos[2]];S.pos=B.pos;S.longe=B.longe;const d=desl();q.desl=[d[0]*(1-B.longe*(retrato()?1:.55)),d[1]*(1-B.longe*.75)];return abalo(q)}
const chefe=k=>(H&&H.boss.chefes&&H.boss.chefes[k])||{nome:"Chefe "+(k+1),mnome:"",time:[]};
function painelBoss(){const c=H.boss.corrida,k=Math.max(0,Math.min(4,Math.round(B.alvo))),x=chefe(k),f=k<B.n,cur=k===B.n;
 pinta("Chefe "+(k+1)+" de 5",esc(x.nome),1,f?"Chefe derrotado.":cur?"Adversário no "+NIV("Extremo")+(c?" · "+A.num(c.turnos||0)+" turnos até aqui":" · um time só, do começo ao fim"):"Preso até você vencer o chefe anterior.",
  "<div class='p3times'>"+faces((x.time||[]).filter(t=>t&&t!=="none"))+"</div>"+(f||!x.mnome?"":"<ul class='p3regras'>"+regra(BICO[k],esc(x.mnome))+"</ul>")+(cur&&c&&c.time?"<p class='p3lbl'>Seu time</p><div class='p3times' style='margin-top:6px'>"+faces(c.time,c)+"</div>":""),(cur?acoes():bt("volta",c?"Voltar ao meu chefe":"Voltar"))+bt("tudo","Ver o mapa"));
 const r=$("#p3-rota");if(!r.children.length)for(let i=0;i<5;i++){if(i)r.append(document.createElement("u"));const b=document.createElement("button"),q=chefe(i),ft=(q.time||[]).filter(t=>t&&t!=="none");b.innerHTML="<img src='"+(IM((ft[1]||ft[0]||"")+"_f")||"")+"' alt=''>";b.setAttribute("aria-label",q.nome);b.onclick=()=>{if(!ocup)vaiB(i)};r.append(b)}[...r.querySelectorAll("button")].forEach((b,i)=>b.className=i<B.n?"v":i===B.n?"a":"");[...r.querySelectorAll("u")].forEach((u,i)=>u.className=i<B.n?"v":"")}
function vaiB(k){B.longeA=0;B.rotA=0;B.alvo=Math.max(0,Math.min(4,k));painel();$("#p3-painel").classList.remove("p3oculto")}
function poeBoss(n){n=Math.max(0,Math.min(5,n));const m=Math.min(4,n);Object.assign(B,{n,seg:m,alvo:m,livre:0,venc:[0,1,2,3,4].map(i=>i<n?1:0),pontes:[0,1,2,3].map(i=>i<n?1:0),trava:[0,1,2,3,4].map(i=>i>n?1:0),at:[0,1,2,3,4].map(i=>i===n?1:0)})}
async function venceBoss(p){const k=Math.max(0,p.rodada-1),v=vivoEm();if(B.alvo!==k||B.longeA){B.alvo=k;B.longeA=0;await dorme(1300);if(!v())return}B.hit[k]=1;B.bur=[k,.001,1,0];treme(1.8);clarao(.6);anda(1500,x=>B.venc[k]=x,x=>x);anda(900,x=>B.at[k]=1-x);await faixa("Chefe derrotado",chefe(k).nome,"",1500);if(!v())return;
 if(k===4){B.n=5;B.longeA=.35;await dorme(700);return}
 B.n=k+1;B.longeA=.18;anda(1900,x=>B.pontes[k]=x,x=>x);await dorme(leve()?1:1000);B.livre=1;await anda(2600,x=>{B.seg=k+x;B.alvo=k+x});B.livre=0;B.seg=B.alvo=k+1;B.longeA=0;if(!v())return;treme(1.1);anda(1000,x=>B.trava[k+1]=1-x);await dorme(leve()?1:520);treme(1.6);clarao(.3);anda(500,x=>B.at[k+1]=x);if(v())await faixa("Chefe "+(k+2)+" de 5",chefe(k+1).nome,"per",1350)}
async function perdeBoss(){const v=vivoEm();treme(1.5);await faixa("O time caiu","Fim da corrida","per",1200);if(!v())return;B.longeA=1;const n=B.n;B.livre=0;await anda(1100,x=>{for(let i=0;i<4;i++)if(B.pontes[i]>0)B.pontes[i]=1-x;for(let i=0;i<5;i++){if(i<n)B.venc[i]=1-x;B.at[i]=i===0?x:Math.min(B.at[i],1-x);if(i)B.trava[i]=Math.max(B.trava[i],x)}});poeBoss(0);B.longeA=0}
/* melhorias entre os chefes: as três opções vêm do servidor. V={titulo,sub,ops:[[ícone,nome,texto,tem]],rr}, escolhe(i), sorteia(), depois() */
function melhoria(V_,f){const m=$("#p3-melh");m.innerHTML="<h2 class='p3t'>Escolha uma melhoria</h2><p>"+V_.sub+"</p><div></div><div class='p3acoes'></div>";const d=m.children[2],ac=m.children[3];let ja=0;m.classList.add("on");
 V_.ops.forEach((x,i)=>{const b=document.createElement("button");b.className="p3rel";b.innerHTML="<i><img src='"+(IM(x[0])||"")+"' alt=''></i><b class='p3t'>"+esc(x[1])+"</b><span>"+esc(x[2])+(x[3]?"<br><small>"+esc(x[3])+"</small>":"")+"</span>";if(!leve())b.animate([{transform:"translateY(70vh) rotateY(180deg)",opacity:0},{transform:"translateY(-14px) rotateY(0)",opacity:1,offset:.75},{transform:"none"}],{duration:620,delay:i*120,fill:"backwards",easing:"cubic-bezier(.2,.8,.3,1)"});
  b.onclick=async()=>{if(ja)return;ja=1;[...d.children].forEach(o=>{if(o!==b)o.style.opacity=.35});const ok=await f.escolhe(i);if(!vivo())return;if(!ok){ja=0;[...d.children].forEach(o=>o.style.opacity="");return}if(!leve())await b.animate([{transform:"none",filter:"brightness(1)"},{transform:"scale(1.14)",filter:"brightness(1.7)",offset:.5},{transform:"scale(.2) translateY(300px)",opacity:0,filter:"brightness(3)"}],{duration:620,fill:"forwards",easing:"ease-in"}).finished.catch(()=>{});m.classList.remove("on");ok()};d.append(b)});
 const r=document.createElement("button"),q=document.createElement("button");r.className=q.className="p3fan";r.textContent=V_.rr?"Já sorteou nesta fase":"Sortear de novo (1×)";r.disabled=!!V_.rr;r.onclick=async()=>{if(ja)return;ja=1;r.disabled=true;await f.sorteia()};q.textContent="Escolher depois";q.onclick=()=>{if(ja)return;m.classList.remove("on");f.depois()};ac.append(r,q);if(d.firstChild)d.firstChild.focus({preventScroll:true})}
/* ================= PRÊMIO ================= */
const P0=()=>({q:0,carga:0,porta:0,festa:0,ap:0,boom:0,trem:0,esc:0,pT:-1,bur:[0,0]}),P={tp:"torre",est:[],...P0()};let toque=null,pv=0;
const espera=ms=>new Promise(r=>{const t=setTimeout(()=>{toque=null;r()},ms);toque=()=>{clearTimeout(t);toque=null;r()}});
const vivoEm=()=>{const s=ses;return()=>s===ses&&vivo()};
function qPremio(dt){if(P.pT>=0)P.pT+=dt;if(P.bur[1]>0)P.bur[1]+=dt;if(P.boom>0)P.boom+=dt;P.est.forEach(e=>e[1]=Math.max(0,e[1]-dt*2.2));const o={carga:P.carga,festa:P.festa,est:P.est.map(e=>[...e,0,0]),burst:P.bur,pT:P.pT,ap:P.ap};const q=P.tp==="torre"?qPortao(agora(),{...o,porta:P.porta,selos:P.q}):qMascara(agora(),{...o,est:[...o.est],boom:P.boom,tremor:P.trem});q.expo=P.tp==="torre"?lerp(.55,.30,P.esc):lerp(.95,.50,P.esc);if(retrato())q.desl=[0,.06];return abalo(q)}
/* R={titulo, xp, itens:[{tipo,id,nome}], feitos:[[valor,texto]]}: o prêmio já está na conta, isto só mostra */
const objHtml=i=>i.xp?"<div class='p3xp'>+"+A.num(i.xp)+" <small>EXP</small></div>":i.tipo==="ti"?"<div class='p3ti'>"+esc(i.nome)+"</div>":"<div class='p3jg'><div>"+A.vis(i)+"</div></div>";
const TIPO={ti:"Título",ic:"Ícone",ba:"Bandeira",mo:"Moldura",bo:"Borda"};
async function premio(R){const eu=++pv,s=ses,ok=()=>pv===eu&&s===ses&&vivo(),tp=modo,pr=$("#p3-pr"),pal=pr.querySelector(".p3palco"),dica=pr.querySelector(".p3dica"),rot=pr.querySelector(".p3rot"),fun=pr.querySelector(".p3fundo"),pul=pr.querySelector(".p3pular"),itens=(R.xp>0?[{xp:R.xp}]:[]).concat(R.itens);
 mostra(false);$("#p3-alt").hidden=$("#p3-rota").hidden=$("#p3-time3d").hidden=true;pal.innerHTML="";$("#p3-fim").className="";fun.style.opacity=0;rot.style.opacity=0;dica.textContent="";pr.classList.add("on");pul.hidden=false;
 Object.assign(P,P0(),{tp,est:Array.from({length:tp==="torre"?3:5},()=>[0,0])});Q=M5[tp]?M5[tp].q:qPremio;V.pr=1;A.som("abre");
 let acaba;const feito=new Promise(r=>acaba=r),ao_fim=()=>fim(R,acaba);
 pul.onclick=()=>{pv++;toque=null;AN.length=0;P.festa=.8;P.ap=1;P.esc=1;P.trem=0;P.carga=0;P.porta=1;P.q=3;P.est.forEach(e=>e[0]=1);if(tp==="boss")P.boom=9;if(M5[tp])M5[tp].final();ao_fim()};
 (async()=>{const diz=t=>{dica.textContent=t;dica.style.opacity=1};if(!M5[tp]){await abreCena(tp==="torre"?"portao":"mascara");if(!ok())return}await dorme(900);if(!ok())return;
  if(M5[tp]){if(!(await M5[tp].abertura({diz,vivo:ok,some:()=>dica.style.opacity=0})))return}
  else if(tp==="torre"){for(let k=0;k<3;k++){diz(k?"Mais "+(3-k):"Toque para quebrar os 3 selos do portão");await espera(3200);if(!ok())return;dica.style.opacity=0;anda(260,x=>P.est[k][1]=x);await dorme(240);if(!ok())return;P.bur=[k,.001];P.est[k][1]=1.2;treme(.9+k*.35);clarao(.22+k*.08);A.som("toque");const c0=P.carga;anda(700,x=>{P.est[k][0]=x;P.carga=lerp(c0,[.30,.58,1][k],x);P.q=k+x},x=>x);await dorme(720);if(!ok())return}
   treme(.5);await anda(900,x=>{P.carga=1+.25*x;bal=Math.max(bal,.25*x)});if(!ok())return;treme(1.6);clarao(.5);anda(1100,x=>P.festa=x);await anda(1700,x=>{P.porta=x;P.ap=x;P.carga=1.25*(1-x)});if(!ok())return;P.pT=.001}
  else{for(let k=0;k<5;k++){diz(k?"Mais "+(5-k):"Toque para cravar as 5 gemas");await espera(k?1500:3200);if(!ok())return;dica.style.opacity=0;await anda(330,x=>P.est[k][0]=x,x=>x*x*x);if(!ok())return;P.est[k][1]=1.3;P.bur=[k,.001];treme(.8+k*.28);clarao(.14+k*.05);A.som("toque");const c0=P.carga;anda(400,x=>P.carga=lerp(c0,(k+1)/5*.7,x));await dorme(260)}
   await anda(1500,x=>{P.carga=.7+.6*x;P.trem=x;bal=Math.max(bal,.7*x)});if(!ok())return;treme(3);clarao(1.1,800);P.boom=.001;P.pT=.001;P.trem=0;anda(900,x=>{P.festa=x;P.carga=1.3*(1-x)});await anda(1500,x=>P.ap=x);if(!ok())return}
  /* um prêmio por vez, saindo da luz */
  fun.style.opacity=.8;anda(700,x=>P.esc=x);for(const it of itens){const d=document.createElement("div");d.className="p3item";d.innerHTML="<div class='p3obj'>"+objHtml(it)+"</div>";pal.append(d);const o=d.firstChild,semRot=it.xp||it.tipo==="ti";P.pT=.001;treme(.7);clarao(.18);A.som("sai");rot.children[0].textContent=it.xp?"EXP de conta":TIPO[it.tipo]||"Item";rot.children[1].textContent=semRot?"":it.nome||"";
   if(!leve()){o.animate([{transform:"translateZ(-2600px) rotateY(-540deg) scale(.1)",opacity:0,filter:"brightness(6)"},{opacity:1,offset:.25},{transform:"translateZ(120px) rotateY(14deg) scale(1.06)",filter:"brightness(1.6)",offset:.78},{transform:"none",filter:"brightness(1) drop-shadow(0 18px 50px #000c)"}],{duration:950,easing:"cubic-bezier(.15,.75,.3,1)"});o.animate([{translate:"-50% -50%"},{translate:"-50% calc(-50% - 10px)"},{translate:"-50% -50%"}],{duration:3600,iterations:Infinity,delay:950})}
   if(it.xp){const x=o.querySelector(".p3xp").firstChild;anda(1000,k=>x.data="+"+A.num(Math.round(it.xp*k))+" ")}
   await dorme(leve()?1:620);if(!ok())return;rot.style.opacity=1;if(!leve())rot.animate([{transform:"scale(1.7)",opacity:0},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.5,0,.2,1)"});
   await dorme(300);if(!ok())return;diz("Toque para continuar");await espera(3400);if(!ok())return;dica.style.opacity=0;rot.style.opacity=0;if(!leve())await o.animate([{},{transform:"translateY(-30px) scale(1.05)",offset:.3},{transform:"translateY(70vh) scale(.2)",opacity:0}],{duration:340,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{});d.remove();if(!ok())return}
  ao_fim()})();
 await feito;if(s!==ses||!vivo())return;pv++;pr.classList.remove("on");$("#p3-fim").className="";V.pr=0;clarao(.5,600);Object.assign(P,P0());if(M5[tp])M5[tp].volta();else{Q=tp==="torre"?qTorre:qBoss;await abreCena(tp)}}
function fim(R,acaba){if(!vivo())return acaba();const f=$("#p3-fim"),pr=$("#p3-pr");pr.querySelector(".p3palco").innerHTML="";pr.querySelector(".p3rot").style.opacity=0;pr.querySelector(".p3dica").style.opacity=0;pr.querySelector(".p3pular").hidden=true;pr.querySelector(".p3fundo").style.opacity=1;P.pT=.001;P.esc=1;clarao(.4);
 f.innerHTML="<h2 class='p3t'>"+esc(R.titulo)+"</h2><div class='p3fila'></div><div class='p3feitos'>"+R.feitos.map(x=>"<div><b class='p3t'>"+esc(x[0])+"</b><span>"+esc(x[1])+"</span></div>").join("")+"</div><div class='p3acoes' style='margin:6px 0 0;justify-content:center'></div>";f.className="on";
 const fl=f.children[1],ac=f.children[3],BE=[],b=(t,c)=>{const e=document.createElement("button");e.className=c;e.textContent=t;ac.append(e);return e},tudo=b(R.itens.length>1?"Equipar tudo":"Equipar","p3lam"),seg=b("Continuar","p3fan");
 const pin=()=>{BE.forEach(([e,i])=>{const q=A.equipado(i);e.textContent=q?"Equipado":"Equipar";e.disabled=q});const falta=R.itens.some(i=>A.equipavel(i)&&!A.equipado(i));tudo.disabled=!falta;tudo.textContent=falta?(R.itens.length>1?"Equipar tudo":"Equipar"):"Equipado"};
 R.itens.forEach(i=>{const d=document.createElement("div");d.innerHTML=objHtml(i)+"<span>"+(TIPO[i.tipo]||"Item")+(i.tipo==="ti"?"":" · "+esc(i.nome||""))+"</span>";if(R.itens.length>1&&A.equipavel(i)){const e=document.createElement("button");e.className="p3fan";e.onclick=async()=>{e.disabled=true;await A.equipa(i);pin()};d.append(e);BE.push([e,i])}fl.append(d)});
 tudo.onclick=async()=>{tudo.disabled=true;for(const i of R.itens)if(A.equipavel(i)&&!A.equipado(i))await A.equipa(i);pin()};pin();seg.onclick=()=>{seg.disabled=true;acaba()};
 if(!leve()){f.querySelector("h2").animate([{transform:"scale(2.6)",opacity:0},{transform:"scale(.95)",opacity:1,offset:.7},{transform:"none"}],{duration:420,easing:"cubic-bezier(.5,0,.2,1)"});[...fl.children].forEach((d,i)=>d.animate([{transform:"translateY(60px) scale(.5) rotateY(90deg)",opacity:0},{transform:"translateY(-8px) scale(1.05)",opacity:1,offset:.75},{transform:"none"}],{duration:520,delay:320+i*150,fill:"backwards"}));[...f.querySelectorAll(".p3feitos div")].forEach((d,i)=>d.animate([{transform:"translateY(20px)",opacity:0},{transform:"none",opacity:1}],{duration:320,delay:900+i*110,fill:"backwards"}))}}
/* ================= OS OUTROS CINCO MODOS =================
   cada um: q (quadro da cena), poe (estado vindo do servidor), antes (estado de antes da luta que acabou), painel, vence, perde, abertura (toques antes do prêmio), final (pular), volta */
const V={longe:1,longeA:0,rot:0,rotA:0,pr:0,k:1};
const tick5=dt=>{V.longe+=(V.longeA-V.longe)*Math.min(1,dt*2);V.rot+=(V.rotA-V.rot)*Math.min(1,dt*5);V.k+=((V.pr?0:1)-V.k)*Math.min(1,dt*3);if(P.pT>=0)P.pT+=dt;if(P.boom>0)P.boom+=dt;S.pos=null;return{carga:P.carga,festa:P.festa,pT:P.pT,ap:P.ap,boom:P.boom,trem:P.trem,rot:V.rot,z:V.longe}};
const sai5=q=>{const d=desl();q.desl=[d[0]*V.k*(1-V.longe*.55),d[1]*(.35+.65*V.k)*(1-V.longe*.5)];q.expo=lerp(1,.5,P.esc);return abalo(q)};
const passa=(o,k,dt,m)=>{if(o[k]>0){o[k]+=dt;if(o[k]>m)o[k]=0}},cede=x=>1-Math.pow(1-x,3);
async function toques(c,L,f){for(let k=0;k<L.length;k++){c.diz(L[k]);await espera(3200);if(!c.vivo())return false;c.some();A.som("toque");if(await f(k)===false||!c.vivo())return false}return true}
const REGS=["meia_energia","campo","um_anime","sem_tanque","meio_hp","recarga","dano20"];
const M5={
/* ---------- Sobrevivência ---------- */
sobre:{n:0,rec:0,boom:[-9,0],cura:0,fogo:1,horda:.3,puxa:0,
 q(dt){const s=M5.sobre;passa(s.boom,1,dt,3);const o=tick5(dt);s.cura>0&&(s.cura+=dt*.7)>1&&(s.cura=0);const h=s.furia??Math.min(1,.15+s.n/40);s.horda+=(h-s.horda)*Math.min(1,dt*1.5);return sai5(qSobre(agora(),{...o,n:s.n,rec:s.rec,fogo:s.fogo,horda:s.horda,boom:s.boom,cura:s.cura,puxa:s.puxa}))},
 poe(){const s=M5.sobre,c=H.sobre.corrida;s.n=c?c.n:0;s.rec=H.sobre.rec||0;s.fogo=1;s.furia=null},
 antes(p){const s=M5.sobre;s.n=Math.max(0,p.rodada-1);s.rec=p.recorde&&!p.recorde.novo?p.recorde.valor||0:s.n},
 painel(){const s=M5.sobre,c=H.sobre.corrida,b=s.n+1,f=5-s.n%5,rd=b>10?Math.min(30,5*(1+Math.floor((b-11)/5))):0;pinta("Sobrevivência",c?b+"º":"Sem fim",c?0:1,c?"adversário · "+NIV(b<4?"Médio":b<8?"Difícil":"Extremo"):"Quantos adversários seguidos o seu time aguenta?",(c?"<p class='p3lbl'>Seu time</p><div class='p3times' style='margin-top:8px'>"+faces(c.time,c)+"</div>":"")+"<ul class='p3regras'>"+regra("ui_hpr",!c?"A cada 5 vencidos, o time recupera 15% do HP":f===1?"Vença este e recupere 15% do HP":"Faltam "+f+" para recuperar 15% do HP")+(rd?regra("ui_arm","O adversário tem "+rd+"% de REDUÇÃO DE DANO"):"")+"</ul>",acoes())},
 async vence(p){const s=M5.sobre,i=Math.max(0,p.rodada-1),v=vivoEm();s.boom=[i,.001];s.n=i+1;await dorme(leve()?1:360);treme(1.1);clarao(.22);await faixa("Adversário vencido",String(i+1),"",850);if(v()&&(i+1)%5===0){s.cura=.001;anda(900,x=>s.fogo=1+.35*Math.sin(x*Math.PI));await faixa("O time respira","+15% do HP","",1000)}if(v()&&p.recorde&&p.recorde.novo){s.rec=i+1;treme(.7);await faixa("Passou da sua marca","Novo recorde","",1100)}},
 async perde(){const s=M5.sobre,n=s.n,v=vivoEm();s.furia=1.7;treme(1.2);anda(1500,x=>s.fogo=1-.86*x);await dorme(leve()?1:900);await faixa("O time caiu",n+(n===1?" vencido":" vencidos"),"per",1500);if(!v())return;await anda(700+Math.min(60,n)*20,x=>s.n=Math.round(n*(1-x)));s.furia=null;await anda(900,x=>s.fogo=.14+.86*x)},
 abertura:c=>toques(c,["Toque para puxar a espada","Mais forte","Arranca!"],async k=>{const s=M5.sobre,p=s.puxa;treme(.9+k*.6);clarao(.15+k*.08);anda(420,x=>P.trem=Math.sin(x*Math.PI)*1.2);if(k<2)await anda(520,x=>{s.puxa=lerp(p,[.09,.22][k],x);P.carga=lerp([0,.35][k],[.35,.7][k],x)},cede);else{await anda(900,x=>{P.carga=.7+.6*x;bal=Math.max(bal,.4*x)});if(!c.vivo())return false;treme(3);clarao(.9,800);P.pT=.001;anda(900,x=>P.festa=x);anda(1300,x=>{s.puxa=lerp(.22,3.4,x);P.carga=1.3-1.0*x},x=>x*x);await anda(1300,x=>P.ap=x)}}),
 final(){M5.sobre.puxa=3.4;P.carga=.3},volta(){M5.sobre.puxa=0}},
/* ---------- Mutador da semana ---------- */
mut:{r:6,some:0,burst:0,racha:0,reag:0,rea:-30,
 q(dt){const s=M5.mut;passa(s,"burst",dt,2.5);const o=tick5(dt);return sai5(qMuta(agora(),{...o,regra:s.r,some:s.some,burst:s.burst,racha:s.racha,reag:s.reag,rea:s.rea}))},
 poe(){const i=REGS.indexOf(H.mut.regra);if(i>=0)M5.mut.r=i},antes(){},
 painel(){const M=H.mut;pinta("Mutador da semana",esc(M.nome),1,esc(M.descr)+" Vale para os dois times.","<div class='p3times'>"+faces(M.time_bot)+"</div><ul class='p3regras'>"+regra(A.regraIcone(M.regra),"Adversário no nível Extremo")+regra("ui_tt_campo",M.regra==="campo"?"Campo da semana: "+esc(A.campo(M.campo)):"Campo sorteado a cada luta")+"</ul>",acoes())},
 async vence(p){const s=M5.mut;s.burst=.001;treme(1.2);clarao(.3);anda(900,x=>P.carga=.5*Math.sin(x*Math.PI));await faixa("Regra vencida",p.turnos>0?A.num(p.turnos)+(p.turnos===1?" turno":" turnos"):"Vitória","",1200)},
 async perde(){treme(1.1);anda(1500,x=>P.carga=-.6*Math.sin(x*Math.PI));await faixa("A regra venceu","Tente de novo","per",1200)},
 abertura:async c=>{const s=M5.mut;anda(700,x=>s.rea=lerp(-4,2.4,cede(x)),x=>x);if(!await toques(c,["Toque para jogar o primeiro reagente","Mais um","O último!"],async k=>{s.reag=k+1;s.burst=.001;treme(.7+k*.4);clarao(.15+k*.06);const a=P.carga,b=s.racha;await anda(560,x=>{P.carga=lerp(a,[.3,.6,.9][k],x);s.racha=lerp(b,[0,.45,1][k],x)})}))return false;await anda(1300,x=>{P.carga=.9+.5*x;bal=Math.max(bal,.55*x)});if(!c.vivo())return false;treme(3);clarao(.9,800);P.boom=.001;P.pT=.001;s.rea=-30;anda(900,x=>{P.festa=x;P.carga=1.4*(1-x)});await anda(1400,x=>P.ap=x);return c.vivo()},
 final(){M5.mut.rea=-30;P.boom=9;P.carga=0},volta(){Object.assign(M5.mut,{racha:0,reag:0,rea:-30,some:0})}},
/* ---------- Desafio do dia ---------- */
dia:{n:0,v:0,gira:0,petala:0,burst:[-9,0],
 q(dt){const s=M5.dia;passa(s.burst,1,dt,2.5);const o=tick5(dt);return sai5(qDia(agora(),{...o,n:s.v,dia:.10+.90*Math.min(1,s.v/14),gira:s.gira,petala:s.petala,burst:s.burst}))},
 seq:n=>n>0?((n-1)%30)+1:0,poe(){const s=M5.dia;s.n=(H.dia.seq&&H.dia.seq.n)||0;s.v=s.seq(s.n)},
 antes(p){const s=M5.dia,n=(p.seq&&p.seq.n)||0;s.n=p.seq&&p.seq.novo?Math.max(0,n-1):n;s.v=s.seq(s.n)},
 painel(){const s=M5.dia,X=H.dia,q=X.seq||{},p=[3,7,14,30],n=s.n,ini=Math.max(0,Math.floor((Math.max(1,n)-1)/7)*7),px=p.find(x=>x>n);let h="";for(let i=ini;i<ini+7;i++)h+="<i class='"+(i<n?"v ":"")+(p.includes(i+1)?"g":"")+"'>"+(i+1)+"</i>";
  pinta("Desafio do dia",n+(n===1?" dia":" dias"),0,"de sequência"+(px?" · bônus no dia <b>"+px+"</b>":""),"<div class='p3seq' aria-label='Sequência'>"+h+"</div><ul class='p3regras'>"+regra("ui_coroa","Meta de hoje: "+esc((X.meta&&X.meta.texto)||""))+regra("ui_tt_campo",esc(A.campo(X.campo))+" · adversário no nível Difícil")+"</ul><div class='p3vs'><div><small>Você</small>"+faces(X.time_jog)+"</div><div><small>Rival</small>"+faces(X.time_bot)+"</div></div>",acoes())},
 async vence(p){const s=M5.dia,novo=p.seq&&p.seq.novo,i=s.v;if(novo){s.burst=[Math.min(29,i),.001];s.n=p.seq.n;const para=s.seq(s.n);anda(1400,x=>s.v=lerp(para>i?i:0,para,x))}treme(1);clarao(.3);const m=p.meta&&p.meta.cumpriu;await faixa(m?"Meta cumprida":"Vitória",novo?"Dia "+s.n:"Desafio do dia","",1300)},
 async perde(){treme(1);await faixa("Derrota","Hoje não deu","per",1200)},
 abertura:async c=>{const s=M5.dia;if(!await toques(c,["Toque para girar o calendário","Mais uma volta","A última!"],async k=>{treme(.6+k*.4);clarao(.12+k*.06);const a=P.carga,g=s.gira;await anda(900+k*150,x=>{s.gira=g+Math.PI*2/3*x;P.carga=lerp(a,[.25,.55,.95][k],x)},x=>1-Math.pow(1-x,4))}))return false;await anda(900,x=>{P.carga=.95+.4*x;P.trem=x;bal=Math.max(bal,.35*x)});if(!c.vivo())return false;treme(2);clarao(.7,700);P.trem=0;P.pT=.001;anda(1000,x=>P.festa=x);anda(1500,x=>P.ap=x);await anda(1500,x=>{s.petala=x;P.carga=1.35-1.05*x},cede);return c.vivo()},
 final(){M5.dia.petala=1;P.carga=.3;P.trem=0},volta(){const s=M5.dia;s.gira=0;anda(900,x=>s.petala=1-x)}},
/* ---------- Sorteio total ---------- */
sorteio:{tm:"",D:Array.from({length:8},(_,i)=>({e:0,k:i,ap:0,br:0,q:0})),ouro:-20,giro:0,burst:0,N:[],
 q(dt){const s=M5.sorteio;passa(s,"burst",dt,2.5);for(const d of s.D){passa(d,"q",dt,2);d.br=Math.max(0,d.br-dt*2.2)}const o=tick5(dt);return sai5(qSorte(agora(),{...o,z:o.z+(retrato()?.75*(1-o.z):0),dados:s.D,ouro:s.ouro,giroOuro:s.giro,burst:s.burst}))},
 K(a){return a&&a.tm?[0,1].flatMap(t=>[0,1,2,3].map(i=>Math.max(0,M5.sorteio.N.indexOf(a.tm[t][i])))):null},
 poe(){const s=M5.sorteio,a=H.sorteio.atual,K=s.K(a),t=K?K.join():"";if(t===s.tm)return;if(!K){s.tm="";s.D.forEach(d=>Object.assign(d,{e:0,ap:0,br:0,q:0}));return}if(s.rolar){s.tm=t;return s.rola(K)}s.tm=t;s.D.forEach((d,i)=>Object.assign(d,{e:1,ap:1,k:K[i],br:0,q:0}))},antes(){},
 painel(){const s=M5.sorteio,a=H.sorteio.atual;if(!a)return pinta("Sorteio total","Oito dados, dois times",1,"Os dois times saem na hora. Dá para sortear de novo uma vez.","<ul class='p3regras'>"+regra("ui_pers","4 dados para você, 4 para o adversário")+regra("ui_coroa","Adversário no nível Extremo")+"</ul>",acoes());
  pinta("Sorteio total","Os times saíram",1,"O primeiro de cada time é o líder.","<div class='p3vs'><div><small>Você</small>"+faces(a.tm[0])+"</div><div><small>Rival</small>"+faces(a.tm[1])+"</div></div>",acoes())},
 async rola(K){const s=M5.sorteio;s.rolar=0;ocup=true;mostra(false);V.longeA=0;if(s.D[0].e>0){s.D.forEach(d=>d.ap=0);await anda(650,x=>s.D.forEach(d=>d.e=1-x));s.D.forEach(d=>d.e=0);await dorme(150)}
  await Promise.all(s.D.map(async(d,i)=>{d.k=K[i];await dorme(leve()?1:(i%4)*150+(i>3?90:0));let b=0;await anda(1500,x=>{d.e=Math.max(.001,x);if(x>.42&&b<1){b=1;d.q=.001;treme(.45)}if(x>.68&&b<2){b=2;treme(.2)}},x=>x);d.br=1;anda(320,x=>d.ap=x)}));clarao(.2);await dorme(leve()?1:650);ocup=false;painel();mostra(true)},
 async vence(){const s=M5.sorteio;treme(1.1);clarao(.3);s.D.forEach((d,i)=>{if(i<4)d.br=1.4});await faixa("Vitória","Deu sorte","",1200)},
 async perde(){treme(1.1);await faixa("Derrota","Hoje não deu","per",1200)},
 abertura:async c=>{const s=M5.sorteio;s.D.forEach(d=>{d.ap=0});s.giro=0;treme(.8);await anda(900,x=>s.ouro=lerp(-6,5,x),cede);if(!c.vivo())return false;if(!await toques(c,["Toque para girar o dado de ouro","De novo","Agora abre!"],async k=>{s.burst=.001;treme(.7+k*.4);clarao(.14+k*.06);const a=P.carga,g=s.giro;await anda(800,x=>{s.giro=g+(1+k*.5)*x;P.carga=lerp(a,[.3,.6,.95][k],x)},cede)}))return false;await anda(1100,x=>{P.carga=.95+.4*x;P.trem=x;bal=Math.max(bal,.5*x)});if(!c.vivo())return false;treme(3);clarao(.9,800);P.trem=0;P.boom=.001;P.pT=.001;anda(900,x=>{P.festa=x;P.carga=1.3*(1-x)});await anda(1400,x=>P.ap=x);return c.vivo()},
 final(){const s=M5.sorteio;s.ouro=-20;P.boom=9;P.carga=0;P.trem=0},volta(){const s=M5.sorteio;s.ouro=-20;s.giro=0;s.tm="-"}},
/* ---------- Modo Espelho ---------- */
espelho:{K:[],vira:[0,0,0,0],br:[0,0,0,0],racha:0,burst:0,
 q(dt){const s=M5.espelho;passa(s,"burst",dt,2.5);s.br=s.br.map(x=>Math.max(0,x-dt*2.4));const o=tick5(dt);return sai5(qEspe(agora(),{...o,time:[0,1,2,3],br:s.br,vira:s.vira,racha:s.racha,burst:[s.burst,.4,6.6]}))},
 poe(){},antes(){},
 painel(){const t=A.meuTime();pinta("Modo Espelho","Você contra você",1,"O adversário joga com exatamente o seu time e o seu líder, no "+NIV("Extremo")+".",(t?"<div class='p3vs'><div><small>Você</small>"+faces(t)+"</div><div><small>Reflexo</small>"+faces(t).replace("class='p3time'","class='p3time' style='transform:scaleX(-1);filter:saturate(.35) brightness(.8)'")+"</div></div>":"")+"<ul class='p3regras'>"+regra("ui_coroa","Líderes iguais se anulam, como no draft")+"</ul>",acoes())},
 async vence(){const s=M5.espelho;s.burst=.001;treme(1.4);clarao(.35);anda(500,x=>s.racha=.28*x);await faixa("Vitória","O reflexo rachou","",1300)},
 async perde(){const s=M5.espelho;treme(1.2);s.br=[.7,.7,.7,.7];await faixa("Derrota","O reflexo venceu","per",1300)},
 abertura:async c=>{const s=M5.espelho;if(!await toques(c,["Toque para bater no espelho","Mais uma vez","Quebra!"],async k=>{s.burst=.001;treme(.9+k*.6);clarao(.18+k*.08);const a=P.carga,b=s.racha;await anda(480,x=>{P.carga=lerp(a,[.3,.6,.95][k],x);s.racha=lerp(b,[.5,.78,1.1][k],x)},cede)}))return false;await anda(1000,x=>{P.carga=.95+.5*x;bal=Math.max(bal,.5*x)});if(!c.vivo())return false;treme(3);clarao(.9,800);P.boom=.001;P.pT=.001;anda(900,x=>{P.festa=x;P.carga=1.4*(1-x)});await anda(1400,x=>P.ap=x);return c.vivo()},
 final(){P.boom=9;P.carga=0},volta(){M5.espelho.racha=0}}};
/* ================= entrada ================= */
const poe=()=>{if(!H)return;if(modo==="torre")poeTorre(nTorre());else if(modo==="boss")poeBoss(H.boss.corrida?H.boss.corrida.n:0);else M5[modo].poe()};
function dados(){H=A.hub();D=H?A.dados(modo,H):null}
function monta(){if(!document.getElementById("p3css")){const s=document.createElement("style");s.id="p3css";s.textContent="#pv3,#pv3 *{box-sizing:border-box;margin:0}\n#pv3 [hidden]{display:none!important}\n#pv3 button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;min-height:44px}\n#pv3 button:disabled{opacity:.45;cursor:default}\n#pv3 :focus-visible{outline:2px solid var(--ac);outline-offset:3px}\n#pv3{--ac:#a9b8ff;--ac2:#6ff0b4;--tinta:#0a0c1d;--vidro:#0b0c1ecc;--esc:#070a2c}\n#pv3.boss{--ac:#ff86b4;--ac2:#ffc466;--tinta:#1a0510;--vidro:#17060fcc;--esc:#1c0412}\n#pv3.sobre{--ac:#ff8e86;--ac2:#ffb45c;--tinta:#1f0704;--vidro:#160704cc;--esc:#180503}\n#pv3.mut{--ac:#9be88a;--ac2:#cda2ff;--tinta:#08180a;--vidro:#07120dcc;--esc:#04130d}\n#pv3.dia{--ac:#ffd481;--ac2:#ffb45c;--tinta:#1d1002;--vidro:#160d06cc;--esc:#1b0d05}\n#pv3.sorteio{--ac:#86dbfe;--ac2:#ffb574;--tinta:#04121c;--vidro:#070d1acc;--esc:#050a1e}\n#pv3.espelho{--ac:#7fe3ee;--ac2:#bfe6ff;--tinta:#04171b;--vidro:#06131acc;--esc:#031319}\n#pv3 #p3-cena,#pv3 #p3-cena canvas,#pv3 #p3-cena img{position:fixed;inset:0;width:100%;height:100%}\n#pv3 #p3-cena canvas{touch-action:none;opacity:0;transition:opacity .5s}\n#pv3 #p3-cena canvas.on{opacity:1}\n#pv3 #p3-cena img{object-fit:cover;opacity:0;transition:opacity .6s}\n#pv3 #p3-cena img.on{opacity:1}\n#pv3 #p3-corte{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40}\n#pv3 .p3t{font:italic 900 1em/1 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;letter-spacing:-.02em;text-transform:uppercase}\n#pv3 .p3tarja{display:inline-block;font:italic 800 12px/1 system-ui;letter-spacing:.03em;padding:7px 14px;background:var(--ac);color:var(--tinta);clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%)}\n#pv3 .p3lam{font:900 15px/1.15 system-ui;color:#2a1b00;background:linear-gradient(180deg,#ffe58a,#ffc933 50%,#eea40d);padding:15px 24px;border-radius:3px;clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%);transition:transform .1s,filter .15s}\n#pv3 .p3lam:hover{filter:brightness(1.08)}\n#pv3 .p3lam:active{transform:translateY(2px)}\n#pv3 .p3fan{font:700 14px/1 system-ui;padding:0 16px;border:1px solid #ffffff38;border-radius:3px;background:#0000004d}\n#pv3 .p3fan:hover{border-color:var(--ac)}\n#pv3 #p3-topo{position:fixed;z-index:20;top:0;left:0;right:0;display:flex;align-items:center;gap:14px;padding:14px max(20px,env(safe-area-inset-left)) 0;pointer-events:none}\n#pv3 #p3-topo>*{pointer-events:auto}\n#pv3 #p3-modos{display:flex;gap:6px;margin-left:auto}\n#pv3 #p3-modos button{display:flex;align-items:center;gap:9px;padding:0 14px 0 6px;font:italic 800 14px system-ui;border-radius:3px;background:var(--vidro);color:#cfc9da}\n#pv3 #p3-modos img{width:34px;height:34px}\n#pv3 #p3-modos span{display:none}\n#pv3 #p3-modos button{padding:0 6px}\n#pv3 #p3-modos [aria-pressed=true]{padding-right:14px}\n#pv3 #p3-modos [aria-pressed=true] span{display:inline}\n#pv3 #p3-modos [aria-pressed=true]{color:var(--ac);box-shadow:inset 0 -3px var(--ac)}\n#pv3 #p3-painel::before{content:'';position:absolute;inset:-60px -90px -60px -60px;z-index:-1;background:radial-gradient(closest-side,#06071499,#06071400)}\n#pv3 #p3-painel{position:fixed;z-index:10;left:max(34px,env(safe-area-inset-left));top:50%;translate:0 -52%;width:384px;transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.3,1)}\n#pv3 .p3oculto{opacity:0!important;pointer-events:none!important;transform:translateX(-40px)}\n#pv3 #p3-painel h1{font-size:80px;margin:14px 0 4px;text-shadow:0 4px 30px #000a;white-space:nowrap}\n#pv3 #p3-painel h1.nome{font-size:46px;line-height:.98;white-space:normal;text-wrap:balance;margin:16px 0 8px}\n#pv3 #p3-painel .p3sub{font-size:15px;color:#d9d4e4;text-shadow:0 1px 8px #000}\n#pv3 #p3-painel .p3sub b{color:var(--ac2)}\n#pv3 .p3times{display:flex;align-items:center;gap:12px;margin:20px 0 6px}\n#pv3 .p3time{display:flex;gap:5px}\n#pv3 .p3time i{width:50px;height:50px;border-radius:4px;overflow:hidden;background:#0007;box-shadow:inset 0 0 0 1.5px #ffffff4d;clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%)}\n#pv3 .p3time i:first-child{box-shadow:none;outline:2px solid var(--ac2);outline-offset:-2px}\n#pv3 .p3time img{width:100%;height:100%;object-fit:cover;display:block}\n#pv3 .p3times em{font-size:18px;color:var(--ac)}\n#pv3 .p3lbl{font-size:13px;color:#bdb6cb;margin-top:14px}\n#pv3 .p3vs{display:grid;gap:10px;margin:16px 0 0}\n#pv3 .p3vs>div{display:flex;align-items:center;gap:12px}\n#pv3 .p3vs small{width:54px;font:italic 800 13px system-ui;color:var(--ac)}\n#pv3 .p3vs>div+div small{color:var(--ac2)}\n#pv3 .p3seq{display:flex;gap:5px;margin:16px 0 0;flex-wrap:wrap;max-width:330px}\n#pv3 .p3seq i{width:27px;height:27px;display:grid;place-items:center;font:700 11.5px system-ui;background:#0006;box-shadow:inset 0 0 0 1.5px #ffffff3d;color:#ffffff8c}\n#pv3 .p3seq .v{background:var(--ac);color:var(--tinta);box-shadow:none}\n#pv3 .p3seq .g{box-shadow:inset 0 0 0 2px var(--ac2);color:var(--ac2)}\n#pv3 .p3seq .g.v{color:var(--tinta);background:var(--ac2)}\n#pv3 .p3regras{list-style:none;padding:0;margin:14px 0 0;display:grid;gap:8px}\n#pv3 .p3regras li{display:flex;gap:10px;align-items:center;font-size:14px;text-shadow:0 1px 6px #000}\n#pv3 .p3regras img{width:26px;height:26px;flex:none}\n#pv3 .p3acoes{display:flex;gap:10px;margin-top:24px;flex-wrap:wrap}\n#pv3 #p3-alt{position:fixed;z-index:10;right:max(26px,env(safe-area-inset-right));top:84px;bottom:92px;width:62px;display:flex;flex-direction:column-reverse;justify-content:space-between;transition:opacity .35s}\n#pv3 #p3-alt::before{content:\"\";position:absolute;right:12px;top:10px;bottom:10px;width:3px;background:linear-gradient(0deg,#ffc466 var(--p),#ffffff2e var(--p))}\n#pv3 #p3-alt button{position:relative;min-height:0;flex:1;width:100%;display:flex;align-items:center;justify-content:flex-end;gap:9px;font:700 13px system-ui;color:#c4bfd2;font-variant-numeric:tabular-nums}\n#pv3 #p3-alt button::after{content:\"\";flex:none;width:11px;height:11px;margin-right:8px;background:#2b2c49;box-shadow:0 0 0 2px #7f86b5;rotate:45deg;z-index:1;transition:.2s}\n#pv3 #p3-alt .v{color:#ffdca0}\n#pv3 #p3-alt .v::after{background:#ffc466;box-shadow:0 0 0 2px #ffe3ae}\n#pv3 #p3-alt .c::after{width:17px;height:17px;margin-right:5px;background:#4d1324;box-shadow:0 0 0 2px #ff5a78}\n#pv3 #p3-alt .c.v::after{background:#ffc466;box-shadow:0 0 0 2px #ffe3ae}\n#pv3 #p3-alt .a{color:#fff;font-size:17px;gap:14px}\n#pv3 #p3-alt .a::after{background:var(--ac2);box-shadow:0 0 0 3px #0c3b2a,0 0 0 5px var(--ac2)}\n#pv3 #p3-alt button:hover::after{scale:1.3}\n#pv3 #p3-rota{position:fixed;z-index:10;left:50%;bottom:82px;translate:-50% 0;display:flex;align-items:center;transition:opacity .35s}\n#pv3 #p3-rota button{position:relative;width:64px;height:64px;border-radius:50%;padding:0;background:#1c0912;box-shadow:0 0 0 2px #6b3148,0 6px 20px #000a}\n#pv3 #p3-rota button img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;filter:brightness(.32) saturate(.3)}\n#pv3 #p3-rota .a{box-shadow:0 0 0 3px var(--ac2),0 0 26px #ffb84a99}\n#pv3 #p3-rota .a img{filter:none}\n#pv3 #p3-rota .v img{filter:grayscale(1) brightness(.45)}\n#pv3 #p3-rota button.v::before,#pv3 #p3-rota button.v::after{content:\"\";position:absolute;left:12px;right:12px;top:30px;height:5px;background:#ff5a86;rotate:45deg;border-radius:2px}\n#pv3 #p3-rota button.v::after{rotate:-45deg}\n#pv3 #p3-rota u{width:42px;height:4px;background:#5a2a3d;margin:0 3px}\n#pv3 #p3-rota u.v{background:#ffc466}\n#pv3 #p3-time3d{position:fixed;z-index:9;left:0;top:0;display:flex;gap:3px;padding:4px;background:#061a13d9;box-shadow:0 0 0 2px var(--ac2);border-radius:4px;pointer-events:none;will-change:transform}\n#pv3 #p3-time3d::after{content:\"\";position:absolute;left:50%;bottom:-8px;width:12px;height:12px;background:var(--ac2);rotate:45deg;translate:-50% 0;z-index:-1}\n#pv3 #p3-time3d img{width:30px;height:30px;border-radius:2px;object-fit:cover;display:block}\n#pv3.boss #p3-time3d{background:#1f1204d9}\n#pv3 #p3-faixa{position:fixed;z-index:25;inset:0;display:grid;place-content:center;justify-items:center;pointer-events:none;text-align:center;opacity:0}\n#pv3 #p3-faixa b{font-size:clamp(44px,9vw,122px);text-shadow:0 6px 40px #000c;padding:.02em .2em;max-width:96vw;text-wrap:balance}\n#pv3 #p3-faixa span{font-size:clamp(16px,2vw,24px);padding:9px 26px;margin-bottom:10px}\n#pv3 #p3-faixa.per b{color:#ff4b68}\n#pv3 #p3-faixa.per span{background:#ff4b68}\n#pv3 #p3-melh{position:fixed;z-index:26;inset:0;display:none;place-content:center;justify-items:center;gap:22px;background:radial-gradient(closest-side,#0b0208b3,#0b0208e6);padding:20px;overflow:auto}\n#pv3 #p3-melh.on{display:grid}\n#pv3 #p3-melh h2{font-size:clamp(28px,4.4vw,52px);text-align:center}\n#pv3 #p3-melh>div{display:flex;gap:18px;perspective:1100px}\n#pv3 .p3rel{width:230px;min-height:300px;padding:26px 20px 22px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;background:linear-gradient(165deg,#4a1a30,#1b0812 62%);clip-path:polygon(22px 0,calc(100% - 22px) 0,100% 22px,100% calc(100% - 22px),calc(100% - 22px) 100%,22px 100%,0 calc(100% - 22px),0 22px);transition:background .2s,transform .2s}\n#pv3 .p3rel:hover,#pv3 .p3rel:focus-visible{background:linear-gradient(165deg,#a33a63,#38101f 62%);transform:translateY(-10px)}\n#pv3 .p3rel i{width:92px;height:92px;display:grid;place-items:center;background:#0006;rotate:45deg;box-shadow:0 0 0 2px var(--ac2),0 0 30px #ffb84a55;margin:10px 0 16px}\n#pv3 .p3rel i img{width:58px;height:58px;rotate:-45deg}\n#pv3 .p3rel b{font-size:21px}\n#pv3 .p3rel span{font-size:14px;color:#e6d5dd}\n#pv3 #p3-pr{position:fixed;inset:0;z-index:15;display:none}\n#pv3 #p3-pr.on{display:block}\n#pv3 #p3-pr .p3dica{position:absolute;left:0;right:0;bottom:68px;text-align:center;font:italic 800 clamp(17px,2vw,23px) system-ui;text-shadow:0 2px 14px #000;transition:opacity .25s}\n#pv3 #p3-pr .p3pular{position:absolute;right:20px;top:72px}\n#pv3 #p3-pr .p3fundo{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,color-mix(in srgb,var(--esc) 45%,#0000) 0,color-mix(in srgb,var(--esc) 66%,#0000) 50%,color-mix(in srgb,var(--esc) 92%,#0000) 100%);opacity:0;transition:opacity .5s}\n#pv3 #p3-pr .p3palco{position:absolute;inset:0;perspective:1300px}\n#pv3 .p3item{position:absolute;left:50%;top:41%;width:0;height:0}\n#pv3 .p3item .p3obj{position:absolute;translate:-50% -50%;filter:drop-shadow(0 18px 50px #000c)}\n#pv3 .p3mo{width:min(46vh,82vw);aspect-ratio:1;position:relative}\n#pv3 .p3mo img.f{position:absolute;inset:19%;width:62%;height:62%;object-fit:cover;border-radius:50%}\n#pv3 .p3mo img.m,#pv3 .p3bo img.m{position:absolute;inset:0;width:100%;height:100%}\n#pv3 .p3bo{height:min(54vh,100vw);aspect-ratio:540/688;position:relative}\n#pv3 .p3bo img.f{position:absolute;left:16.5%;top:14%;width:67%;height:70.5%;object-fit:cover}\n#pv3 .p3ti{min-width:min(560px,88vw);padding:38px 48px;text-align:center;font:italic 900 clamp(34px,5vw,64px)/1 system-ui;letter-spacing:-.02em;color:#2b1b00;background:linear-gradient(100deg,#c98a1f,#ffe9a8 32%,#f5bf45 52%,#fff2c4 70%,#c98a1f);clip-path:polygon(34px 0,calc(100% - 34px) 0,100% 50%,calc(100% - 34px) 100%,34px 100%,0 50%)}\n#pv3 .p3xp{font:italic 900 clamp(70px,14vw,170px)/1 system-ui;letter-spacing:-.04em;color:#fff;white-space:nowrap;text-shadow:0 0 50px var(--ac),0 6px 0 #0006}\n#pv3 .p3xp small{font-size:.34em;letter-spacing:0;color:var(--ac2)}\n#pv3 #p3-pr .p3rot{position:absolute;left:0;right:0;top:72%;text-align:center;opacity:0}\n#pv3 #p3-pr .p3rot b{display:block;font-size:clamp(28px,4.6vw,58px);margin-top:10px;text-shadow:0 4px 26px #000}\n#pv3 #p3-fim{position:absolute;inset:0;display:none;grid-template-rows:auto 1fr auto auto;justify-items:center;align-items:center;padding:74px 24px 84px;gap:14px;text-align:center;overflow:auto}\n#pv3 #p3-fim.on{display:grid}\n#pv3 #p3-fim h2{font-size:clamp(40px,7.4vw,96px);text-shadow:0 6px 40px #000}\n#pv3 #p3-fim .p3fila{display:flex;flex-wrap:wrap;justify-content:center;align-items:end;gap:14px 40px}\n#pv3 #p3-fim .p3fila>div{display:grid;justify-items:center;gap:8px;width:190px}\n#pv3 #p3-fim .p3fila .p3mo{width:min(170px,25vh)}\n#pv3 #p3-fim .p3fila .p3bo{height:min(205px,30vh)}\n#pv3 #p3-fim .p3fila .p3ti{min-width:0;width:200px;padding:20px 16px;font-size:23px;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,14px 100%,0 50%)}\n#pv3 #p3-fim .p3fila span{font-size:14px;color:#d8d2e4}\n#pv3 .p3feitos{display:flex;flex-wrap:wrap;gap:8px 44px;justify-content:center}\n#pv3 .p3feitos div{display:grid}\n#pv3 .p3feitos b{font-size:clamp(26px,3.4vw,42px);color:var(--ac2);font-variant-numeric:tabular-nums}\n#pv3 .p3feitos span{font-size:14px;color:#d8d2e4}\n@media(max-width:820px){#pv3 #p3-topo{padding:10px 10px 0;gap:6px}\n#pv3 #p3-voltar{padding:0 10px;font-size:13px}\n#pv3 #p3-topo{gap:4px}\n#pv3 #p3-voltar{font-size:0;padding:0 12px;flex:none}\n#pv3 #p3-voltar::before{content:'◀';font-size:15px}\n#pv3 #p3-modos{gap:3px;margin:0;flex:1;justify-content:space-between}\n#pv3 #p3-modos button,#pv3 #p3-modos [aria-pressed=true]{padding:0 4px;min-width:40px;justify-content:center}\n#pv3 #p3-modos [aria-pressed=true] span{display:none}\n#pv3 #p3-modos img{width:32px;height:32px}\n#pv3 #p3-painel{left:0;right:0;bottom:58px;top:auto;translate:none;width:auto;padding:46px 18px 14px;background:linear-gradient(0deg,#06050de6 65%,#06050d00)}\n#pv3 #p3-painel h1{font-size:54px;margin:8px 0 0}\n#pv3 #p3-painel h1.nome{font-size:34px;margin:8px 0 4px}\n#pv3 .p3times{margin:10px 0 0}\n#pv3 .p3time i{width:42px;height:42px}\n#pv3 .p3lbl{margin-top:8px}\n#pv3 .p3regras{margin-top:8px;gap:4px}\n#pv3 .p3regras li{font-size:13px}\n#pv3 .p3acoes{margin-top:12px}\n#pv3 .p3oculto{transform:translateY(40px)}\n#pv3 #p3-alt{right:6px;top:66px;bottom:400px;width:50px}\n#pv3 #p3-alt button{font-size:11px}\n#pv3 #p3-rota{bottom:auto;top:66px}\n#pv3 #p3-rota button{width:46px;height:46px}\n#pv3 #p3-rota button.v::before,#pv3 #p3-rota button.v::after{top:21px;left:8px;right:8px;height:4px}\n#pv3 #p3-rota u{width:16px}\n#pv3 #p3-melh>div{flex-direction:column;gap:10px;width:100%}\n#pv3 .p3rel{width:min(420px,92vw);min-height:0;display:grid;grid-template-columns:70px 1fr;text-align:left;gap:2px 16px;padding:18px 20px}\n#pv3 .p3rel i{width:48px;height:48px;margin:0 0 0 8px;grid-row:1/3}\n#pv3 .p3rel i img{width:32px;height:32px}\n#pv3 #p3-fim{padding:66px 14px 72px}\n#pv3 #p3-fim .p3fila{gap:12px 14px}\n#pv3 #p3-fim .p3fila>div{width:150px}\n#pv3 #p3-fim .p3fila .p3mo{width:118px}\n#pv3 #p3-fim .p3fila .p3bo{height:150px}\n#pv3 #p3-fim .p3fila .p3ti{width:150px;font-size:18px}\n#pv3 .p3feitos{gap:6px 24px}\n}\n@media(max-height:520px) and (min-width:560px){#pv3 #p3-painel{width:300px;left:18px}\n#pv3 #p3-painel .p3lbl{display:none}\n#pv3 #p3-painel h1{font-size:44px;margin:6px 0 0}\n#pv3 #p3-painel{translate:0 -47%}\n#pv3 #p3-painel .p3acoes{flex-wrap:nowrap}\n#pv3 #p3-painel .p3acoes button{white-space:nowrap}\n#pv3 #p3-painel h1.nome{font-size:30px;margin:6px 0 2px}\n#pv3 .p3times{margin:8px 0 0}\n#pv3 .p3time i{width:36px;height:36px}\n#pv3 .p3lbl{margin-top:4px}\n#pv3 .p3regras{margin-top:6px;gap:3px}\n#pv3 .p3regras li{font-size:12.5px}\n#pv3 .p3acoes{margin-top:10px}\n#pv3 .p3lam{padding:11px 18px}\n#pv3 #p3-alt{top:60px;bottom:62px}\n#pv3 #p3-alt button{font-size:10.5px}\n#pv3 #p3-rota{bottom:64px;left:62%}\n#pv3 #p3-rota button{width:42px;height:42px}\n#pv3 #p3-rota button.v::before,#pv3 #p3-rota button.v::after{top:19px;left:8px;right:8px;height:4px}\n#pv3 #p3-rota u{width:14px}\n#pv3 .p3rel{min-height:0;padding:12px 16px;width:200px;gap:4px}\n#pv3 .p3rel i{width:44px;height:44px;margin:8px 0 10px}\n#pv3 .p3rel i img{width:28px;height:28px}\n#pv3 #p3-melh{gap:10px}\n#pv3 #p3-fim{padding:56px 16px 62px;gap:6px}\n#pv3 #p3-fim h2{font-size:36px}\n#pv3 #p3-fim .p3fila .p3mo{width:78px}\n#pv3 #p3-fim .p3fila .p3bo{height:92px}\n#pv3 #p3-fim .p3fila .p3ti{padding:10px;font-size:16px}\n#pv3 #p3-fim .p3fila span,#pv3 .p3feitos span{font-size:12.5px}\n#pv3 #p3-fim .p3fila>div{gap:3px}\n#pv3 .p3feitos b{font-size:22px}\n#pv3 #p3-fim .p3acoes{margin:0!important}\n#pv3 #p3-fim .p3acoes button{min-height:40px;padding-block:8px}\n#pv3 .p3item{top:42%}\n#pv3 #p3-pr .p3rot{top:72%}\n#pv3 #p3-pr .p3rot b{margin-top:4px}\n}\n@media(max-height:520px) and (min-width:560px){#pv3:not(.torre):not(.boss) #p3-painel{top:50px;bottom:62px;translate:none;display:flex;flex-direction:column;justify-content:center;width:290px}\n#pv3 #p3-painel .p3tarja{display:none}\n#pv3 #p3-painel h1.nome{font-size:27px;line-height:1}\n#pv3 #p3-painel .p3sub{font-size:12.5px}\n#pv3 .p3vs{margin:8px 0 0;gap:6px}\n#pv3 .p3vs small{font-size:12px}\n#pv3 .p3vs .p3time i{width:30px;height:30px}\n#pv3 .p3vs .p3times{margin:0}\n#pv3 .p3seq{margin:8px 0 0}\n#pv3 .p3seq i{width:25px;height:25px}\n#pv3.dia .p3regras li+li,#pv3.espelho .p3regras{display:none}\n#pv3 #p3-painel .p3lam{padding:9px 16px}\n}\n@media(prefers-reduced-motion:reduce){#pv3,#pv3 *{transition-duration:.01s!important}\n}\n/* no jogo: página inteira por cima do cenário do menu, sem a barra da prévia embaixo */\n#pv3{position:fixed;inset:0;z-index:30;overflow:hidden;background:#07060d;color:#f4f1f8;font:15px/1.45 system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;text-align:left;-webkit-tap-highlight-color:transparent;user-select:none}\n.pg.p3pg .pghd,.pg.p3pg .mmsky,.pg.p3pg .mmcam,.pg.p3pg .pgdim{display:none!important}\n#pv3 #p3-fim{padding-bottom:30px}#pv3 #p3-pr .p3dica{bottom:30px}\n#pv3 .p3rec{margin-top:12px;font-size:13.5px;color:#d9d4e4;text-shadow:0 1px 6px #000}#pv3 .p3rec b{color:var(--ac2)}#pv3 .p3rec small{color:#bdb6cb}\n#pv3 .p3time i{position:relative}#pv3 .p3time u{position:absolute;left:0;right:0;bottom:0;font:700 10.5px/15px system-ui;text-align:center;text-decoration:none;background:#000b;color:#fff}#pv3 .p3time i.p3x img{filter:grayscale(1) brightness(.4)}#pv3 .p3time i.p3v{display:grid;place-items:center;font:800 17px system-ui;color:#ffffff59}\n#pv3 .p3link{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:10px}#pv3 .p3link button{font:600 13.5px system-ui;color:#e6e1ef;text-decoration:underline;text-decoration-color:var(--ac);text-underline-offset:4px;min-height:40px;text-shadow:0 1px 6px #000}#pv3 .p3link button:hover{color:var(--ac)}\n#pv3 .p3reg{font-size:14px;margin-top:10px;text-shadow:0 1px 6px #000}\n#pv3 #p3-info{position:fixed;inset:0;z-index:27;display:none;place-items:center;padding:16px;background:#05040acc}#pv3 #p3-info.on{display:grid}#pv3 #p3-info>div{width:min(640px,100%);max-height:100%;overflow:auto;background:linear-gradient(165deg,color-mix(in srgb,var(--ac) 16%,#0d0b16),#0b0912 60%);border-top:3px solid var(--ac);padding:24px 26px 20px;clip-path:polygon(0 0,100% 0,100% calc(100% - 20px),calc(100% - 20px) 100%,0 100%)}#pv3 #p3-info h2{font-size:26px;margin-bottom:12px}#pv3 #p3-info h3{font:800 14px system-ui;color:var(--ac);margin:16px 0 6px}#pv3 #p3-info ul{padding-left:18px;display:grid;gap:7px;font-size:14.5px;line-height:1.45}#pv3 #p3-info p{font-size:14.5px}#pv3 #p3-info .p3acoes{margin-top:18px}\n#pv3 #p3-melh .p3acoes{margin:0;justify-content:center}#pv3 .p3rel small{font-size:12.5px;color:var(--ac2)}#pv3 #p3-melh>p{color:#e6d5dd;text-align:center;margin-top:-10px}\n/* os prêmios usam o desenho do próprio jogo (moldura com o ícone do jogador, borda com o personagem) */\n#pv3 .p3jg{width:calc(160px*var(--s));height:calc(190px*var(--s));position:relative}#pv3 .p3item .p3jg{--s:min(2.1,calc((100vh - 210px)/215px))}#pv3 .p3item .p3jg{width:336px;height:399px;--s:2.1}#pv3 .p3fila .p3jg{--s:.92}#pv3 .p3jg>div{position:absolute;left:50%;top:50%;width:160px;height:190px;margin:-95px 0 0 -80px;transform:scale(var(--s));display:flex;align-items:center;justify-content:center}\n#pv3 .p3fila>div>button{min-height:38px;padding:0 14px}\n#pv3 #p3-carrega{position:fixed;left:0;right:0;top:46%;z-index:8;text-align:center;font:italic 800 18px system-ui;color:#d9d4e4;text-shadow:0 2px 14px #000}\n@media(max-width:820px){#pv3 #p3-painel{bottom:0;padding-bottom:max(14px,env(safe-area-inset-bottom))}#pv3 #p3-alt{bottom:46vh}#pv3 .p3rec{margin-top:8px;font-size:13px}#pv3 .p3link{margin-top:4px}#pv3 .p3item .p3jg{width:256px;height:304px;--s:1.6}#pv3 .p3fila .p3jg{--s:.7}#pv3 #p3-info>div{padding:20px 18px 16px}}\n@media(max-height:520px) and (min-width:560px){#pv3 #p3-alt{bottom:46px}#pv3 #p3-rota{bottom:14px}#pv3.dia .p3rec{display:none}#pv3.dia #p3-painel h1{font-size:36px}#pv3:not(.torre):not(.boss) #p3-painel{bottom:8px}#pv3 .p3rec{margin-top:6px;font-size:12.5px}#pv3 .p3link{margin-top:0}#pv3 .p3link button{min-height:34px;font-size:12.5px}#pv3 .p3item .p3jg{width:192px;height:228px;--s:1.2}#pv3 .p3fila .p3jg{--s:.5}#pv3 #p3-fim{padding-bottom:12px}#pv3 #p3-pr .p3dica{bottom:12px}}\n#pv3 #p3-alt button,#pv3 .p3link button{background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important}#pv3 .p3link button{padding:0}\n@media(min-width:821px) and (min-height:521px){#pv3 #p3-alt{bottom:74px}#pv3 #p3-rota{bottom:26px}}\n/* o painel final do jogo, no tom do lobby e com o cenário atrás */\nbody:has(#pv3) #surc.cer{background:radial-gradient(90% 80% at 50% 45%,#06050dcc 0%,#06050d99 60%,#06050dcc 100%)}body:has(#pv3) #surc.cer .cRaios{display:none}\nbody:has(#pv3) .cRes{--pb:color-mix(in srgb,var(--ac) 9%,#0e0b17);--pc:color-mix(in srgb,var(--ac) 10%,#1b1726);--pt:color-mix(in srgb,var(--ac) 78%,#fff);background:var(--pb);border:0;border-top:3px solid var(--ac);border-radius:0;color:#f4f1f8;clip-path:polygon(0 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%);padding-bottom:20px}\nbody:has(#pv3) .cRes .cab{background:linear-gradient(color-mix(in srgb,var(--ac) 30%,var(--pb)),var(--pb))}body:has(#pv3) .cRes .cab .surt{color:#fff}\nbody:has(#pv3) .cFeitos div,body:has(#pv3) .cTime,body:has(#pv3) .cBarras div,body:has(#pv3) .cPrem>div{border-color:#ffffff1f;border-radius:3px}body:has(#pv3) .cBarras u{background:#ffffff24}body:has(#pv3) .cNota{color:#d9d4e4}\nbody:has(#pv3) .cTime th,body:has(#pv3) .cTime td{border-color:#ffffff1a}body:has(#pv3) .cTime td.cZ{color:#ffffff66}body:has(#pv3) .cFeitos em,body:has(#pv3) .cTime .cQuem em{color:#231016}\nbody:has(#pv3) .cTime td:last-child,body:has(#pv3) .cTime th:last-child,body:has(#pv3) .cTime tr.cSoma td,body:has(#pv3) .cTime tr.cSoma td:first-child{background:color-mix(in srgb,var(--pc) 88%,var(--ac))}\nbody:has(#pv3) #surc.cer .qobt button{font:900 15px/1.15 system-ui;letter-spacing:0;text-transform:none;border:1px solid #ffffff38;border-radius:3px;background:#0000004d;color:#fff;box-shadow:none;padding:13px 20px}body:has(#pv3) #surc.cer .qobt button:first-child:not(:only-child){color:#2a1b00;border:0;background:linear-gradient(180deg,#ffe58a,#ffc933 50%,#eea40d);clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%)}\n\n/* \"Monte o seu time\" e Ranking abertos por cima do lobby */\nbody:has(#pv3.torre) #surc{--ac:#a9b8ff}body:has(#pv3.sobre) #surc{--ac:#ff8e86}body:has(#pv3.boss) #surc{--ac:#ff86b4}body:has(#pv3.mut) #surc{--ac:#9be88a}body:has(#pv3.dia) #surc{--ac:#ffd481}body:has(#pv3.sorteio) #surc{--ac:#86dbfe}body:has(#pv3.espelho) #surc{--ac:#7fe3ee}\nbody:has(#pv3) #surc.dsfov .surbox{background:color-mix(in srgb,var(--ac) 9%,#0e0b17);border:0;border-top:3px solid var(--ac);border-radius:0;color:#f4f1f8}body:has(#pv3) #surc.dsfov .cqbadge{background:var(--ac);color:#0d0b16}body:has(#pv3) #surc.dsfov .surt{color:#fff}body:has(#pv3) #surc.dsfov .surp{color:#d9d4e4}\nbody:has(#pv3) #surc.dsfov .surt small,body:has(#pv3) #surc.dsfov .dsfvs>i,body:has(#pv3) #surc.dsfov .dsfld small,body:has(#pv3) #surc.dsfov .dsfmodbox>small{color:var(--ac)}body:has(#pv3) #surc.dsfov .dsfmodbox{background:#ffffff12;border-color:#ffffff2e;color:#f4f1f8}\nbody:has(#pv3) #surc.dsfov .dsfslot,body:has(#pv3) #surc.dsfov .dsfpk{background:#ffffff12;border-color:#ffffff2e;color:#f4f1f8}body:has(#pv3) #surc.dsfov .dsfslot:first-child,body:has(#pv3) #surc.dsfov .dsfpk.on{border-color:var(--ac)}body:has(#pv3) #surc.dsfov .dsfpk.on{background:color-mix(in srgb,var(--ac) 30%,#0000)}\nbody:has(#pv3) #surc.dsfov .cqhall li{background:#ffffff12}body:has(#pv3) #surc.dsfov .cqhall li.eu{background:color-mix(in srgb,var(--ac) 28%,#0000)}body:has(#pv3) #surc.dsfov .cqhall li b{color:var(--ac)}\nbody:has(#pv3) #surc.dsfov .qobt button{font:800 15px/1.15 system-ui;letter-spacing:0;text-transform:none;border:1px solid #ffffff38;border-radius:3px;background:#0000004d;color:#fff;box-shadow:none;min-height:46px}body:has(#pv3) #surc.dsfov.dsfov .dsfesc .qobt button:first-child{color:#2a1b00;border:0;background:linear-gradient(180deg,#ffe58a,#ffc933 50%,#eea40d);clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%)}body:has(#pv3) #surc.dsfov .qobt button:disabled{opacity:.45}\n";document.head.append(s)}
 root=document.createElement("div");root.id="pv3";root.innerHTML="<div id='p3-cena'></div><div id='p3-topo'><button class='p3fan' id='p3-voltar'>◀ Modo PvE</button><nav id='p3-modos' aria-label='Modos'>"+MODOS.map(m=>"<button data-m='"+m+"' title='"+A.nomes[m]+"' aria-label='"+A.nomes[m]+"'><img src='"+IM(A.icones[m])+"' alt=''><span>"+A.nomes[m]+"</span></button>").join("")+"</nav></div><section id='p3-painel' class='p3oculto' aria-live='polite'></section><nav id='p3-alt' aria-label='Andares' hidden></nav><nav id='p3-rota' aria-label='Chefes' hidden></nav><div id='p3-time3d' hidden></div><div id='p3-faixa'><span class='p3tarja'></span><b class='p3t'></b></div><div id='p3-melh' role='dialog' aria-label='Escolha uma melhoria'></div><div id='p3-info' role='dialog' aria-label='Como funciona'><div></div></div><div id='p3-pr'><div class='p3fundo'></div><div class='p3palco'></div><div class='p3rot'><span class='p3tarja'></span><b class='p3t'></b></div><div class='p3dica'></div><button class='p3fan p3pular'>Pular</button><div id='p3-fim'></div></div><div id='p3-corte'></div>";
 A.host.append(root);$("#p3-voltar").onclick=()=>A.sai(modo);$("#p3-modos").onclick=e=>{const b=e.target.closest("[data-m]");if(b&&b.dataset.m!==modo)A.troca(b.dataset.m)};
 root.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b&&!b.disabled&&root.contains(b)){const a=b.dataset.a;if(a==="volta")return modo==="torre"?vai(S.n):vaiB(Math.min(4,B.n));if(a==="tudo")return tudo();if(a==="como")return como();if(a==="fechainfo")return $("#p3-info").classList.remove("on");if(ocup)return;const x=D&&D.bt[+a.slice(1)];if(x){if(modo==="sorteio")M5.sorteio.rolar=1;x[1]()}return}if(e.target.id==="p3-info")return e.target.classList.remove("on");if($("#p3-pr").classList.contains("on")&&!e.target.closest("button")&&toque)toque()});
 /* arrastar: na torre sobe e desce, no mapa passa de ilha em ilha, nos outros gira um pouco; a roda do mouse faz o mesmo */
 let ar=null,rd=0;const livre=()=>!ocup&&H&&!$("#p3-pr").classList.contains("on");
 $("#p3-cena").addEventListener("pointerdown",e=>{if(livre())ar={x:e.clientX,y:e.clientY,a:S.alvo,r:M5[modo]?V.rotA:modo==="torre"?S.rotA:B.rotA,b:B.alvo,m:0}});
 root.addEventListener("pointermove",e=>{if(!ar)return;const dx=e.clientX-ar.x,dy=e.clientY-ar.y;if(!ar.m&&Math.hypot(dx,dy)<8)return;ar.m=1;if(M5[modo])V.rotA=Math.max(-.7,Math.min(.7,ar.r-dx*.003));else if(modo==="torre"){S.rotA=ar.r-dx*.0045;const v=Math.max(0,Math.min(14,ar.a+dy*.011));if(Math.round(v)!==Math.round(S.alvo)){S.alvo=Math.round(v);painel()}}else B.rotA=Math.max(-.6,Math.min(.6,ar.r-dx*.002))});
 root.addEventListener("pointerup",e=>{if(ar&&!ar.m&&!M5[modo]&&(modo==="torre"?S:B).longeA>.5)tudo();if(ar&&ar.m&&modo==="boss"){const dx=e.clientX-ar.x;if(Math.abs(dx)>90)vaiB(Math.round(ar.b)-Math.sign(dx));B.rotA=0}ar=null});root.addEventListener("pointercancel",()=>ar=null);
 root.addEventListener("wheel",e=>{if(M5[modo]||!livre()||performance.now()-rd<230||e.target.closest("#p3-info,#p3-melh"))return;rd=performance.now();const s=-Math.sign(e.deltaY);modo==="torre"?vai(Math.round(S.alvo)+s):vaiB(Math.round(B.alvo)+s)},{passive:true});
 if(!rodando){rodando=1;ult=0;requestAnimationFrame(laco)}}
let rz=0;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(E&&vivo())E.refaz()},180)});
addEventListener("keydown",e=>{if(!vivo()||document.getElementById("surc")||/INPUT|TEXTAREA/.test(e.target.tagName||""))return;const pr=$("#p3-pr").classList.contains("on");if((e.key===" "||e.key==="Enter")&&toque&&pr&&!e.target.closest("button")){e.preventDefault();toque();return}if(M5[modo]||ocup||pr||!H)return;const s={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();modo==="torre"?vai(Math.round(S.alvo)+s):vaiB(Math.round(B.alvo)+s)}});
function tudo(){if(ocup)return;const L=M5[modo]?V:modo==="torre"?S:B;L.longeA=L.longeA>.5?0:1;const on=L.longeA>.5;$("#p3-painel").classList.toggle("p3oculto",on);if(!on)painel()}
/* abre um modo. res = resultado da luta que acabou de terminar: a cena começa como estava antes dela */
async function abre(api,m,res){A=api;const troca=vivo()&&A.host.contains(root);if(!troca){if(root)fecha();monta()}
 const s=++ses;pv++;vez++;modo=m;toque=null;AN.length=0;ocup=true;bal=0;V.pr=0;V.k=1;Object.assign(P,P0());root.className=m;for(const x of["#p3-pr","#p3-melh","#p3-info"])$(x).classList.remove("on");$("#p3-fim").className="";$("#p3-alt").innerHTML=$("#p3-rota").innerHTML="";$("#p3-painel").classList.add("p3oculto");$("#p3-faixa").style.opacity=0;
 [...$("#p3-modos").children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));M5.sorteio.N=A.elenco();M5.sorteio.tm="-";M5.sorteio.rolar=0;{const t=A.meuTime();M5.espelho.K=t&&t.every(k=>IM(k+"_s"))?t:["gg","nar","sas","jw"];M5.espelho.racha=0}
 const est=()=>{if(res){if(m==="torre")poeTorre(res.rodada-1);else if(m==="boss")poeBoss(res.rodada-1);else{if(H)M5[m].poe();M5[m].antes(res)}}else poe()};dados();est();
 const T=()=>{const c=m==="torre"?H&&H.torre.corrida:m==="boss"?H&&H.boss.corrida:null,t=c&&c.time||(res&&res.corrida&&res.corrida.time),e=$("#p3-time3d");e.hidden=!t;if(t)e.innerHTML=t.filter(k=>k&&k!=="none").map(k=>"<img src='"+IM(k+"_f")+"' alt=''>").join("")};T();
 if(m==="torre"){S.longe=1;S.longeA=0;S.cam=1;S.ver=res?S.n:0;S.rot=S.rotA=0;Q=qTorre}else if(m==="boss"){B.longe=1;B.longeA=res?0:1;B.foco=B.alvo;B.rot=B.rotA=0;Q=qBoss}else{V.longe=1;V.longeA=res?0:1;V.rot=V.rotA=0;Q=M5[m].q}
 const carr=A.carrega();await abreCena(m);if(s!==ses||!vivo())return;await dorme(leve()?1:res?500:m==="boss"?1300:700);if(s!==ses||!vivo())return;B.longeA=0;V.longeA=0;if(!res){await Promise.race([carr,dorme(leve()?1:700)]);if(s!==ses||!vivo())return}
 if(res){const v=res.estado==="v",anim=M5[m]||{vence:m==="torre"?venceTorre:venceBoss,perde:m==="torre"?perdeTorre:perdeBoss};
  if(v)await anim.vence(res);else if(res.estado==="d"||res.estado==="abandono")await anim.perde(res);else await faixa(res.estado==="e"?"Fim da luta":"Atenção",res.estado==="e"?"Empate":"A luta não valeu","per",1300);
  if(s!==ses||!vivo())return;const R=A.resultado(res);if(v&&R.itens.length){await premio(R);if(s!==ses||!vivo())return}await carr;if(s!==ses||!vivo())return;res=null;dados();T();if(m!=="sorteio"||!H||!H.sorteio.atual)poe();ocup=false;painel();mostra(true);R.painel();return}
 ocup=false;await carr;if(s!==ses||!vivo())return;dados();est();T();painel();if(!ocup)mostra(true)}
/* o estado mudou no servidor (encerrou, sorteou…) */
function atualiza(){if(!vivo())return;dados();poe();if(!H||!(H.torre.corrida||H.boss.corrida)||M5[modo])$("#p3-time3d").hidden=true;painel();if(!ocup)mostra(true)}
return{abre,fecha,atualiza,melhoria,get modo(){return vivo()?modo:""},get livre(){return vivo()&&!ocup},_teste:{S,B,V,P,M5,premio,get E(){return E}}};

})();
